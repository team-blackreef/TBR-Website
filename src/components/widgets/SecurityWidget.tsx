"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useMounted, usePrefersReducedMotion } from "./hooks";
import styles from "./widgets.module.css";

type Layer = "firewall" | "login" | "backup";
type Kind = "scan" | "password" | "ransomware";

const LAYERS: { id: Layer; label: string }[] = [
  { id: "firewall", label: "Firewall" },
  { id: "login", label: "Two-step login" },
  { id: "backup", label: "Backups" },
];
const ALL_ON: Record<Layer, boolean> = { firewall: true, login: true, backup: true };

// Ring radius as a share of the arena radius. Backups sit closest to the server.
const RING: Record<Layer, number> = { firewall: 1, login: 0.72, backup: 0.47 };
const SERVER = 0.24;

// Each attack is stopped by one defence. Ransomware gets past the walls inside an
// email, so only a backup saves the day.
const KINDS: Record<Kind, { label: string; layer: Layer; word: string }> = {
  scan: { label: "Port scan", layer: "firewall", word: "OPEN" },
  password: { label: "Stolen password", layer: "login", word: "INTRUDER" },
  ransomware: { label: "Ransomware", layer: "backup", word: "LOCKED" },
};
const SEQUENCE: Kind[] = ["scan", "password", "scan", "ransomware", "password", "scan"];

const STORY: Record<Kind, { safe: (ip: string) => string; breach: string }> = {
  scan: {
    safe: (ip) => `A port scan from ${ip} hit the firewall and went nowhere.`,
    breach: "With the firewall off, a port scan found remote desktop open and walked in.",
  },
  password: {
    safe: () => "Someone tried a stolen password. Two-step login asked for a code they did not have.",
    breach: "No two-step login, so a stolen password was all it took.",
  },
  ransomware: {
    safe: () => "Ransomware slipped in through an email. Last night's backup had the lab running again in minutes.",
    breach: "Ransomware locked every lab file, and there was no backup to restore.",
  },
};

const INK = "29, 29, 31";

type Packet = { kind: Kind; angle: number; dist: number; speed: number; ip: string; byUser: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; life: number };
type Flash = { ring: Layer | "server"; angle: number; life: number };

const randomIp = () => `${Math.random() < 0.5 ? "203.0.113" : "198.51.100"}.${2 + Math.floor(Math.random() * 250)}`;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** "Lab server": an attack map. Attacks fly in and break on the rings of defence. Click to send one. */
export function SecurityWidget() {
  const [on, setOn] = useState(ALL_ON);
  const [breach, setBreach] = useState<Kind | null>(null);
  const [stopped, setStopped] = useState(0);
  const [story, setStory] = useState("Attacks arrive all day. Each ring stops a different kind.");
  const [message, setMessage] = useState("");
  const [used, setUsed] = useState(false);
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();

  const arenaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onRef = useRef(on);
  const breachRef = useRef<{ kind: Kind; at: number } | null>(null);
  const packets = useRef<Packet[]>([]);
  const sparks = useRef<Spark[]>([]);
  const flashes = useRef<Flash[]>([]);
  const nextKind = useRef(0);
  const drawRef = useRef<(t: number) => void>(() => undefined);

  useEffect(() => {
    onRef.current = on;
  }, [on]);

  const settle = (p: Packet, x: number, y: number) => {
    const { layer } = KINDS[p.kind];
    if (onRef.current[layer]) {
      flashes.current.push({ ring: p.kind === "ransomware" ? "server" : layer, angle: p.angle, life: 1 });
      for (let i = 0; i < 16; i++) {
        const a = p.angle + (Math.random() - 0.5) * 2.4;
        const v = 40 + Math.random() * 90;
        sparks.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 });
      }
      setStopped((n) => n + 1);
      setStory(STORY[p.kind].safe(p.ip));
      if (p.byUser) setMessage(STORY[p.kind].safe(p.ip));
    } else {
      breachRef.current = { kind: p.kind, at: performance.now() };
      packets.current = [];
      setBreach(p.kind);
      setStory(STORY[p.kind].breach);
      setMessage(`Server breached. ${STORY[p.kind].breach}`);
    }
  };

  const launch = (angle: number, byUser: boolean) => {
    if (breachRef.current) return;
    const kind = SEQUENCE[nextKind.current++ % SEQUENCE.length];
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth ?? 400;
    const h = canvas?.clientHeight ?? 260;
    const p: Packet = { kind, angle, dist: Math.hypot(w, h) / 2 + 10, speed: 0, ip: randomIp(), byUser };
    if (reduced) {
      settle(p, w / 2, h / 2);
      drawRef.current(performance.now());
      return;
    }
    const R = Math.min(w, h) / 2 - 16;
    p.speed = R * (0.55 + Math.random() * 0.15);
    if (packets.current.length < 6) packets.current.push(p);
  };

  // Drawing and the animation loop. Runs only while the arena is on screen.
  useEffect(() => {
    const canvas = canvasRef.current;
    const arena = arenaRef.current;
    if (!canvas || !arena) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const font = getComputedStyle(arena).fontFamily;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const label = (text: string, x: number, y: number, active: boolean) => {
      ctx.font = `600 10px ${font}`;
      const tw = ctx.measureText(text).width + 12;
      roundRect(ctx, x - tw / 2, y - 8, tw, 16, 8);
      ctx.fillStyle = active ? `rgb(${INK})` : "#fff";
      ctx.fill();
      if (!active) {
        ctx.strokeStyle = "#c7c7cc";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = active ? "#fff" : "#6e6e73";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5);
    };

    const draw = (t: number) => {
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) / 2 - 16;
      const broken = breachRef.current;
      const layersOn = onRef.current;
      ctx.clearRect(0, 0, w, h);

      // Dot grid
      ctx.fillStyle = `rgba(${INK}, 0.09)`;
      for (let x = 10; x < w; x += 16) for (let y = 10; y < h; y += 16) ctx.fillRect(x, y, 1.5, 1.5);

      // Radar sweep
      if (!reduced && !broken && "createConicGradient" in ctx) {
        const g = ctx.createConicGradient(-t * 0.0009, cx, cy);
        g.addColorStop(0, `rgba(${INK}, 0.12)`);
        g.addColorStop(0.14, `rgba(${INK}, 0)`);
        g.addColorStop(1, `rgba(${INK}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rings of defence
      ctx.globalAlpha = broken ? 0.35 : 1;
      for (const { id } of LAYERS) {
        const r = RING[id] * R;
        const live = layersOn[id];
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        if (!live) {
          ctx.setLineDash([2, 6]);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "#aeaeb2";
          ctx.stroke();
        } else if (id === "firewall") {
          // A ring of bricks
          ctx.setLineDash([12, 3]);
          ctx.lineWidth = 6;
          ctx.strokeStyle = `rgb(${INK})`;
          ctx.stroke();
        } else if (id === "login") {
          ctx.setLineDash([]);
          ctx.lineWidth = 2;
          ctx.strokeStyle = `rgb(${INK})`;
          ctx.stroke();
          // Keyholes around the ring
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3, 0, Math.PI * 2);
            ctx.fillStyle = `rgb(${INK})`;
            ctx.fill();
          }
        } else {
          ctx.setLineDash([]);
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = `rgb(${INK})`;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);

      // Where a ring stopped something, it flares
      for (const f of flashes.current) {
        if (f.ring === "server") {
          ctx.beginPath();
          ctx.arc(cx, cy, SERVER * R + (1 - f.life) * R * 0.5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${INK}, ${f.life * 0.6})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(cx, cy, RING[f.ring] * R, f.angle - 0.45, f.angle + 0.45);
          ctx.strokeStyle = `rgba(${INK}, ${f.life * 0.35})`;
          ctx.lineWidth = 6 + (1 - f.life) * 14;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.lineCap = "butt";
        }
      }

      // Server
      const sw = R * 0.5;
      const sh = R * 0.38;
      const since = broken ? t - broken.at : Infinity;
      const shake = since < 600 ? Math.sin(since * 0.09) * 4 * (1 - since / 600) : 0;
      const sx = cx - sw / 2 + shake;
      const sy = cy - sh / 2;
      ctx.globalAlpha = 1;
      roundRect(ctx, sx, sy, sw, sh, 6);
      ctx.fillStyle = broken ? `rgb(${INK})` : "#fff";
      ctx.fill();
      ctx.strokeStyle = `rgb(${INK})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (broken) {
        // Glitch bars, then the word
        for (let k = 0; k < 3; k++) {
          const gy = sy + ((Math.floor(t / 90) * 7 + k * 11) % Math.max(1, sh - 4));
          ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
          ctx.fillRect(sx + 3, gy, sw - 6, 2);
        }
        ctx.fillStyle = "#fff";
        ctx.font = `800 ${Math.max(9, Math.round(sh * 0.28))}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(KINDS[broken.kind].word, cx + shake, cy + 1);
      } else {
        for (let k = 0; k < 3; k++) {
          const ly = sy + (sh / 4) * (k + 1);
          ctx.fillStyle = `rgba(${INK}, 0.14)`;
          ctx.fillRect(sx + 7, ly - 1, sw * 0.5, 2);
          const blink = reduced || Math.sin(t * 0.007 + k * 2.1) > -0.2;
          ctx.beginPath();
          ctx.arc(sx + sw - 9, ly, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = blink ? `rgb(${INK})` : `rgba(${INK}, 0.2)`;
          ctx.fill();
        }
      }

      // Ring labels, stacked above the server
      for (const { id, label: text } of LAYERS) {
        label(layersOn[id] ? text : `${text} off`, cx, cy - RING[id] * R, layersOn[id] && !broken);
      }

      // Attacks
      for (const p of packets.current) {
        const x = cx + Math.cos(p.angle) * p.dist;
        const y = cy + Math.sin(p.angle) * p.dist;
        const tail = ctx.createLinearGradient(x, y, x + Math.cos(p.angle) * 28, y + Math.sin(p.angle) * 28);
        tail.addColorStop(0, `rgba(${INK}, 0.5)`);
        tail.addColorStop(1, `rgba(${INK}, 0)`);
        ctx.strokeStyle = tail;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(p.angle) * 28, y + Math.sin(p.angle) * 28);
        ctx.stroke();

        ctx.fillStyle = `rgb(${INK})`;
        ctx.beginPath();
        if (p.kind === "scan") ctx.arc(x, y, 4, 0, Math.PI * 2);
        else if (p.kind === "password") {
          ctx.moveTo(x, y - 5);
          ctx.lineTo(x + 5, y);
          ctx.lineTo(x, y + 5);
          ctx.lineTo(x - 5, y);
        } else ctx.rect(x - 4, y - 4, 8, 8);
        ctx.fill();

        ctx.font = `600 10px ${font}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#f5f5f7";
        ctx.strokeText(KINDS[p.kind].label, x + 8, y - 9);
        ctx.fillStyle = `rgb(${INK})`;
        ctx.fillText(KINDS[p.kind].label, x + 8, y - 9);
      }

      // Debris from stopped attacks
      for (const s of sparks.current) {
        ctx.fillStyle = `rgba(${INK}, ${s.life})`;
        ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
      }
    };
    drawRef.current = draw;

    const step = (dt: number, t: number) => {
      const R = Math.min(w, h) / 2 - 16;
      const cx = w / 2;
      const cy = h / 2;
      for (const p of [...packets.current]) {
        const before = p.dist;
        p.dist -= p.speed * dt;
        const { layer } = KINDS[p.kind];
        const r = RING[layer] * R;
        const blocks = p.kind !== "ransomware" && onRef.current[layer] && before > r && p.dist <= r;
        if (blocks || p.dist <= SERVER * R) {
          const d = blocks ? r : SERVER * R;
          packets.current = packets.current.filter((q) => q !== p);
          settle(p, cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d);
          if (breachRef.current) break;
        }
      }
      for (const s of sparks.current) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt * 1.4;
      }
      sparks.current = sparks.current.filter((s) => s.life > 0);
      for (const f of flashes.current) f.life -= dt * 1.2;
      flashes.current = flashes.current.filter((f) => f.life > 0);
      draw(t);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    if (reduced) return () => ro.disconnect();

    let raf = 0;
    let last = 0;
    let nextSpawn = 0;
    const tick = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      if (!nextSpawn) nextSpawn = t + 500;
      if (t >= nextSpawn && !breachRef.current) {
        launch(Math.random() * Math.PI * 2, false);
        nextSpawn = t + 1100 + Math.random() * 700;
      }
      step(dt, t);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // launch and settle only touch refs and state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Without animation, redraw whenever the state changes.
  useEffect(() => {
    if (reduced) drawRef.current(performance.now());
  }, [reduced, on, breach]);

  const attackAt = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setUsed(true);
    launch(Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2), true);
  };

  const sendAttack = () => {
    setUsed(true);
    launch(Math.random() * Math.PI * 2, true);
  };

  const toggle = (id: Layer) => {
    const next = { ...on, [id]: !on[id] };
    const name = LAYERS.find((l) => l.id === id)!.label;
    onRef.current = next;
    setOn(next);
    setUsed(true);
    const text = next[id] ? `${name} back on.` : `${name} off. Watch what gets through.`;
    setStory(text);
    setMessage(text);
  };

  const restore = () => {
    breachRef.current = null;
    setBreach(null);
    flashes.current.push({ ring: "server", angle: 0, life: 1 });
    const text = "Server restored. Switch the defences back on before the next attack.";
    setStory(text);
    setMessage(text);
  };

  const off = LAYERS.filter((l) => !on[l.id]).length;

  return (
    <div className={`${styles.widget} ${styles.dash} ${styles.guard}`}>
      <div className={styles.dashHead}>
        <b>Lab server</b>
        <span className={styles.guardStats}>
          <span>{stopped} stopped</span>
          <em className={styles.status} data-state={breach ? "late" : off ? "due" : "paid"}>
            {breach ? "Breached" : off ? `${off} ${off === 1 ? "defence" : "defences"} off` : "Protected"}
          </em>
        </span>
      </div>

      <div ref={arenaRef} className={styles.arena} data-breach={breach ? "" : undefined} onClick={attackAt}>
        <canvas ref={canvasRef} aria-hidden="true" />
        {mounted && !used && <span className={styles.arenaTip}>Click or tap to attack</span>}
      </div>

      <p className={styles.story}>{story}</p>

      <div className={styles.guardControls}>
        <div className={styles.filters} role="group" aria-label="Defences">
          {LAYERS.map((l) => (
            <button key={l.id} type="button" className={styles.chip} aria-pressed={on[l.id]} onClick={() => toggle(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        {breach ? (
          <button type="button" className={styles.primary} onClick={restore}>
            Restore the server
          </button>
        ) : (
          <button type="button" className={styles.ghost} onClick={sendAttack}>
            Send an attack
          </button>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {message}
      </p>
      {mounted && (
        <span className={styles.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
