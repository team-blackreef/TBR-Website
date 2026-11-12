import { Plus } from "./Icons";
import styles from "./Faq.module.css";

type Item = { q: string; a: string };

/** Questions that open in place. Works without JavaScript. */
export function FaqList({ faqs }: { faqs: readonly Item[] }) {
  return (
    <div className={styles.list}>
      {faqs.map((f) => (
        <details key={f.q} className={styles.item}>
          <summary>
            <span>{f.q}</span>
            <Plus className={styles.icon} />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
