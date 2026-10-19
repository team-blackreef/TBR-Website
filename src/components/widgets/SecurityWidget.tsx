"use client";

import { useEffect, useRef, useState } from "react";
import { rules, traffic, type Outcome, type RuleId } from "@/lib/widgetData";
import { useMounted, usePrefersReducedMotion, useSeen } from "./hooks";
import styles from "./widgets.module.css";

type Event = { key: number; text: string; label: string; outcome: Outcome };

const LOG_SIZE = 4;
const ALL_ON: Record<RuleId, boolean> = { remote: true, records: true, login: true, backup: true };

function toEvent(index: number, on: Record<RuleId, boolean>, key: number): Event {
  const t = traffic[index % traffic.length];
  if (!t.rule) return { key, text: t.text, label: t.safe, outcome: "allowed" };
  return on[t.rule] ? { key, text: t.text, label: t.safe, outcome: "blocked" } : { key, text: t.text, label: t.risk, outcome: "risk" };
}

const seedLog = (on: Record<RuleId, boolean>) => [0, 1, 2, 3].map((i) => toEvent(i, on, i)).reverse();

/** "Lab server": a firewall console. Switch protections off and watch what gets through. */
export function SecurityWidget() {
  const [on, setOn] = useState(ALL_ON);
  const [log, setLog] = useState<Event[]>(() => seedLog(ALL_ON));
  const [used, setUsed] = useState(false);
  const [message, setMessage] = useState("");
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  const [ref, seen] = useSeen<HTMLDivElement>(0.4);
  const next = useRef(LOG_SIZE);
  const onRef = useRef(on);
  useEffect(() => {
    onRef.current = on;
  }, [on]);

  const push = (e: Event) => setLog((l) => [e, ...l].slice(0, LOG_SIZE));

  // New traffic arrives every few seconds while the widget is on screen.
  useEffect(() => {
    if (!seen || reduced) return;
    const id = window.setInterval(() => {
      const i = next.current++;
      push(toEvent(i, onRef.current, i));
    }, 2600);
    return () => window.clearInterval(id);
  }, [seen, reduced]);

  const open = rules.filter((r) => !on[r.id]).length;

  const toggle = (id: RuleId) => {
    const nextOn = { ...on, [id]: !on[id] };
    setOn(nextOn);
    setUsed(true);
    // Show the effect straight away: the next event this rule would have caught.
    const event = toEvent(traffic.findIndex((t) => t.rule === id), nextOn, next.current++);
    push(event);
    const rule = rules.find((r) => r.id === id)!;
    setMessage(`${rule.label} turned ${nextOn[id] ? "on" : "off"}. ${event.text}: ${event.label}.`);
  };

  const reset = () => {
    setOn(ALL_ON);
    setLog(seedLog(ALL_ON));
    setMessage("All protections back on.");
  };

  return (
    <div ref={ref} className={`${styles.widget} ${styles.dash}`}>
      <div className={styles.dashHead}>
        <b>Lab server</b>
        <em className={styles.status} data-state={open ? "late" : "paid"}>
          {open ? `${open} ${open === 1 ? "gap" : "gaps"} open` : "Protected"}
        </em>
      </div>

      <ul className={styles.rules}>
        {rules.map((r) => (
          <li key={r.id}>
            <span id={`rule-${r.id}`}>{r.label}</span>
            <button
              type="button"
              role="switch"
              aria-checked={on[r.id]}
              aria-labelledby={`rule-${r.id}`}
              className={styles.switch}
              onClick={() => toggle(r.id)}
            >
              <span aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.logHead}>
        <span>Live traffic</span>
        <i aria-hidden="true" data-live={(seen && !reduced) || undefined} />
      </div>
      <ul className={styles.log}>
        {log.map((e) => (
          <li key={e.key}>
            <span>{e.text}</span>
            <em className={styles.status} data-state={e.outcome === "blocked" ? "paid" : e.outcome === "allowed" ? "due" : "late"}>
              {e.label}
            </em>
          </li>
        ))}
      </ul>

      {open > 0 && (
        <button type="button" className={styles.link} onClick={reset}>
          Turn everything back on
        </button>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {message}
      </p>
      {mounted && (
        <span className={styles.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
