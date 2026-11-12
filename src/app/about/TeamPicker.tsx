"use client";

import Image from "next/image";
import { useState } from "react";
import { team } from "@/lib/site";
import { icons, labels } from "@/components/SocialIcons";
import s from "./about.module.css";

/** The founders: a list of names beside one large portrait. Pointing at or choosing a name brings up that person. */
export function TeamPicker() {
  const [active, setActive] = useState(0);
  const m = team[active];
  const links = (Object.keys(labels) as (keyof typeof labels)[])
    .map((k) => ({ k, href: m[k] }))
    .filter((l): l is { k: keyof typeof labels; href: string } => Boolean(l.href));

  return (
    <div className={s.picker}>
      <div className={s.portraitCol}>
        <div className={s.portrait}>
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
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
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
