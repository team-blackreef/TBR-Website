"use client";

import { Children, useEffect, useRef, useState } from "react";
import { Arrow, ArrowLeft } from "./Icons";
import styles from "./Carousel.module.css";

/** A row of cards that scrolls sideways, with arrows and one segment per card. */
export function Carousel({ label, children }: { label: string; children: React.ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const items = Children.toArray(children);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const card = el.firstElementChild as HTMLElement | null;
      const step = card ? card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0") : el.clientWidth;
      setIndex(Math.min(items.length - 1, Math.round(el.scrollLeft / step)));
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  const go = (to: number) => {
    const el = track.current;
    const card = el?.children[Math.max(0, Math.min(items.length - 1, to))] as HTMLElement | undefined;
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className={styles.carousel} role="region" aria-roledescription="carousel" aria-label={label}>
      <ul ref={track} className={styles.track}>
        {items.map((child, i) => (
          <li key={i} className={styles.slide} aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
            {child}
          </li>
        ))}
      </ul>
      <div className={styles.controls}>
        <div className={styles.segments} aria-hidden="true">
          {items.map((_, i) => (
            <span key={i} data-on={i === index || undefined} />
          ))}
        </div>
        <div className={styles.arrows}>
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous">
            <ArrowLeft />
          </button>
          <button type="button" onClick={() => go(index + 1)} disabled={atEnd} aria-label="Next">
            <Arrow />
          </button>
        </div>
      </div>
    </div>
  );
}
