"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Glyph } from "./Logo";
import { Arrow } from "./Icons";
import { nav } from "@/lib/site";
import styles from "./Nav.module.css";

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);

  // Close the menu when the route changes.
  if (open && openedAt !== pathname) {
    setOpen(false);
  }

  // Past the first screenful the bar gathers into a capsule.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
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
    <header className={styles.header} data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <nav className={styles.bar} aria-label="Main">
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
