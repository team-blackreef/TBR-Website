"use client";

import { useEffect, useRef, useState } from "react";
import { address, formatRs, hours, menu, timeSlots } from "@/lib/widgetData";
import { useMounted } from "./hooks";
import styles from "./widgets.module.css";

const TABS = ["menu", "visit", "book"] as const;
type Tab = (typeof TABS)[number];
const LABEL: Record<Tab, string> = { menu: "Menu", visit: "Visit", book: "Book" };

/** "Corail Kitchen": a light browser with real tabs and a booking form. */
export function WebsiteWidget() {
  const [tab, setTab] = useState<Tab>("menu");
  const [party, setParty] = useState(2);
  const [time, setTime] = useState<string>("19:30");
  const [booked, setBooked] = useState(false);
  const [used, setUsed] = useState(false);
  const mounted = useMounted();
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ menu: null, visit: null, book: null });
  const resetTimer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const choose = (t: Tab, focus = false) => {
    setTab(t);
    setUsed(true);
    if (focus) tabRefs.current[t]?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    let next: Tab | null = null;
    if (e.key === "ArrowRight") next = TABS[(i + 1) % TABS.length];
    if (e.key === "ArrowLeft") next = TABS[(i + TABS.length - 1) % TABS.length];
    if (e.key === "Home") next = TABS[0];
    if (e.key === "End") next = TABS[TABS.length - 1];
    if (next) {
      e.preventDefault();
      choose(next, true);
    }
  };

  const book = () => {
    setUsed(true);
    setBooked(true);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setBooked(false), 4500);
  };

  return (
    <div className={`${styles.widget} ${styles.browser}`}>
      <div className={styles.browserBar}>
        <span className={styles.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={styles.url}>yourcompany.mu</span>
      </div>

      <div className={styles.site}>
        <div className={styles.siteHead}>
          <b>Corail Kitchen</b>
          <div role="tablist" aria-label="Corail Kitchen sections" className={styles.tabs} onKeyDown={onKey}>
            {TABS.map((t) => (
              <button
                key={t}
                ref={(el) => {
                  tabRefs.current[t] = el;
                }}
                type="button"
                role="tab"
                id={`ck-tab-${t}`}
                aria-selected={tab === t}
                aria-controls={`ck-panel-${t}`}
                tabIndex={tab === t ? 0 : -1}
                className={styles.tab}
                onClick={() => choose(t)}
              >
                {LABEL[t]}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.pageArea}>
          {TABS.map((t) => (
            <div
              key={t}
              role="tabpanel"
              id={`ck-panel-${t}`}
              aria-labelledby={`ck-tab-${t}`}
              hidden={tab !== t}
              className={styles.panel}
              tabIndex={0}
            >
              {t === "menu" && (
                <>
                  <p className={styles.kicker}>Tonight on the lagoon</p>
                  <ul className={styles.menu}>
                    {menu.map((m) => (
                      <li key={m.name}>
                        <span>
                          <b>{m.name}</b>
                          <small>{m.note}</small>
                        </span>
                        <span className={styles.price}>{formatRs(m.price)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {t === "visit" && (
                <>
                  <p className={styles.kicker}>Opening hours</p>
                  <dl className={styles.hours}>
                    {hours.map((h) => (
                      <div key={h.days}>
                        <dt>{h.days}</dt>
                        <dd>{h.time}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className={styles.kicker}>Find us</p>
                  <p className={styles.address}>{address}</p>
                </>
              )}

              {t === "book" && (
                <>
                  {booked ? (
                    <div className={styles.done}>
                      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M7.5 12.5l3 3 6-6.5" />
                      </svg>
                      <p>
                        <b>Table booked</b>
                        <small>
                          {party} {party === 1 ? "guest" : "guests"} at {time}, Saturday
                        </small>
                      </p>
                      <button type="button" className={styles.ghost} onClick={() => setBooked(false)}>
                        Done
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className={styles.kicker}>Party size</p>
                      <div className={styles.stepper}>
                        <button type="button" aria-label="Fewer guests" disabled={party <= 1} onClick={() => { setParty((p) => Math.max(1, p - 1)); setUsed(true); }}>
                          −
                        </button>
                        <output aria-live="polite">
                          {party} {party === 1 ? "guest" : "guests"}
                        </output>
                        <button type="button" aria-label="More guests" disabled={party >= 8} onClick={() => { setParty((p) => Math.min(8, p + 1)); setUsed(true); }}>
                          +
                        </button>
                      </div>
                      <p className={styles.kicker}>Saturday</p>
                      <div className={styles.slots} role="group" aria-label="Time">
                        {timeSlots.map((s) => (
                          <button key={s} type="button" aria-pressed={time === s} className={styles.slot} onClick={() => { setTime(s); setUsed(true); }}>
                            {s}
                          </button>
                        ))}
                      </div>
                      <button type="button" className={styles.primary} onClick={book}>
                        Book a table
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {booked ? `Table booked for ${party} at ${time}.` : ""}
      </p>
      {mounted && (
        <span className={styles.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
