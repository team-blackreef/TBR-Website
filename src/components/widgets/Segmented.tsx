"use client";

import { useLayoutEffect, useRef, useState } from "react";
import base from "./widgets.module.css";

type Option<T extends string> = { id: T; label: string };

/**
 * A row of options with a dark pill that slides to the chosen one. Until the
 * pill has measured itself (and without JavaScript) the chosen option is simply
 * filled in.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly Option<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () => {
      const on = el.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (on) setPill({ x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight });
    };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(el);
    return () => resized.disconnect();
  }, [value]);

  // Let the first placement land without sliding in from nowhere.
  useLayoutEffect(() => {
    if (!pill || ready) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [pill, ready]);

  return (
    <div ref={row} role="group" aria-label={label} className={className ? `${base.segmented} ${className}` : base.segmented} data-pill={pill ? "" : undefined}>
      {pill ? (
        <span
          className={base.pill}
          data-ready={ready || undefined}
          style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }}
          aria-hidden="true"
        />
      ) : null}
      {options.map((o) => (
        <button key={o.id} type="button" className={`${base.chip} ${base.segment}`} aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
