"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Glyph } from "./Logo";
import { Arrow } from "./Icons";
import { nav } from "@/lib/site";
import styles from "./Nav.module.css";

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const lens = useRef<SVGFEImageElement>(null);
  const [refract, setRefract] = useState(false);

  // Close the menu when the route changes.
  if (open && openedAt !== pathname) {
    setOpen(false);
  }

  // Past the first screenful the bar gathers into a capsule. The glass's glint
  // drifts slowly as the page scrolls (and follows the pointer, below).
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 40);
      if (!pointing) bar.current?.style.setProperty("--glint", `${20 + ((window.scrollY / 12) % 120) - 30}%`);
    };
    let pointing = false;
    const el = bar.current;
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !el) return;
      pointing = true;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--glint", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    };
    const leave = () => {
      pointing = false;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    el?.addEventListener("pointermove", follow);
    el?.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("scroll", update);
      el?.removeEventListener("pointermove", follow);
      el?.removeEventListener("pointerleave", leave);
    };
  }, []);

  // Chromium can run an SVG filter on what is behind an element, so there the
  // glass also bends the page behind its edges like a lens: a displacement map,
  // drawn for the capsule's size, pushes pixels near the rim towards the middle.
  // Safari and Firefox cannot, and keep the rest of the glass.
  useEffect(() => {
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
    if (!brands?.some((b) => /Chromium/.test(b.brand))) return;
    if (window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    const el = bar.current;
    const image = lens.current;
    if (!el || !image) return;
    const canvas = document.createElement("canvas");
    let raf = 0;
    const draw = () => {
      raf = 0;
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const px = ctx.createImageData(w, h);
      const r = h / 2;
      const band = Math.min(16, r * 0.8);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          // Distance in from the capsule's edge, and the way out from its spine.
          const cx = Math.min(Math.max(x + 0.5, r), w - r);
          const dx = x + 0.5 - cx;
          const dy = y + 0.5 - r;
          const len = Math.hypot(dx, dy) || 1;
          const inside = r - len;
          const s = inside < band && inside > -1 ? Math.pow(1 - Math.max(0, inside) / band, 2) : 0;
          const i = (y * w + x) * 4;
          px.data[i] = 128 + Math.round((dx / len) * s * 127);
          px.data[i + 1] = 128 + Math.round((dy / len) * s * 127);
          px.data[i + 2] = 128;
          px.data[i + 3] = 255;
        }
      }
      ctx.putImageData(px, 0, 0);
      image.setAttribute("href", canvas.toDataURL());
      image.setAttribute("width", String(w));
      image.setAttribute("height", String(h));
      setRefract(true);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    const resized = new ResizeObserver(schedule);
    resized.observe(el);
    return () => {
      resized.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const toggle = () => {
    setOpenedAt(pathname);
    setOpen((o) => !o);
  };

  return (
    <header
      className={styles.header}
      data-scrolled={scrolled || undefined}
      data-open={open || undefined}
      data-refract={refract || undefined}
    >
      {/* The lens for the glass's edges (Chromium only; see above). */}
      <svg className={styles.filters} aria-hidden="true" focusable="false">
        <filter id="liquid-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage ref={lens} x="0" y="0" preserveAspectRatio="none" result="lens" />
          <feDisplacementMap in="SourceGraphic" in2="lens" scale="36" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <nav ref={bar} className={styles.bar} aria-label="Main">
        <Link href="/" className={styles.brand} aria-label="Team BlackReef, home">
          <Glyph className={styles.glyph} />
          <span aria-hidden="true">Team BlackReef</span>
        </Link>

        <ul className={styles.links}>
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={styles.link}
                aria-current={pathname === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link href="/contact" className={`btn btn-primary ${styles.cta}`}>
          Start a project
          <Arrow />
        </Link>

        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={toggle}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span className={styles.bars} aria-hidden="true" />
        </button>
      </nav>

      <div id="mobile-menu" className={styles.menu} hidden={!open}>
        <ul>
          {nav.map((item, i) => (
            <li key={item.href} style={{ "--i": i } as React.CSSProperties}>
              <Link href={item.href} onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/contact" className={`btn btn-primary ${styles.menuCta}`} onClick={() => setOpen(false)}>
          Start a project
          <Arrow />
        </Link>
      </div>
    </header>
  );
}
