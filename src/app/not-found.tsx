import Link from "next/link";
import type { Metadata } from "next";
import { ReefField } from "@/components/ReefField";
import s from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className={`${s.page} on-dark`} data-tone="dark" aria-labelledby="nf-title">
      <ReefField className={s.field} focusY={0.5} fill={0.7} />
      <div className={`container ${s.copy}`}>
        <h1 id="nf-title" className="display">
          Lost at sea.
        </h1>
        <p className="lede">This page does not exist, or it has moved. The rest of the reef is still here.</p>
        <div className={s.actions}>
          <Link href="/" className="btn btn-solid">
            Go to the home page
          </Link>
          <Link href="/contact" className="btn btn-outline">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
