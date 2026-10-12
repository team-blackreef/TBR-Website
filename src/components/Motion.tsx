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

  // A soft light that follows the pointer across tiles.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-spotlight]");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}

/**
 * Per-page scenes. Rendered first inside each page so it hydrates with the
 * page's own markup, and so its layout-effect cleanup reverts pins before
 * React removes the page.
 */
export function PageMotion() {
  const pathname = usePathname();

  // The header takes the tone of the section beneath it.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-header]");
    if (!header) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main [data-tone]"));
    const probe = 26;
    const update = () => {
      const under = sections.find((sec) => {
        const r = sec.getBoundingClientRect();
        return r.top <= probe && r.bottom > probe;
      });
      header.dataset.tone = under?.dataset.tone ?? "dark";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      reveals();
      parallax();
      scrubWords();
      clipReveals();
      processLine();
      marquees();
      spins();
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

/** Fade and lift into view. A container with data-reveal="stagger" staggers its children. */
function reveals() {
  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
    const stagger = el.dataset.reveal === "stagger";
    const targets = stagger ? Array.from(el.children) : [el];
    gsap.from(targets, {
      y: 32,
      autoAlpha: 0,
      duration: 0.8,
      ease: "expo.out",
      stagger: stagger ? 0.06 : 0,
      scrollTrigger: { trigger: el, start: "top 95%", once: true },
    });
  });
}

/**
 * Parallax, kept subtle. Phones get about 40% of the movement.
 *  - data-parallax="0.2": moves against the scroll by that fraction of its height.
 *  - data-drift="0.1": drifts slower than the page, centred on the viewport.
 *  - data-parallax-img: the image inside this frame slides within it.
 */
function parallax() {
  const k = window.matchMedia("(max-width: 820px)").matches ? 0.4 : 1;

  gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
    const a = parseFloat(el.dataset.drift || "0.1") * 100 * k;
    gsap.fromTo(
      el,
      { yPercent: -a },
      {
        yPercent: a,
        ease: "none",
        scrollTrigger: { trigger: el.closest("section") ?? el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((frame) => {
    const img = frame.querySelector("img");
    if (!img) return;
    const a = 7 * k;
    gsap.fromTo(
      img,
      { yPercent: -a, scale: 1.16 },
      { yPercent: a, scale: 1.16, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } }
    );
  });

  // The hero's light and particles sit deeper than the headline: they lag as it scrolls away.
  const heroEl = document.querySelector<HTMLElement>("[data-hero]");
  if (heroEl) {
    heroEl.querySelectorAll<HTMLElement>("[data-hero-layer]").forEach((layer) => {
      const depth = parseFloat(layer.dataset.heroLayer || "0.15") * 100 * k;
      gsap.to(layer, {
        yPercent: depth,
        ease: "none",
        scrollTrigger: { trigger: heroEl, start: "top top", end: "bottom top", scrub: true },
      });
    });
  }

  gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
    const amount = parseFloat(el.dataset.parallax || "0.15") * 100 * k;
    gsap.fromTo(
      el,
      { yPercent: amount },
      {
        yPercent: -amount,
        ease: "none",
        scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
  });

  // The hero copy drifts up and fades as the reef scatters.
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const copy = hero?.querySelector("[data-hero-copy]");
  if (hero && copy) {
    gsap.to(copy, {
      yPercent: -30,
      autoAlpha: 0,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
    });
  }
}

/** The manifesto: pinned briefly while each word brightens in reading order. */
function scrubWords() {
  gsap.utils.toArray<HTMLElement>("[data-scrub-words]").forEach((block) => {
    const words = block.querySelectorAll("[data-word]");
    const pin = block.closest<HTMLElement>("[data-pin]") ?? block;
    const section = pin.parentElement ?? pin;
    gsap.fromTo(
      words,
      { opacity: 0.6 }, // unread words stay readable: 60% white is about 5.7:1 on black
      {
        opacity: 1,
        ease: "none",
        stagger: 0.04,
        // Pinned for half a screen on top of the section's own height: 1.5 screens in all.
        scrollTrigger: { trigger: section, start: "top top", end: "+=50%", scrub: 0.3, pin },
      }
    );
  });
}

/** Images open from a rounded inset to full bleed. */
function clipReveals() {
  gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
    const img = el.querySelector("img");
    const st = { trigger: el, start: "top 90%", end: "top 15%", scrub: true };
    gsap.fromTo(
      el,
      { clipPath: "inset(12% 9% 12% 9% round 40px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: st }
    );
    if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: st });
  });
}

/** The process line draws itself and lights each step as it passes. */
function processLine() {
  const wrap = document.querySelector<HTMLElement>("[data-process]");
  if (!wrap) return;
  const fill = wrap.querySelector("[data-process-fill]");
  const steps = Array.from(wrap.querySelectorAll<HTMLElement>("[data-step]"));
  steps.forEach((s) => (s.dataset.active = "false"));
  const axis = window.matchMedia("(max-width: 640px)").matches ? "scaleY" : "scaleX";
  gsap.fromTo(
    fill,
    { [axis]: 0 },
    {
      [axis]: 1,
      ease: "none",
      scrollTrigger: {
        trigger: wrap,
        start: "top 70%",
        end: "bottom 55%",
        scrub: 0.3,
        onUpdate: ({ progress }) => {
          steps.forEach((s, i) => {
            s.dataset.active = String(progress >= i / Math.max(1, steps.length - 1) - 0.02);
          });
        },
      },
    }
  );
}

/** Rows of type that slide with the scroll, alternate rows in opposite directions. */
function marquees() {
  gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((row, i) => {
    const dir = i % 2 === 0 ? -1 : 1;
    gsap.fromTo(
      row,
      { xPercent: dir < 0 ? 0 : -25 },
      {
        xPercent: dir < 0 ? -25 : 0,
        ease: "none",
        scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
  });
}

function spins() {
  gsap.utils.toArray<HTMLElement>("[data-spin]").forEach((el) => {
    gsap.fromTo(
      el,
      { rotate: -60 },
      {
        rotate: 120,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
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
