import Link from "next/link";
import { cacheLife } from "next/cache";
import { Arrow } from "./Icons";
import { FooterReveal } from "./FooterReveal";
import { services, site } from "@/lib/site";
import styles from "./Footer.module.css";

const WORDMARK = "Team BlackReef";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();

  return (
    <footer className={styles.footer} data-footer>
      <FooterReveal />
      <div className={`container ${styles.inner}`}>
        <div className={styles.top}>
          <div className={`${styles.cta} ${styles.reveal}`} style={{ "--i": 0 } as React.CSSProperties}>
            <p className={`h2 ${styles.statement}`}>Software, built properly.</p>
            <Link href="/contact" className="btn btn-ink">
              Start a project
              <Arrow />
            </Link>
          </div>

          <nav className={styles.cols} aria-label="Footer">
            <div className={styles.reveal} style={{ "--i": 1 } as React.CSSProperties}>
              <h2>Services</h2>
              <ul>
                {services.map((s) => (
                  <li key={s.id}>
                    <Link href={`/services/${s.id}`}>{s.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className={styles.reveal} style={{ "--i": 2 } as React.CSSProperties}>
              <h2>Company</h2>
              <ul>
                <li>
                  <Link href="/about">About</Link>
                </li>
                <li>
                  <Link href="/#process">Process</Link>
                </li>
                <li>
                  <Link href="/services">Services</Link>
                </li>
                <li>
                  <Link href="/contact">Contact</Link>
                </li>
              </ul>
            </div>
            <div className={styles.reveal} style={{ "--i": 3 } as React.CSSProperties}>
              <h2>Legal</h2>
              <ul>
                <li>
                  <Link href="/privacy">Privacy</Link>
                </li>
              </ul>
            </div>
            <div className={styles.reveal} style={{ "--i": 4 } as React.CSSProperties}>
              <h2>Connect</h2>
              <ul>
                <li>
                  <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`}>Email</a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <p className={styles.legal}>
          © {year} {site.legalName}.{" "}
          {site.brn ? `Registered in ${site.location}, BRN ${site.brn}.` : `Based in ${site.location}.`}
        </p>
      </div>

      <p className={styles.wordmark} aria-hidden="true">
        {Array.from(WORDMARK).map((ch, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </p>
    </footer>
  );
}
