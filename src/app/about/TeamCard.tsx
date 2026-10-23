"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { team } from "@/lib/site";
import s from "./about.module.css";

type Member = (typeof team)[number];

const icons = {
  linkedin: (
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.79-1.7-2.79-1.7 0-1.96 1.33-1.96 2.7V21h-4z" />
  ),
  website: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-9 9h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"
    />
  ),
  github: (
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
  ),
  instagram: (
    <path d="M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2zM17 5.8a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 2c-2.7 0-3.05.01-4.1.06C4.6 2.2 2.2 4.6 2.06 7.9 2.01 8.95 2 9.3 2 12s.01 3.05.06 4.1c.15 3.3 2.55 5.7 5.84 5.84 1.05.05 1.4.06 4.1.06s3.05-.01 4.1-.06c3.3-.15 5.7-2.55 5.84-5.84.05-1.05.06-1.4.06-4.1s-.01-3.05-.06-4.1C21.8 4.6 19.4 2.2 16.1 2.06 15.05 2.01 14.7 2 12 2zm0 1.8c2.67 0 2.99.01 4.04.06 2.4.11 3.99 1.7 4.1 4.1.05 1.05.06 1.37.06 4.04s-.01 2.99-.06 4.04c-.11 2.4-1.7 3.99-4.1 4.1-1.05.05-1.37.06-4.04.06s-2.99-.01-4.04-.06c-2.4-.11-3.99-1.7-4.1-4.1C3.81 14.99 3.8 14.67 3.8 12s.01-2.99.06-4.04c.11-2.4 1.7-3.99 4.1-4.1C9.01 3.81 9.33 3.8 12 3.8z" />
  ),
};

const labels = { linkedin: "LinkedIn", website: "Website", github: "GitHub", instagram: "Instagram" } as const;

/** A founder's portrait. Tap it to see where to find them. */
export function TeamCard({ m }: { m: Member }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const links = (Object.keys(labels) as (keyof typeof labels)[])
    .map((k) => ({ k, href: m[k] }))
    .filter((l): l is { k: keyof typeof labels; href: string } => Boolean(l.href));

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className={s.portrait} data-open={open || undefined}>
      <button
        type="button"
        className={s.portraitBtn}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <Image
          src={m.photo}
          alt={`${m.fullName ?? m.name}, ${m.role} of Team BlackReef`}
          width={800}
          height={1000}
          sizes="(max-width: 640px) 50vw, 20vw"
        />
        <span className={s.portraitCue} aria-hidden="true">
          +
        </span>
        <span className="sr-only">{open ? "Hide links" : `Show links for ${m.name}`}</span>
      </button>
      <div id={panelId} className={s.links} hidden={!open}>
        <p>{m.fullName ?? m.name}</p>
        <ul>
          {links.map(({ k, href }) => (
            <li key={k}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {icons[k]}
                </svg>
                {k === "website" ? new URL(href).hostname.replace(/^www\./, "") : labels[k]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
