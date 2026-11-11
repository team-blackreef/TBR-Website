import Link from "next/link";
import { site } from "@/lib/site";
import { Rise } from "./Type";
import styles from "./CtaBand.module.css";

export function CtaBand({ title = "Have something in mind?" }: { title?: string }) {
  return (
    <section className={`section on-dark ${styles.band}`} data-tone="dark" aria-labelledby="cta-title">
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
          <p className={styles.alt}>
            or email{" "}
            <a href={`mailto:${site.email}`} className="text-link">
              {site.email}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
