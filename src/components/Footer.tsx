import Link from "next/link";
import { cacheLife } from "next/cache";
import { BrandMark } from "./BrandMark";
import { services, site } from "@/lib/site";
import styles from "./Footer.module.css";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();

  return (
    <footer className={`${styles.footer} on-dark`}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.brand}>
            <BrandMark className={styles.badge} />
            <p>
              A software studio in {site.location}.
              <br />
              Websites, apps and custom software.
            </p>
          </div>

          <nav className={styles.cols} aria-label="Footer">
            <div>
              <h2>Services</h2>
              <ul>
                {services.map((s) => (
                  <li key={s.id}>
                    <Link href={`/services#${s.id}`}>{s.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2>Company</h2>
              <ul>
                <li>
                  <Link href="/about">About</Link>
                </li>
                <li>
                  <Link href="/#process">Process</Link>
                </li>
                <li>
                  <Link href="/contact">Contact</Link>
                </li>
                <li>
                  <Link href="/privacy">Privacy</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>Get in touch</h2>
              <ul>
                <li>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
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
              </ul>
            </div>
          </nav>
        </div>

        <div className={styles.legal}>
          <p>
            © {year} {site.legalName}.{" "}
            {site.brn ? `Registered in ${site.location}, BRN ${site.brn}.` : `Based in ${site.location}.`}
          </p>
          <Link href="/privacy">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
