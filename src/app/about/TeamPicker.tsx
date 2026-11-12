"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { team } from "@/lib/site";
import { icons, labels } from "@/components/SocialIcons";
import { scrollToY } from "@/components/Motion";
import s from "./about.module.css";

/**
 * The founders: a list of names beside one large portrait. Scrolling down the
 * page steps through them: the picker stays pinned while each stretch of
 * scrolling brings up the next founder, their photo wiping up over the one
 * before (down again when scrolling back) and settling from a slight zoom, as
 * in the Framer design. Choosing a name scrolls to that founder. Without
 * JavaScript it is a plain picker.
 */
export function TeamPicker() {
  const [shown, setShown] = useState({ active: 0, prev: -1, back: false });
  const scene = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const active = shown.active;
  const m = team[active];
  const show = (i: number) => setShown((st) => (st.active === i ? st : { active: i, prev: st.active, back: i < st.active }));
  const links = (Object.keys(labels) as (keyof typeof labels)[])
    .map((k) => ({ k, href: m[k] }))
    .filter((l): l is { k: keyof typeof labels; href: string } => Boolean(l.href));

  // How far into the scene the page has scrolled, from 0 to 1.
  const travel = () => {
    const el = scene.current;
    const pin = stage.current;
    if (!el || !pin) return null;
    const top = el.getBoundingClientRect().top + window.scrollY;
    return { top, length: Math.max(1, el.offsetHeight - pin.offsetHeight) };
  };

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    el.dataset.scroll = "";
    let raf = 0;
    const update = () => {
      raf = 0;
      const t = travel();
      if (!t) return;
      const p = Math.min(1, Math.max(0, (window.scrollY - t.top) / t.length));
      show(Math.min(team.length - 1, Math.floor(p * team.length)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
      delete el.dataset.scroll;
    };
  }, []);

  // Choosing a name scrolls to the middle of that founder's stretch.
  const go = (i: number) => {
    const t = travel();
    if (!t || !scene.current?.hasAttribute("data-scroll")) return show(i);
    scrollToY(t.top + ((i + 0.5) / team.length) * t.length);
  };

  return (
    <div ref={scene} className={s.scene} style={{ "--steps": team.length } as React.CSSProperties}>
      <div ref={stage} className={s.stage}>
        <div className={s.picker}>
          <div className={s.portraitCol}>
            <div className={s.portrait} data-wipe={shown.prev >= 0 ? (shown.back ? "down" : "up") : undefined}>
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
                <button type="button" aria-pressed={i === active} onClick={() => go(i)}>
                  <span className={s.name}>{p.fullName ?? p.name}</span>
                  <span className={s.role}>{p.role}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
