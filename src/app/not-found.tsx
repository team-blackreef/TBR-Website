import Link from "next/link";
import type { Metadata } from "next";
import { ReefField } from "@/components/ReefField";
import { Arrow } from "@/components/Icons";
import s from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className={s.page} aria-labelledby="nf-title">
      <ReefField className={s.field} focusY={0.5} fill={0.7} />
      <div className={`container ${s.copy}`}>
        <h1 id="nf-title" className="h1">
          Page not found
        </h1>
        <p className="body1">The link may be old, or the page has moved. Let’s get you somewhere useful.</p>
        <div className={s.actions}>
          <Link href="/" className="btn btn-primary">
            Back to home
            <Arrow />
          </Link>
          <Link href="/contact" className="btn btn-secondary">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
