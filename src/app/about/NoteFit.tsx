"use client";

import { useLayoutEffect, useRef } from "react";

const RATIO = 1200 / 918; // the founders' note photo
const BELOW = 28; // space kept under the heading at the fold, in px

/**
 * On a phone, sizes the opening of the founders' note (the photo and its
 * caption, the date line and the heading) to exactly one screen, so the letter
 * starts just below the fold. Short screens get a smaller photo; tall ones get
 * even space around a full-width one. The photo is always shown whole. It sets
 * --note-photo-w and --note-gap on the section; about.module.css uses them.
 */
export function NoteFit() {
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const section = marker.current?.closest("section");
    const photo = section?.querySelector<HTMLElement>("figure");
    const box = photo?.firstElementChild as HTMLElement | null | undefined;
    const caption = photo?.querySelector("figcaption");
    const letter = section?.querySelector<HTMLElement>("article");
    const meta = letter?.firstElementChild as HTMLElement | null | undefined;
    const heading = letter?.querySelector("h1");
    const grid = photo?.parentElement;
    if (!section || !photo || !box || !caption || !letter || !meta || !heading || !grid) return;

    // The small viewport (Safari with its toolbars showing), which does not
    // change as they slide in and out.
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    const phone = window.matchMedia("(max-width: 809.98px)");

    const fit = () => {
      if (!phone.matches) {
        section.style.removeProperty("--note-photo-w");
        section.style.removeProperty("--note-gap");
        return;
      }
      const gap = (el: Element) => parseFloat(getComputedStyle(el).rowGap) || 0;
      // Everything in the opening but the photo, measured from the layout so
      // the scroll-in animations do not get in the way.
      const rest =
        (parseFloat(getComputedStyle(section).paddingTop) || 0) +
        gap(photo) +
        caption.offsetHeight +
        gap(grid) +
        meta.offsetHeight +
        gap(letter) +
        heading.offsetHeight;
      const room = probe.offsetHeight - rest - BELOW;
      const height = Math.max(150, Math.min(room, photo.clientWidth / RATIO));
      section.style.setProperty("--note-photo-w", `${Math.round(height * RATIO)}px`);
      section.style.setProperty("--note-gap", `${Math.max(0, Math.floor((room - height) / 2))}px`);
    };

    fit();
    const resized = new ResizeObserver(fit);
    resized.observe(photo);
    resized.observe(heading);
    phone.addEventListener("change", fit);
    return () => {
      resized.disconnect();
      phone.removeEventListener("change", fit);
      probe.remove();
      section.style.removeProperty("--note-photo-w");
      section.style.removeProperty("--note-gap");
    };
  }, []);

  return <span ref={marker} hidden />;
}
