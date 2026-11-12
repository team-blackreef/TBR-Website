"use client";

import { useId, useRef, useState } from "react";
import { faqs, faqTopics } from "@/lib/site";
import { FaqList } from "./Faq";
import styles from "./FaqTabs.module.css";

type Topic = (typeof faqTopics)[number];

/** The home page questions, one tab per topic. */
export function FaqTabs() {
  const [topic, setTopic] = useState<Topic>(faqTopics[0]);
  const id = useId();
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKey = (e: React.KeyboardEvent) => {
    const i = faqTopics.indexOf(topic);
    let next: Topic | null = null;
    if (e.key === "ArrowRight") next = faqTopics[(i + 1) % faqTopics.length];
    if (e.key === "ArrowLeft") next = faqTopics[(i + faqTopics.length - 1) % faqTopics.length];
    if (next) {
      e.preventDefault();
      setTopic(next);
      tabs.current[next]?.focus();
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs} role="tablist" aria-label="Topics" onKeyDown={onKey}>
        {faqTopics.map((t) => (
          <button
            key={t}
            ref={(el) => {
              tabs.current[t] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-${t}-tab`}
            aria-selected={t === topic}
            aria-controls={`${id}-panel`}
            tabIndex={t === topic ? 0 : -1}
            onClick={() => setTopic(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${topic}-tab`} className={styles.panel}>
        <FaqList key={topic} faqs={faqs.filter((f) => f.topic === topic)} />
      </div>
    </div>
  );
}
