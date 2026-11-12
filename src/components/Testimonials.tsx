import { testimonials } from "@/lib/site";
import { Rise } from "./Type";
import styles from "./Testimonials.module.css";

export function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <section className="section" aria-labelledby="testimonials-title">
      <div className="container">
        <header className={styles.head}>
          <Rise className="h2" id="testimonials-title">
            In their words.
          </Rise>
          <p className="body1" data-reveal>
            What clients say once the work is done.
          </p>
        </header>
        <ul className={styles.grid} data-reveal="stagger">
          {testimonials.map((t) => (
            <li key={t.name + t.context} className={styles.card}>
              <figure>
                <blockquote>
                  <p className="body1">{t.quote}</p>
                </blockquote>
                <figcaption className="body2">
                  <span className={styles.name}>{t.name}</span>
                  <span className={styles.role}>
                    {t.role}, {t.context}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
