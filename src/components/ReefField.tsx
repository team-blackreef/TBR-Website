"use client";

import { useEffect, useRef } from "react";
import { GLYPH_BOX, GLYPH_PATH } from "./Logo";

/**
 * "A reef isn't one thing. It's thousands of small things."
 * Thousands of grains of light drift in and settle into the reef glyph, then
 * the glyph shrinks into the round Team BlackReef badge (the grains settle
 * to solid white). They scatter from the pointer and drift apart as the hero scrolls
 * away. Reduced motion draws the finished badge once and stops.
 */
const BADGE_SRC = "/brand/badge.png"; // black shapes on transparent; only the alpha is used
const BADGE_RIM = 0.52; // fraction of the badge radius where rim, text and ring start
const BRAND = [255, 255, 255] as const; // the logo is white: keep in step with --brand
const MORPH_AT = 4200; // ms after start when the glyph begins to become the badge
const MORPH_FOR = 2400;
// Grains are drawn in three opacity groups (by index) so the canvas changes
// state a handful of times per frame instead of once per grain.
const GLYPH_ALPHA = [0.88, 0.94, 1];
const RIM_ALPHA = [0.72, 0.86, 1];
// Fade the field out toward the bottom (was a CSS mask, which phones recomposite every frame).
const FADE_FROM = 0.55;
const FADE_TO = 0.96;
export function ReefField({
  className,
  layer,
  focusY = 0.5,
  fill = 0.86,
  fitAbove,
  handoffAt,
}: {
  className?: string;
  /**
   * Ms after start when the settled glyph dissolves so a layer beneath can take
   * over (ReefType). The badge morph is skipped and the loop stops for good.
   */
  handoffAt?: number;
  /** Parallax depth for the hero (see Motion.tsx data-hero-layer). */
  layer?: string;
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
    const small = window.innerWidth < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);

    let W = 0;
    let H = 0;
    let n = 0;
    // Struct-of-arrays: position, velocity, home, and per-grain character.
    let x = new Float32Array(0);
    let y = x, vx = x, vy = x, hx = x, hy = x, bx = x, by = x, k = x, s = x, ph = x, dx = x, dy = x;
    let fade: CanvasGradient | null = null;
    let glyphN = 0; // particles [0, glyphN) form the glyph, the rest form the badge rim
    let badge: HTMLImageElement | null = null;
    // The rim and lettering, drawn crisp over the grains once they settle.
    let rim: { c: HTMLCanvasElement; x: number; y: number; d: number } | null = null;

    const pointer = { x: -9999, y: -9999 };
    let scatter = 0;
    let raf = 0;
    let running = false;
    let start = 0;
    let fadeOut = 1; // 1 until the handoff, then down to 0
    let done = false;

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
      return scatterIn(o.getImageData(0, 0, off.width, off.height), count, () => true);
    }

    /** Rim, lettering and ring of the badge, as points in a d x d box. */
    function sampleBadge(d: number, count: number) {
      if (!badge) return [];
      const off = document.createElement("canvas");
      off.width = off.height = Math.ceil(d);
      const o = off.getContext("2d", { willReadFrequently: true })!;
      const ih = d * (badge.naturalHeight / badge.naturalWidth);
      o.drawImage(badge, 0, (d - ih) / 2, d, ih);
      const r = d / 2;
      return scatterIn(o.getImageData(0, 0, off.width, off.height), count, (px, py) =>
        Math.hypot(px - r, py - r) > r * BADGE_RIM,
      );
    }

    /** The badge's rim and lettering as a white, pixel-sharp layer (the inner disc is cut out). */
    function makeRim(d: number, x: number, y: number) {
      const c = document.createElement("canvas");
      c.width = c.height = Math.round(d * dpr);
      const o = c.getContext("2d")!;
      const ih = c.width * (badge!.naturalHeight / badge!.naturalWidth);
      o.drawImage(badge!, 0, (c.width - ih) / 2, c.width, ih);
      o.globalCompositeOperation = "destination-out";
      o.beginPath();
      o.arc(c.width / 2, c.width / 2, (c.width / 2) * BADGE_RIM, 0, Math.PI * 2);
      o.fill();
      o.globalCompositeOperation = "source-in";
      o.fillStyle = "#fff";
      o.fillRect(0, 0, c.width, c.width);
      return { c, x, y, d };
    }

    function scatterIn(img: ImageData, count: number, ok: (px: number, py: number) => boolean) {
      const pts: number[] = [];
      let guard = count * 40;
      while (pts.length < count * 2 && guard-- > 0) {
        const px = Math.random() * img.width;
        const py = Math.random() * img.height;
        if (img.data[((py | 0) * img.width + (px | 0)) * 4 + 3] > 128 && ok(px, py)) pts.push(px, py);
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
      fade = ctx!.createLinearGradient(0, H * FADE_FROM, 0, H * FADE_TO);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(1, "#000");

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
      const cx = W / 2;
      const cy = oy + gh / 2;

      // The badge is a circle in the same band; its glyph is about 40% of its width.
      const D = Math.min(bandH * share, W * 0.82, gh * 1.15);
      const bgw = D * 0.4;
      const bgh = bgw * (GLYPH_BOX.h / GLYPH_BOX.w);

      // Fewer grains on small screens.
      const cap = W < 640 ? 1800 : 6500;
      const glyphCount = Math.round(Math.min(cap, Math.max(1200, (gw * gh) / 11)));
      const gp = sampleGlyph(gw, gh, glyphCount);
      const bgp = sampleGlyph(bgw, bgh, gp.length / 2);
      const rp = sampleBadge(D, Math.round(glyphCount * (W < 640 ? 1.1 : 1.3)));
      rim = badge ? makeRim(D, cx - D / 2, cy - D / 2) : null;
      glyphN = gp.length / 2;
      const ringN = badge ? rp.length / 2 : Math.round(glyphCount * 0.12);
      n = glyphN + ringN;

      const old = { x, y };
      x = new Float32Array(n); y = new Float32Array(n);
      vx = new Float32Array(n); vy = new Float32Array(n);
      hx = new Float32Array(n); hy = new Float32Array(n);
      bx = new Float32Array(n); by = new Float32Array(n);
      k = new Float32Array(n);
      s = new Float32Array(n); ph = new Float32Array(n);
      dx = new Float32Array(n); dy = new Float32Array(n);

      const reach = Math.hypot(W, H) * 0.6;
      const bcx = cx - D / 2;
      const bcy = cy - D / 2;

      for (let i = 0; i < n; i++) {
        const isGlyph = i < glyphN;
        if (isGlyph) {
          hx[i] = ox + gp[i * 2];
          hy[i] = oy + gp[i * 2 + 1];
          bx[i] = cx - bgw / 2 + bgp[i * 2];
          by[i] = cy - bgh / 2 + bgp[i * 2 + 1];
        } else {
          const j = i - glyphN;
          // Until they become the rim, these drift as a loose haze.
          hx[i] = Math.random() * W;
          hy[i] = Math.random() * H;
          bx[i] = badge ? bcx + rp[j * 2] : hx[i];
          by[i] = badge ? bcy + rp[j * 2 + 1] : hy[i];
        }
        k[i] = 0.018 + Math.random() * 0.04;
        s[i] = Math.random() < 0.15 ? 2.6 : Math.random() < 0.6 ? 2 : 1.5;
        ph[i] = Math.random() * Math.PI * 2;
        // Direction each grain flies when the hero scrolls away.
        const ang = Math.atan2(by[i] - cy, bx[i] - cx) + (Math.random() - 0.5) * 0.9;
        const dist = reach * (0.3 + Math.random() * 0.9);
        dx[i] = Math.cos(ang) * dist;
        dy[i] = Math.sin(ang) * dist - H * 0.15;

        if (keepPositions && i < old.x.length) {
          x[i] = old.x[i];
          y[i] = old.y[i];
        } else if (reduced) {
          x[i] = bx[i];
          y[i] = by[i];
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
      ctx!.globalCompositeOperation = "source-over";
      const t = time / 1000;
      const ramp = Math.min(1, (time - start) / 2600);
      const raw = handoffAt !== undefined ? 0 : reduced ? 1 : Math.min(1, Math.max(0, (time - start - MORPH_AT) / MORPH_FOR));
      const m = raw * raw * (3 - 2 * raw); // smoothstep: glyph -> badge
      const sc = scatter * scatter;
      const R = Math.max(70, W * 0.08);
      const R2 = R * R;
      // Grains brighten to solid white as they settle: the glyph first, the rim as it forms.
      const mix = (u: number) =>
        `rgb(${Math.round(255 + (BRAND[0] - 255) * u)},${Math.round(255 + (BRAND[1] - 255) * u)},${Math.round(255 + (BRAND[2] - 255) * u)})`;
      const glyphColour = mix(Math.min(1, ramp * ramp));
      const rimColour = mix(m);

      for (let i = 0; i < n; i++) {
        const isGlyph = i < glyphN;
        let tx: number;
        let ty: number;
        if (isGlyph) {
          tx = hx[i] + (bx[i] - hx[i]) * m + Math.sin(t * 0.9 + ph[i]) * 0.9 + dx[i] * sc;
          ty = hy[i] + (by[i] - hy[i]) * m + Math.cos(t * 0.7 + ph[i]) * 0.9 + dy[i] * sc;
        } else {
          // The haze drifts, then each grain takes its place on the rim.
          const driftX = hx[i] + Math.sin(t * 0.15 + ph[i]) * 30;
          const driftY = hy[i] + Math.cos(t * 0.12 + ph[i]) * 22;
          tx = driftX + (bx[i] - driftX) * m + dx[i] * sc;
          ty = driftY + (by[i] - driftY) * m + dy[i] * sc;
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
      }

      const dim = (1 - sc * 0.6) * fadeOut;
      const groups = [
        [0, glyphN, glyphColour, GLYPH_ALPHA],
        [glyphN, n, rimColour, RIM_ALPHA],
      ] as const;
      for (const [from, to, colour, alphas] of groups) {
        ctx!.fillStyle = colour;
        for (let g = 0; g < 3; g++) {
          ctx!.globalAlpha = alphas[g] * dim;
          for (let i = from + g; i < to; i += 3) ctx!.fillRect(x[i], y[i], s[i], s[i]);
        }
      }
      ctx!.globalAlpha = 1;

      // Once the grains have settled the rim and lettering sharpen, so the badge reads clearly.
      if (rim) {
        const k = Math.min(1, Math.max(0, (m - 0.55) / 0.45));
        const a = k * k * 0.95 * (1 - Math.min(1, scatter * 1.6));
        if (a > 0.01) {
          ctx!.globalAlpha = a;
          ctx!.drawImage(rim.c, rim.x, rim.y, rim.d, rim.d);
          ctx!.globalAlpha = 1;
        }
      }

      if (fade) {
        ctx!.globalCompositeOperation = "destination-out";
        ctx!.fillStyle = fade;
        ctx!.fillRect(0, H * FADE_FROM, W, H * (1 - FADE_FROM));
        ctx!.globalCompositeOperation = "source-over";
      }
    }

    function loop(time: number) {
      if (!start) start = time;
      if (handoffAt !== undefined && time - start > handoffAt) {
        fadeOut = Math.max(0, 1 - (time - start - handoffAt) / 900);
        if (fadeOut === 0) {
          ctx!.clearRect(0, 0, W, H);
          done = true;
          pause();
          return;
        }
      }
      draw(time);
      raf = requestAnimationFrame(loop);
    }

    function play() {
      if (running || reduced || done) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }

    function pause() {
      running = false;
      cancelAnimationFrame(raf);
    }

    build(false);
    // With a handoff, reduced motion leaves the canvas empty and the layer beneath shows at once.
    if (reduced && handoffAt === undefined) draw(0);

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || handoffAt !== undefined) return;
      badge = img;
      build(!reduced);
      if (reduced) draw(0);
    };
    img.src = BADGE_SRC;

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()));
    io.observe(canvas);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (done) return;
        build(true);
        if (reduced && handoffAt === undefined) draw(0);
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
      cancelled = true;
      pause();
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      host.removeEventListener("pointermove", onMove as EventListener);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [focusY, fill, fitAbove, handoffAt]);

  return <canvas ref={ref} className={className} data-hero-layer={layer} aria-hidden="true" />;
}
