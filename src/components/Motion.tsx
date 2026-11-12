"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide scroll choreography. Pages opt in with data attributes, so the
 * section components stay free of animation code. Every element is fully
 * visible in the server markup; hidden start states are only set here, so no
 * JavaScript or reduced motion leaves a complete, readable page.
 */
export function SiteMotion() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scrolling lives for the whole session.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -104 } });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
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
 * Parallax, kept subtle. Phones get about 40% of the movement.
 *  - data-parallax-img: the image inside this frame slides within it.
 *  - data-zoom: a background photo that slowly grows as its section scrolls away.
 *  - data-hero-copy: the hero copy drifts up and fades as the page moves on.
 */
function parallax() {
  const k = window.matchMedia("(max-width: 809.98px)").matches ? 0.4 : 1;

  gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((frame) => {
    const img = frame.querySelector("img");
    // On phones the frame fits the photo exactly, so zooming it to slide would crop it again.
    if (!img || k < 1) return;
    const a = 7 * k;
    gsap.fromTo(
      img,
      { yPercent: -a, scale: 1.16 },
      { yPercent: a, scale: 1.16, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } }
    );
  });

  gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
    const section = el.closest("section") ?? el;
    gsap.fromTo(
      el,
      { scale: 1 },
      { scale: 1 + 0.14 * k, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true } }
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
