"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { team } from "@/lib/site";
import { icons, labels } from "@/components/SocialIcons";
import s from "./about.module.css";

type Member = (typeof team)[number];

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
