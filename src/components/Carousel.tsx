"use client";

import { Children, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Ph } from "./Phosphor";
import styles from "./Carousel.module.css";

/**
 * A row of cards that scrolls sideways. Swipe it, drag it with the mouse, or use
 * the arrows; it snaps to each card. Where it is narrower than 600px it becomes
 * tabs instead, one card at a time, and swiping the card moves between them.
 * Both layouts come from CSS (a container query), so nothing jumps on load.
 */
export function Carousel({ label, tabs, children }: { label: string; tabs: readonly string[]; children: React.ReactNode }) {
  const items = Children.toArray(children);
  const uid = useId();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const chipRow = useRef<HTMLDivElement>(null);
  const [stops, setStops] = useState<number[]>([0]);
  const [active, setActive] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [sel, setSel] = useState(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const smooth = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const tabbed = () => (chipRow.current ? getComputedStyle(chipRow.current).display !== "none" : false);

  // Where the row can stop (each card that can reach the left edge, then the
  // end), which stop is nearest, and whether either end has been reached.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      const start = el.scrollLeft < 4;
      const end = el.scrollLeft > max - 4;
      setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
      const kids = Array.from(el.children) as HTMLElement[];
      const pos = kids.map((k) => k.offsetLeft - el.offsetLeft).filter((x) => x < max - 4);
      if (max > 4) pos.push(max);
      if (!pos.length) pos.push(0);
      setStops((s) => (s.length === pos.length && s.every((v, i) => Math.abs(v - pos[i]) < 1) ? s : pos));
      let best = 0;
      pos.forEach((x, i) => {
        if (Math.abs(x - el.scrollLeft) < Math.abs(pos[best] - el.scrollLeft)) best = i;
      });
      setActive((a) => (a === best ? a : best));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", schedule, { passive: true });
    const resized = new ResizeObserver(schedule);
    resized.observe(el);
    return () => {
      el.removeEventListener("scroll", schedule);
      resized.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items.length]);

  // Each card plays its entrance the first time it comes into view.
  useEffect(() => {
    const el = root.current;
    const row = track.current;
    if (!el || !row) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.armed = "";
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.seen = "";
          seen.unobserve(e.target);
        }
      },
      { threshold: 0.3 },
    );
    for (const slide of Array.from(row.children)) seen.observe(slide);
    return () => seen.disconnect();
  }, [items.length]);

  // Keep the chosen tab in view without moving the page.
  useEffect(() => {
    const row = chipRow.current;
    const chip = row?.children[sel] as HTMLElement | undefined;
    if (row && chip && tabbed()) {
      row.scrollTo({ left: chip.offsetLeft - row.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: smooth() });
    }
  }, [sel]);

  const step = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const width = first ? first.getBoundingClientRect().width + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * width, behavior: smooth() });
  };

  const goTo = (i: number) => {
    const el = track.current;
    if (el && stops[i] !== undefined) el.scrollTo({ left: stops[i], behavior: smooth() });
  };

  const choose = (i: number) => setSel(Math.max(0, Math.min(items.length - 1, i)));

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = { ArrowRight: sel + 1, ArrowLeft: sel - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = Math.max(0, Math.min(items.length - 1, next));
    choose(i);
    (chipRow.current?.children[i] as HTMLElement | undefined)?.focus();
  };

  // Mouse drag scrolls the row; a drag that ends on a link does not follow it.
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !track.current || tabbed()) return;
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      el.setPointerCapture?.(e.pointerId);
      el.dataset.dragging = "";
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const d = drag.current;
    const el = track.current;
    drag.current = null;
    if (!d || !el || !d.moved) return;
    delete el.dataset.dragging;
    const stop = (ev: Event) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    el.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => el.removeEventListener("click", stop, { capture: true }), 0);
  };

  // In the tabbed layout a sideways swipe on the card moves to the next tab.
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = tabbed() ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dx = e.changedTouches[0].clientX - t.x;
    const dy = e.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(sel + (dx < 0 ? 1 : -1));
  };

  return (
    <section ref={root} className={styles.carousel} aria-label={label}>
      <div ref={chipRow} className={styles.chips} role="tablist" aria-label={label} onKeyDown={onTabKey}>
        {items.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            id={`${uid}-tab-${i}`}
            aria-selected={i === sel}
            aria-controls={`${uid}-slide-${i}`}
            tabIndex={i === sel ? 0 : -1}
            className={styles.chip}
            onClick={() => choose(i)}
          >
            {tabs[i] ?? `${i + 1}`}
          </button>
        ))}
      </div>

      <div
        ref={track}
        className={styles.track}
        tabIndex={0}
        role="group"
        aria-label={`${label}, scroll sideways for more`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        // Links and images would otherwise start the browser's own drag and cancel ours.
        onDragStart={(e) => e.preventDefault()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {items.map((item, i) => (
          <div
            key={i}
            id={`${uid}-slide-${i}`}
            className={styles.slide}
            role="group"
            aria-roledescription="slide"
            aria-label={`${tabs[i] ?? i + 1}, ${i + 1} of ${items.length}`}
            data-sel={i === sel || undefined}
          >
            {item}
          </div>
        ))}
      </div>

      <div className={styles.controls}>
        <div className={styles.stops}>
          {stops.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === active || undefined}
              onClick={() => goTo(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <div className={styles.arrows}>
          <button type="button" aria-label="Previous" onClick={() => step(-1)} disabled={edge.start}>
            <Ph name="ArrowLeft" size={18} />
          </button>
          <button type="button" aria-label="Next" onClick={() => step(1)} disabled={edge.end}>
            <Ph name="ArrowRight" size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
