"use client";

import { useEffect, useRef, useState } from "react";
import { orderSteps } from "@/lib/widgetData";
import { useMounted, usePrefersReducedMotion, useSeen } from "./hooks";
import styles from "./widgets.module.css";

/** "Order 1042": a light phone. Tap the card or press Next step to move the order along. */
export function AppWidget() {
  const [step, setStep] = useState(1);
  const [used, setUsed] = useState(false);
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  const [ref, seen] = useSeen<HTMLDivElement>(0.6);
  const userActed = useRef(false);
  const last = orderSteps.length - 1;
  const current = orderSteps[step];

  // Advance once, on its own, the first time the phone scrolls into view.
  useEffect(() => {
    if (!seen || reduced || userActed.current) return;
    const id = window.setTimeout(() => {
      if (!userActed.current) setStep((s) => Math.min(s + 1, 2));
    }, 1400);
    return () => window.clearTimeout(id);
  }, [seen, reduced]);

  const advance = () => {
    userActed.current = true;
    setUsed(true);
    setStep((s) => (s >= last ? 0 : s + 1));
  };

  return (
    <div ref={ref} className={`${styles.widget} ${styles.phone}`}>
      <span className={styles.island} aria-hidden="true" />
      <div className={styles.phoneBody}>
        <p className={styles.kicker}>Order 1042 · Corail Kitchen</p>

        <div className={styles.statusCard} onClick={advance}>
          <p className={styles.statusTitle}>{current.label}</p>
          <p className={styles.statusDetail}>{current.detail}</p>
          <div className={styles.eta}>
            <span>Estimated arrival</span>
            <b>{current.eta}</b>
          </div>
          <div className={styles.progress} aria-hidden="true">
            <span style={{ transform: `scaleX(${(step + 1) / orderSteps.length})` }} />
          </div>
        </div>

        <ol className={styles.timeline}>
          {orderSteps.map((s, i) => (
            <li key={s.label} data-state={i < step ? "done" : i === step ? "now" : "next"} aria-current={i === step ? "step" : undefined}>
              <span className={styles.tick} aria-hidden="true">
                {i < step ? (
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                ) : null}
              </span>
              {s.label}
            </li>
          ))}
        </ol>

        <button type="button" className={styles.primary} onClick={advance}>
          {step >= last ? "Start over" : "Next step"}
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {`Order 1042: ${current.label}. ${current.eta === "Arrived" ? "Delivered." : `Arriving in ${current.eta}.`}`}
      </p>
      {mounted && (
        <span className={styles.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
