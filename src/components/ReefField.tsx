"use client";

import { useEffect, useRef } from "react";
import { GLYPH_BOX, GLYPH_PATH } from "./Logo";

/**
 * "A reef isn't one thing. It's thousands of small things."
 * Thousands of grains drift in and settle into the reef glyph, breathe, scatter
 * from the pointer, and drift apart again as the hero scrolls away.
 * Reduced motion draws the settled glyph once and stops.
 */
export function ReefField({
  className,
  focusY = 0.5,
  fill = 0.86,
  fitAbove,
}: {
  className?: string;
  /**
   * Selector for an element in the same section (e.g. the hero copy). When set,
   * the glyph is sized and centred in the free band between the nav and that
   * element, so it never sits behind the text on short screens.
   */
  fitAbove?: string;
  /** Vertical centre of the glyph, as a fraction of the canvas height. */
  focusY?: number;
  /** Glyph height as a fraction of the canvas height. */
  fill?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let W = 0;
    let H = 0;
    let n = 0;
    // Struct-of-arrays: position, velocity, home, and per-grain character.
    let x = new Float32Array(0);
    let y = x, vx = x, vy = x, hx = x, hy = x, k = x, a = x, s = x, ph = x, dx = x, dy = x;
    let free = new Uint8Array(0);

    const pointer = { x: -9999, y: -9999 };
    let scatter = 0;
    let raf = 0;
    let running = false;
    let start = 0;

    function sampleGlyph(gw: number, gh: number, count: number) {
      const off = document.createElement("canvas");
      off.width = Math.ceil(gw);
      off.height = Math.ceil(gh);
      const o = off.getContext("2d", { willReadFrequently: true })!;
      const sc = gw / GLYPH_BOX.w;
      o.setTransform(sc, 0, 0, sc, 0, 0);
      o.translate(0, GLYPH_BOX.h);
      o.scale(0.1, -0.1);
      o.fill(new Path2D(GLYPH_PATH));
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const pts: number[] = [];
      let guard = count * 30;
      while (pts.length < count * 2 && guard-- > 0) {
        const px = Math.random() * off.width;
        const py = Math.random() * off.height;
        if (data[((py | 0) * off.width + (px | 0)) * 4 + 3] > 128) pts.push(px, py);
      }
      return pts;
    }

    function build(keepPositions: boolean) {
      const rect = canvas!.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // The vertical band the glyph may occupy, in canvas pixels.
      let bandTop = 0;
      let bandH = H;
      let share = fill;
      let centre = focusY;
      const below = fitAbove ? canvas!.closest("section")?.querySelector<HTMLElement>(fitAbove) : null;
      if (below) {
        const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 52;
        bandTop = nav + 12;
        bandH = Math.max(120, below.offsetTop - bandTop - 16);
        share = 0.9;
        centre = 0.5;
      }
      const gh = Math.min(bandH * share, W * 0.7 * (GLYPH_BOX.h / GLYPH_BOX.w));
      const gw = gh * (GLYPH_BOX.w / GLYPH_BOX.h);
      const ox = (W - gw) / 2;
      const oy = Math.max(8, bandTop + bandH * centre - gh / 2);

      const glyphCount = Math.round(Math.min(4200, Math.max(1500, (gw * gh) / 18)));
      const freeCount = Math.round(glyphCount * 0.12);
      const pts = sampleGlyph(gw, gh, glyphCount);
      const g = pts.length / 2;
      n = g + freeCount;

      const old = { x, y };
      x = new Float32Array(n); y = new Float32Array(n);
      vx = new Float32Array(n); vy = new Float32Array(n);
      hx = new Float32Array(n); hy = new Float32Array(n);
      k = new Float32Array(n); a = new Float32Array(n);
      s = new Float32Array(n); ph = new Float32Array(n);
      dx = new Float32Array(n); dy = new Float32Array(n);
      free = new Uint8Array(n);

      const cx = W / 2;
      const cy = oy + gh / 2;
      const reach = Math.hypot(W, H) * 0.6;

      for (let i = 0; i < n; i++) {
        const isFree = i >= g;
        free[i] = isFree ? 1 : 0;
        hx[i] = isFree ? Math.random() * W : ox + pts[i * 2];
        hy[i] = isFree ? Math.random() * H : oy + pts[i * 2 + 1];
        k[i] = 0.018 + Math.random() * 0.04;
        a[i] = isFree ? 0.15 + Math.random() * 0.35 : 0.45 + Math.random() * 0.55;
        s[i] = Math.random() < 0.08 ? 2 : Math.random() < 0.5 ? 1.4 : 1;
        ph[i] = Math.random() * Math.PI * 2;
        // Direction each grain flies when the hero scrolls away.
        const ang = Math.atan2(hy[i] - cy, hx[i] - cx) + (Math.random() - 0.5) * 0.9;
        const dist = reach * (0.3 + Math.random() * 0.9);
        dx[i] = Math.cos(ang) * dist;
        dy[i] = Math.sin(ang) * dist - H * 0.15;

        if (keepPositions && i < old.x.length) {
          x[i] = old.x[i];
          y[i] = old.y[i];
        } else if (reduced) {
          x[i] = hx[i];
          y[i] = hy[i];
        } else {
          // Start as a loose cloud spread well beyond the glyph.
          const r = reach * (0.35 + Math.random() * 0.75);
          const t = Math.random() * Math.PI * 2;
          x[i] = cx + Math.cos(t) * r;
          y[i] = cy + Math.sin(t) * r * 0.7;
        }
      }
    }

    function draw(time: number) {
      ctx!.clearRect(0, 0, W, H);
      ctx!.fillStyle = "#fff";
      const t = time / 1000;
      const ramp = Math.min(1, (time - start) / 2600);
      const sc = scatter * scatter;
      const R = Math.max(70, W * 0.08);
      const R2 = R * R;

      for (let i = 0; i < n; i++) {
        let tx: number;
        let ty: number;
        if (free[i]) {
          tx = hx[i] + Math.sin(t * 0.15 + ph[i]) * 30;
          ty = hy[i] + Math.cos(t * 0.12 + ph[i]) * 22;
        } else {
          tx = hx[i] + Math.sin(t * 0.9 + ph[i]) * 0.9 + dx[i] * sc;
          ty = hy[i] + Math.cos(t * 0.7 + ph[i]) * 0.9 + dy[i] * sc;
        }

        const kk = k[i] * (0.35 + ramp * 0.65);
        let ax = (tx - x[i]) * kk;
        let ay = (ty - y[i]) * kk;

        const px = x[i] - pointer.x;
        const py = y[i] - pointer.y;
        const d2 = px * px + py * py;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = (1 - d / R) * 2.4;
          ax += (px / d) * f;
          ay += (py / d) * f;
        }

        vx[i] = (vx[i] + ax) * 0.86;
        vy[i] = (vy[i] + ay) * 0.86;
        x[i] += vx[i];
        y[i] += vy[i];

        ctx!.globalAlpha = a[i] * (free[i] ? 1 : 1 - sc * 0.6);
        ctx!.fillRect(x[i], y[i], s[i], s[i]);
      }
      ctx!.globalAlpha = 1;
    }

    function loop(time: number) {
      if (!start) start = time;
      draw(time);
      raf = requestAnimationFrame(loop);
    }

    function play() {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }

    function pause() {
      running = false;
      cancelAnimationFrame(raf);
    }

    build(false);
    if (reduced) draw(0);

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()));
    io.observe(canvas);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build(true);
        if (reduced) draw(0);
      }, 120);
    });
    ro.observe(canvas);

    const host = canvas.closest("section") ?? canvas;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onScroll = () => {
      const h = (host as HTMLElement).offsetHeight || 1;
      scatter = Math.min(1, Math.max(0, window.scrollY / h));
    };
    const onVisibility = () => (document.hidden ? pause() : play());

    host.addEventListener("pointermove", onMove as EventListener, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    onScroll();

    return () => {
      pause();
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      host.removeEventListener("pointermove", onMove as EventListener);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [focusY, fill, fitAbove]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
