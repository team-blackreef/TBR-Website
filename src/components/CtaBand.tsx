import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { site } from "@/lib/site";
import { Rise } from "./Type";
import styles from "./CtaBand.module.css";

export function CtaBand({ title = "Have something in mind?" }: { title?: string }) {
  return (
    <section className={`section on-dark ${styles.band}`} data-tone="dark" aria-labelledby="cta-title">
      <div className={styles.badge} data-spin data-drift="0.08" aria-hidden="true">
        <BrandMark glow={false} />
      </div>
      <div className={`container ${styles.inner}`}>
        <Rise className="display" id="cta-title">
          {title}
        </Rise>
        <p className="lede" data-reveal>
          Tell us what you are trying to build. We reply within one business day with next
          steps, or an honest answer if we are not the right fit.
        </p>
        <div className={styles.actions} data-reveal>
          <Link href="/contact" className="btn btn-solid">
            Start a project
          </Link>
          <a href={`mailto:${site.email}`} className="btn btn-outline">
            Email {site.email}
          </a>
        </div>
      </div>
    </section>
  );
}
