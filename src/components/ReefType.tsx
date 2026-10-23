"use client";

import { useEffect, useRef } from "react";
import {
  layoutNextLineRange,
  materializeLineRange,
  prepareWithSegments,
  type LayoutCursor,
  type PreparedTextWithSegments,
} from "@chenglou/pretext";
import { GLYPH_BOX, GLYPH_PATH } from "./Logo";

/**
 * The reef glyph, set in type. The band above the headline is a field of what
 * we build; inside the glyph the words are bright, outside they are faint, so
 * the logo appears out of the text. Pretext lays each row out to the exact
 * width of every piece of the shape. Drawn once, and again only on resize.
 */
const INSIDE =
  "Websites. Mobile apps. Custom software. Product design. Cybersecurity. Care and support. " +
  "Built properly. Fixed quotes. One team, one plan, one price. Made in Mauritius. ";
const OUTSIDE =
  "dashboards portals bookings payments notifications backups firewalls design systems " +
  "online shops admin panels integrations audit trails monitoring hosting updates prototypes " +
  "user flows wireframes access control recovery plans analytics app store google play ";

// For slivers of the shape too narrow for the main text.
const SHORT = ["web", "UX", "apps", "API", "iOS", "UI", "code", "SQL", "data", "CSS", "ship", "dev", "care", "Go"];
let shortAt = 0;

type Flow = { prepared: PreparedTextWithSegments; cursor: LayoutCursor };

export function ReefType({ className, fitAbove, layer }: { className?: string; fitAbove?: string; layer?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let cancelled = false;

    function draw() {
      if (cancelled || !canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // The same band and glyph box as ReefField, so the particles hand over to the type in place.
      let bandTop = 0;
      let bandH = H;
      const below = fitAbove ? canvas.closest("section")?.querySelector<HTMLElement>(fitAbove) : null;
      if (below) {
        const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 52;
        bandTop = nav + 12;
        bandH = Math.max(120, below.offsetTop - bandTop - 16);
      }

      const gh = Math.min(bandH * 0.9, W * 0.7 * (GLYPH_BOX.h / GLYPH_BOX.w));
      const gw = gh * (GLYPH_BOX.w / GLYPH_BOX.h);
      const gx = (W - gw) / 2;
      const gy = Math.max(8, bandTop + bandH / 2 - gh / 2);
      const cx = W / 2;
      const cy = gy + gh / 2;

      // The glyph's silhouette, in canvas pixels, to tell inside from outside.
      const mask = document.createElement("canvas");
      mask.width = Math.ceil(W);
      mask.height = Math.ceil(H);
      const m = mask.getContext("2d", { willReadFrequently: true })!;
      const sc = gw / GLYPH_BOX.w;
      m.setTransform(sc, 0, 0, sc, gx, gy);
      m.translate(0, GLYPH_BOX.h);
      m.scale(0.1, -0.1);
      m.fill(new Path2D(GLYPH_PATH));
      const alpha = m.getImageData(0, 0, mask.width, mask.height).data;
      const filled = (x: number, y: number) => alpha[(y * mask.width + x) * 4 + 3] >= 128;

      const size = Math.max(6.5, Math.min(10, gh / 38));
      const lh = size * 1.06;
      const family = getComputedStyle(document.body).fontFamily;
      const fonts = { in: `700 ${size}px ${family}`, out: `400 ${size}px ${family}` };
      const flows: Record<"in" | "out", Flow> = {
        in: { prepared: prepareWithSegments(INSIDE, fonts.in), cursor: { segmentIndex: 0, graphemeIndex: 0 } },
        out: { prepared: prepareWithSegments(OUTSIDE, fonts.out), cursor: { segmentIndex: 0, graphemeIndex: 0 } },
      };
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";

      // The faint field fades out with distance from the glyph.
      const reach = Math.max(gw, gh) * 1.15;
      const top = Math.max(bandTop, gy - lh * 2);
      const bottom = Math.min(bandTop + bandH, gy + gh + lh * 2);

      for (let y = top + lh / 2; y < bottom; y += lh) {
        const row = Math.min(mask.height - 1, Math.round(y));
        let x = 0;
        while (x < W) {
          // One run of the same side of the edge, cut to at most 160px so the fade can vary along it.
          const inside = filled(x, row);
          const from = x;
          while (x < W && filled(x, row) === inside && x - from < (inside ? Infinity : 160)) x++;
          const span = x - from;
          if (inside) {
            setRun(ctx, flows.in, fonts.in, from, y, span, size, 1);
          } else {
            const d = Math.hypot(from + span / 2 - cx, (y - cy) * 1.2) / reach;
            const a = 0.24 * Math.max(0, 1 - d) ** 1.6;
            if (a > 0.02) setRun(ctx, flows.out, fonts.out, from, y, span, size, a);
          }
        }
      }
      ctx.globalAlpha = 1;
      canvas.dataset.ready = "";
    }

    let resizeTimer = 0;
    let lastW = 0;
    const ro = new ResizeObserver(([e]) => {
      // Phones resize the hero as the address bar slides; only a width change needs a new layout.
      if (Math.abs(e.contentRect.width - lastW) < 1) return;
      lastW = e.contentRect.width;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(draw, 120);
    });
    // Pretext measures with the real font, so wait for it before the first layout.
    document.fonts.ready.then(() => {
      if (cancelled || !canvas) return;
      lastW = canvas.getBoundingClientRect().width;
      draw();
      ro.observe(canvas);
    });

    return () => {
      cancelled = true;
      ro.disconnect();
      window.clearTimeout(resizeTimer);
    };
  }, [fitAbove]);

  return <canvas ref={ref} className={className} data-hero-layer={layer} aria-hidden="true" />;
}

/** Sets the next words of a flow into one run, stretched to its full width so edges stay crisp. */
function setRun(
  ctx: CanvasRenderingContext2D,
  flow: Flow,
  font: string,
  x: number,
  y: number,
  span: number,
  size: number,
  alpha: number,
) {
  // A little air between runs, so words on either side of an edge never touch.
  const pad = size * 0.3;
  x += pad;
  span -= pad * 2;
  if (span < size * 0.6) return;
  ctx.font = font;
  ctx.globalAlpha = alpha;
  if (span < size * 4.5) {
    fillSliver(ctx, x, y, span, size);
    return;
  }
  let range = layoutNextLineRange(flow.prepared, span, flow.cursor);
  if (!range) {
    flow.cursor = { segmentIndex: 0, graphemeIndex: 0 }; // out of words: start again
    range = layoutNextLineRange(flow.prepared, span, flow.cursor);
    if (!range) return;
  }
  // Pretext splits a word that cannot fit; use a short word there rather than half of one.
  if (range.end.graphemeIndex !== 0) {
    fillSliver(ctx, x, y, span, size);
    return;
  }
  flow.cursor = range.end;
  const line = materializeLineRange(flow.prepared, range);
  const words = line.text.trim().split(/\s+/);
  const inked = words.reduce((w, word) => w + ctx.measureText(word).width, 0);
  const gap = (span - inked) / Math.max(1, words.length - 1);
  if (words.length === 1 || gap > size * 1.4) {
    ctx.fillText(words.join(" "), x + (span - line.width) / 2, y);
    return;
  }
  for (const word of words) {
    ctx.fillText(word, x, y);
    x += ctx.measureText(word).width + gap;
  }
}

/** A short word that fits the sliver, or failing that a fine rule, so narrow strokes still read as type. */
function fillSliver(ctx: CanvasRenderingContext2D, x: number, y: number, span: number, size: number) {
  for (let tries = 0; tries < SHORT.length; tries++) {
    const word = SHORT[shortAt++ % SHORT.length];
    const w = ctx.measureText(word).width;
    if (w <= span) {
      ctx.fillText(word, x + (span - w) / 2, y);
      return;
    }
  }
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * 0.6;
  ctx.fillRect(x, y - size * 0.1, span, size * 0.2);
  ctx.globalAlpha = a;
}
