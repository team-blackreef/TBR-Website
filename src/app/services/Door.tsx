"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

// The door from the Framer design: a large hairline door standing in the dark,
// drawn in isometric projection across the whole hero. On load it swings open
// and the light from the room behind it falls across the floor.

type V3 = [number, number, number];
type Place = { x: number; y: number; size: number; reach: number };

// Where the door stands at each Framer breakpoint: its left edge (x) and the
// floor line (y) as a share of the hero, its height, and how far the light falls.
const PLACES: { min: number; place: Place }[] = [
  { min: 1200, place: { x: 70, y: 62, size: 500, reach: 95 } },
  { min: 810, place: { x: 72, y: 62, size: 380, reach: 75 } },
  { min: 0, place: { x: 36, y: 46, size: 300, reach: 70 } },
];

const OPEN_TO = 24; // degrees
const DURATION = 2.6; // seconds
const DELAY = 0.4; // seconds
const LINE = "rgba(255, 255, 255, 0.3)";
const EDGE = "#fff";
const LIGHT = "#fff";
const SURFACE = "#000";

const W = 40;
const H = 86;
const CASE = 3;
const C = Math.cos(Math.PI / 6);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function Door({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; place: Place } | null>(null);
  const [deg, setDeg] = useState(0);
  const gid = "door" + useId().replace(/[^a-zA-Z0-9]/g, "");

  // Measure the hero so the door keeps its proportions at any size.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const place = PLACES.find((p) => window.innerWidth >= p.min)!.place;
      if (w && h) setBox((b) => (b && b.w === w && b.h === h && b.place === place ? b : { w, h, place }));
    };
    read();
    const resized = new ResizeObserver(read);
    resized.observe(el);
    return () => resized.disconnect();
  }, []);

  // Swing it open once, or show it open straight away with reduced motion.
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now() + DELAY * 1000;
    const tick = (now: number) => {
      const t = still ? 1 : Math.min(1, Math.max(0, (now - start) / (DURATION * 1000)));
      setDeg(OPEN_TO * ease(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {box ? <Drawing box={box} deg={deg} gid={gid} /> : null}
    </div>
  );
}

function Drawing({ box, deg, gid }: { box: { w: number; h: number; place: Place }; deg: number; gid: string }) {
  const { x, y, size, reach } = box.place;
  const S = size / H;
  const ox = (box.w * x) / 100;
  const oy = (box.h * y) / 100;
  const P = ([px, py, pz]: V3) => [ox + (px - py) * C * S, oy + ((px + py) * 0.5 - pz) * S];
  const pts = (a: V3[]) => a.map((p) => P(p).map((n) => n.toFixed(1)).join(",")).join(" ");

  const a = (deg * Math.PI) / 180;
  const open = deg / OPEN_TO;
  // A point on the door leaf: u across it, z up it, o out from its face.
  const L = (u: number, z: number, o = 0): V3 => [W * u * Math.cos(a) - o * Math.sin(a), W * u * Math.sin(a) + o * Math.cos(a), z];
  const fx = W * Math.cos(a);
  const fy = W * Math.sin(a);

  // The light falls from a point inside the room, through the opening, onto the floor.
  const src: V3 = [W * 0.55, -26, 0];
  const cast = (p: V3, yy: number): V3 => {
    const k = (yy - src[1]) / (p[1] - src[1]);
    return [src[0] + (p[0] - src[0]) * k, yy, 0];
  };
  const R = reach * Math.max(open, 0.05);
  const beam: V3[] = [[W, 0, 0], [fx, fy, 0], cast([fx, fy, 0], fy + R), cast([W, 0, 0], R)];

  const b0 = P([W, 0, 0]);
  const b1 = P(beam[3]);
  const t0 = P([-60, 0, 0]);
  const t1 = P([W + 90, 0, 0]);
  const leaf: V3[] = [L(0, 0), L(1, 0), L(1, H), L(0, H)];
  const leafEdge: V3[] = [L(1, 0), L(1, 0, -2), L(1, H, -2), L(1, H)];
  const panel = (u0: number, u1: number, z0: number, z1: number): V3[] => [L(u0, z0), L(u1, z0), L(u1, z1), L(u0, z1)];
  const knob = P(L(0.88, H * 0.47));
  const hair = { stroke: LINE, strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const };

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${box.w} ${box.h}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={gid + "b"} gradientUnits="userSpaceOnUse" x1={b0[0]} y1={b0[1]} x2={b1[0]} y2={b1[1]}>
          <stop offset="0" stopColor={LIGHT} stopOpacity={0.75 * open} />
          <stop offset="0.55" stopColor={LIGHT} stopOpacity={0.22 * open} />
          <stop offset="1" stopColor={LIGHT} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={gid + "d"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={EDGE} />
          <stop offset="1" stopColor={LIGHT} />
        </linearGradient>
        <linearGradient id={gid + "t"} gradientUnits="userSpaceOnUse" x1={t0[0]} y1="0" x2={t1[0]} y2="0">
          <stop offset="0" stopColor={LINE} stopOpacity={0} />
          <stop offset="0.45" stopColor={LINE} />
          <stop offset="1" stopColor={LINE} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* Where the wall meets the floor. */}
      <line x1={t0[0]} y1={t0[1]} x2={t1[0]} y2={t1[1]} stroke={`url(#${gid}t)`} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      {/* Light on the floor. */}
      <polygon points={pts(beam)} fill={`url(#${gid}b)`} />
      <polygon points={pts([[0, 0, 0], [fx, fy, 0], [W, 0, 0]])} fill={LIGHT} fillOpacity={0.7 * open} />
      {/* The lit room behind the opening. */}
      <polygon points={pts([[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]])} fill={`url(#${gid}d)`} />
      {/* The casing. */}
      <polyline points={pts([[-CASE, 0, 0], [-CASE, 0, H + CASE], [W + CASE, 0, H + CASE], [W + CASE, 0, 0]])} fill="none" {...hair} />
      <polyline
        points={pts([[W, 0, 0], [W, 0, H], [0, 0, H]])}
        fill="none"
        stroke={EDGE}
        strokeWidth={1.4}
        strokeOpacity={0.3 + 0.7 * open}
        vectorEffect="non-scaling-stroke"
      />
      {/* The door leaf. */}
      <polygon points={pts(leafEdge)} fill={SURFACE} stroke={EDGE} strokeWidth={1.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <polygon points={pts(leaf)} fill={SURFACE} {...hair} />
      <polygon points={pts(panel(0.16, 0.84, H * 0.56, H * 0.92))} fill="none" {...hair} />
      <polygon points={pts(panel(0.16, 0.84, H * 0.08, H * 0.44))} fill="none" {...hair} />
      <circle cx={knob[0]} cy={knob[1]} r={S * 1.1} fill={SURFACE} {...hair} />
    </svg>
  );
}
