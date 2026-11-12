"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Plays the footer in as the page reaches its end: the link columns rise one
 * after another, then the wordmark's letters. Scrolling back up resets both so
 * they play again. Without JavaScript or with reduced motion the footer is
 * simply shown.
 */
export function FooterReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const footer = document.querySelector<HTMLElement>("[data-footer]");
    if (!footer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    footer.dataset.armed = "";

    let raf = 0;
    const check = () => {
      raf = 0;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const left = end - window.scrollY; // px of scrolling left before the end
      const h = footer.offsetHeight;
      // Show past a threshold, hide again only well before it, so it never flickers.
      const toggle = (key: string, show: number, hide: number) => {
        if (left <= show) footer.dataset[key] = "";
        else if (left > hide) delete footer.dataset[key];
      };
      toggle("links", h * 0.55, h * 0.9);
      toggle("mark", 240, 720);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };

    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return null;
}
