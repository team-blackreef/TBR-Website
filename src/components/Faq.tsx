import { faqs as siteFaqs } from "@/lib/site";
import { Rise } from "./Type";
import styles from "./Faq.module.css";

export function Faq({ faqs = siteFaqs }: { faqs?: readonly { q: string; a: string }[] }) {
  return (
    <section className="section on-mist" data-tone="light" aria-labelledby="faq-title">
      <div className={`container ${styles.wrap}`}>
        <Rise className="headline" id="faq-title">
          Questions, answered.
        </Rise>
        <div className={styles.list} data-reveal="stagger">
          {faqs.map((f) => (
            <details key={f.q} className={styles.item}>
              <summary>
                <span>{f.q}</span>
                <span className={styles.icon} aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
