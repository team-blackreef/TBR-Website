"use client";

import Image from "next/image";
import { useState } from "react";
import { team } from "@/lib/site";
import { icons, labels } from "@/components/SocialIcons";
import s from "./about.module.css";

/**
 * The founders: a list of names beside one large portrait. Pointing at or
 * choosing a name brings up that person, their photo wiping up from the bottom
 * over the one before and settling from a slight zoom, as in the Framer design.
 */
export function TeamPicker() {
  const [shown, setShown] = useState({ active: 0, prev: -1 });
  const active = shown.active;
  const m = team[active];
  const show = (i: number) => setShown((s) => (s.active === i ? s : { active: i, prev: s.active }));
  const links = (Object.keys(labels) as (keyof typeof labels)[])
    .map((k) => ({ k, href: m[k] }))
    .filter((l): l is { k: keyof typeof labels; href: string } => Boolean(l.href));

  return (
    <div className={s.picker}>
      <div className={s.portraitCol}>
        <div className={s.portrait} data-wipe={shown.prev >= 0 || undefined}>
          {team.map((p, i) => (
            <Image
              key={p.slug}
              src={p.photo}
              alt={i === active ? `${p.fullName ?? p.name}, ${p.role} of Team BlackReef` : ""}
              aria-hidden={i === active ? undefined : true}
              width={800}
              height={1000}
              sizes="(max-width: 810px) 100vw, 360px"
              data-on={i === active || undefined}
              data-prev={i === shown.prev || undefined}
            />
          ))}
        </div>
        <ul className={s.socials} aria-label={`Find ${m.name} online`}>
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

      <ul className={s.names}>
        {team.map((p, i) => (
          <li key={p.slug}>
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => show(i)}
              onMouseEnter={() => show(i)}
              onFocus={() => show(i)}
            >
              <span className={s.name}>{p.fullName ?? p.name}</span>
              <span className={s.role}>{p.role}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
