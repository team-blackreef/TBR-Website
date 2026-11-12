"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
// Phones resize the window as their toolbars slide in and out while scrolling;
// re-measuring every scene then makes scrubbed animations jump.
ScrollTrigger.config({ ignoreMobileResize: true });

// The session's smooth scroller, so components can scroll the page with it.
let lenis: Lenis | null = null;

/** Scroll the page to y (px from the top), smoothly unless motion is reduced. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/**
 * Site-wide scroll choreography. Pages opt in with data attributes, so the
 * section components stay free of animation code. Every element is fully
 * visible in the server markup; hidden start states are only set here, so no
 * JavaScript or reduced motion leaves a complete, readable page.
 */
export function SiteMotion() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  // iOS Safari only shows :active styles (the tap feedback on buttons, rows and
  // links) once the page listens for touches.
  useEffect(() => {
    const noop = () => undefined;
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);

  // Smooth scrolling lives for the whole session.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const smooth = new Lenis({ lerp: 0.12, anchors: { offset: -104 } });
    lenisRef.current = smooth;
    lenis = smooth;
    smooth.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => smooth.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      smooth.destroy();
      lenisRef.current = null;
      lenis = null;
    };
  }, []);

  // A new page starts at the top. Lenis keeps its own scroll target, so without
  // this it pulled the new page back down to the old position. Links with a #hash
  // are left to the browser and Lenis anchors.
  useLayoutEffect(() => {
    if (window.location.hash) return;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

/**
 * Per-page scenes. Rendered first inside each page so it hydrates with the
 * page's own markup, and so its layout-effect cleanup reverts pins before
 * React removes the page.
 */
export function PageMotion() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      reveals();
      parallax();
      tilt();
      counters();
      riseWords();
      return touchFocus();
    });

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, [pathname]);

  return null;
}

/** Fade and lift into view. A container with data-reveal="stagger" staggers its children 30ms apart. */
function reveals() {
  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
    const stagger = el.dataset.reveal === "stagger";
    const targets = stagger ? Array.from(el.children) : [el];
    gsap.from(targets, {
      y: 32,
      autoAlpha: 0,
      duration: 0.8,
      ease: "expo.out",
      stagger: stagger ? 0.03 : 0,
      scrollTrigger: { trigger: el, start: "top 95%", once: true },
    });
  });
}

/**
 * Parallax, kept subtle, and the same on phones as on desktop.
 *  - data-parallax-img: the image inside this frame slides within it.
 *  - data-zoom: a background photo that slowly grows as its section scrolls away.
 *  - data-hero-copy: the hero copy drifts up and fades as the page moves on.
 */
function parallax() {
  gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((frame) => {
    const img = frame.querySelector("img");
    if (!img) return;
    gsap.fromTo(
      img,
      { yPercent: -7, scale: 1.16 },
      { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } }
    );
  });

  gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
    const section = el.closest("section") ?? el;
    gsap.fromTo(
      el,
      { scale: 1 },
      { scale: 1.14, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true } }
    );
  });

  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const copy = hero?.querySelector("[data-hero-copy]");
  if (hero && copy) {
    gsap.to(copy, {
      yPercent: -40,
      autoAlpha: 0,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "45% top", scrub: true },
    });
  }
}

/** A photo marked data-tilt starts leaning back and settles flat as it scrolls into view. */
function tilt() {
  gsap.utils.toArray<HTMLElement>("[data-tilt]").forEach((el) => {
    gsap.fromTo(
      el,
      { rotateX: 22, transformPerspective: 1600, transformOrigin: "50% 100%" },
      { rotateX: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 25%", scrub: true } }
    );
  });
}

/** Numbers marked data-count count up from zero the first time they are seen. */
function counters() {
  gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const n = { v: 0 };
    gsap.to(n, {
      v: target,
      duration: 1.6,
      ease: "expo.out",
      onUpdate: () => {
        el.textContent = String(Math.round(n.v));
      },
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });
}

/** Headings marked data-rise lift in word by word from a clip mask. */
function riseWords() {
  gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
    const words = el.querySelectorAll("[data-rise-word]");
    gsap.from(words, {
      yPercent: 110,
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.04,
      scrollTrigger: { trigger: el, start: "top 95%", once: true },
    });
  });
}

/**
 * Touch screens cannot hover, so lists marked data-touch-focus light up the
 * item crossing the middle of the screen instead, as the finger scrolls. The
 * attribute's value picks the items (default: the list's children); the item in
 * focus gets data-focus, and the list gets data-spot while one is.
 */
function touchFocus() {
  if (!window.matchMedia("(hover: none)").matches) return;
  const undo: (() => void)[] = [];
  document.querySelectorAll<HTMLElement>("[data-touch-focus]").forEach((list) => {
    const items = Array.from(list.querySelectorAll<HTMLElement>(list.dataset.touchFocus || ":scope > *"));
    const inBand = new Set<Element>();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target);
          else inBand.delete(e.target);
        }
        const on = items.find((i) => inBand.has(i));
        for (const i of items) {
          if (i === on) i.dataset.focus = "";
          else delete i.dataset.focus;
        }
        if (on) list.dataset.spot = "";
        else delete list.dataset.spot;
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    items.forEach((i) => watch.observe(i));
    undo.push(() => {
      watch.disconnect();
      items.forEach((i) => delete i.dataset.focus);
      delete list.dataset.spot;
    });
  });
  return () => undo.forEach((u) => u());
}
