"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Two jobs for the footer:
 *  - Marks it data-tall when the window is too short to show all of it, so the
 *    CSS stops pinning it (a pinned footer taller than the window would lose its
 *    top under the page).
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
    const check = () => {
      raf = 0;
      const h = footer.offsetHeight;
      if (h > window.innerHeight) footer.dataset.tall = "";
      else delete footer.dataset.tall;
      if (!animate) return;

      const end = document.documentElement.scrollHeight - window.innerHeight;
      const left = end - window.scrollY; // px of scrolling left before the end
      // Show past a threshold, hide again only well before it, so it never flickers.
      const toggle = (key: string, show: number, hide: number) => {
        if (left <= show) footer.dataset[key] = "";
        else if (left > hide) delete footer.dataset[key];
      };
      toggle("links", h * 0.55, h * 0.9);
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
    };
  }, [pathname]);

  return null;
}
