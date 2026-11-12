"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Three jobs for the footer:
 *  - Marks it data-tall when the window is too short to show all of it, so the
 *    CSS stops pinning it (a pinned footer taller than the window would lose its
 *    top under the page).
 *  - A footer that is too tall to pin (most phones) is raised from under the
 *    page as it comes into view instead: it starts tucked up beneath the page
 *    and settles as you scroll, so the page still seems to lift off it.
 *  - Plays it in as the page reaches its end: the link columns rise one after
 *    another, then the wordmark's letters. Scrolling back up resets both so they
 *    play again. Without JavaScript or with reduced motion the footer is simply
 *    shown.
 */
export function FooterReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const footer = document.querySelector<HTMLElement>("[data-footer]");
    if (!footer) return;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate) footer.dataset.armed = "";

    let raf = 0;
    let shift = 0; // how far the footer is currently raised, in px
    const raise = (tall: boolean) => {
      let next = 0;
      if (tall && animate) {
        const vh = window.innerHeight;
        const top = footer.getBoundingClientRect().top - shift; // where it would be unraised
        const seen = Math.min(1, Math.max(0, (vh - top) / (vh * 0.9)));
        next = -(1 - seen) * Math.min(vh * 0.35, 280);
      }
      if (Math.abs(next - shift) < 0.25) return;
      shift = next;
      footer.style.transform = shift ? `translate3d(0, ${shift.toFixed(1)}px, 0)` : "";
    };

    const check = () => {
      raf = 0;
      const h = footer.offsetHeight;
      const tall = h > window.innerHeight;
      if (tall) footer.dataset.tall = "";
      else delete footer.dataset.tall;
      raise(tall);
      if (!animate) return;

      const end = document.documentElement.scrollHeight - window.innerHeight;
      const left = end - window.scrollY; // px of scrolling left before the end
      // Show past a threshold, hide again only well before it, so it never flickers.
      const toggle = (key: string, show: number, hide: number) => {
        if (left <= show) footer.dataset[key] = "";
        else if (left > hide) delete footer.dataset[key];
      };
      // A rising footer shows its links sooner, so it never arrives empty.
      if (tall) toggle("links", h * 0.85, h * 1.15);
      else toggle("links", h * 0.55, h * 0.9);
      toggle("mark", 240, 720);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };

    check();
    const resized = new ResizeObserver(schedule);
    resized.observe(footer);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      resized.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
      footer.style.transform = "";
    };
  }, [pathname]);

  return null;
}
