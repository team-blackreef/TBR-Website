"use client";

import { useEffect, useMemo, useState } from "react";
import { formatRs, invoices as seed, stateLabel, type Invoice, type InvoiceState } from "@/lib/widgetData";
import { useMounted, usePrefersReducedMotion, useSeen } from "./hooks";
import styles from "./widgets.module.css";

type Filter = "all" | InvoiceState;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "due", label: "Due" },
  { id: "late", label: "Overdue" },
];

/** Counts a number up from zero once `go` turns true. Shows the final value otherwise. */
function useCountUp(target: number, go: boolean, enabled: boolean) {
  const [value, setValue] = useState(target);
  const [from, setFrom] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (!go) return;
    let raf = 0;
    const startAt = performance.now();
    const dur = 900;
    const begin = from ?? 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - startAt) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(begin + (target - begin) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setFrom(target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // `from` is intentionally not a dependency: it only seeds each run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, go, enabled]);

  return enabled && go ? value : target;
}

/** "Invoices": a light dashboard with filters, a bar chart with tooltips and Mark paid. */
export function InvoiceWidget() {
  const [rows, setRows] = useState<Invoice[]>(seed);
  const [filter, setFilter] = useState<Filter>("all");
  const [tip, setTip] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [used, setUsed] = useState(false);
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  const [ref, seen] = useSeen<HTMLDivElement>(0.4);

  const paid = rows.filter((r) => r.state === "paid").reduce((n, r) => n + r.amount, 0);
  const owed = rows.filter((r) => r.state !== "paid").reduce((n, r) => n + r.amount, 0);
  const max = Math.max(...rows.map((r) => r.amount));
  const shownPaid = useCountUp(paid, seen, !reduced);
  const shownOwed = useCountUp(owed, seen, !reduced);
  const visible = useMemo(() => rows.filter((r) => filter === "all" || r.state === filter), [rows, filter]);
  const changed = rows.some((r, i) => r.state !== seed[i].state);

  const markPaid = (id: string) => {
    const row = rows.find((r) => r.id === id);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, state: "paid" } : r)));
    setUsed(true);
    if (row) setMessage(`${row.client} marked as paid.`);
  };

  const reset = () => {
    setRows(seed);
    setFilter("all");
    setMessage("Invoices reset.");
  };

  return (
    <div ref={ref} className={`${styles.widget} ${styles.dash}`}>
      <div className={styles.dashHead}>
        <b>Invoices</b>
        <span>This month</span>
      </div>

      <div className={styles.totals}>
        <div>
          <span>Paid</span>
          <b>{formatRs(shownPaid)}</b>
        </div>
        <div>
          <span>Outstanding</span>
          <b>{formatRs(shownOwed)}</b>
        </div>
      </div>

      <div className={styles.chart} role="group" aria-label="Invoice amounts">
        {rows.map((r) => {
          const dim = filter !== "all" && r.state !== filter;
          const label = `${r.client}, ${formatRs(r.amount)}, ${stateLabel[r.state]}`;
          return (
            <button
              key={r.id}
              type="button"
              className={styles.bar}
              data-state={r.state}
              data-dim={dim || undefined}
              style={{ "--h": `${Math.max(18, Math.sqrt(r.amount / max) * 100)}%` } as React.CSSProperties}
              aria-label={label}
              onMouseEnter={() => setTip(r.id)}
              onMouseLeave={() => setTip(null)}
              onFocus={() => setTip(r.id)}
              onBlur={() => setTip(null)}
            >
              {tip === r.id && (
                <span className={styles.tooltip} role="tooltip">
                  <b>{formatRs(r.amount)}</b>
                  {r.client} · {stateLabel[r.state]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className={styles.filters} role="group" aria-label="Filter invoices">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className={styles.chip} aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setUsed(true); }}>
            {f.label}
          </button>
        ))}
      </div>

      <ul className={styles.rows}>
        {visible.map((r) => (
          <li key={r.id}>
            <span className={styles.client}>
              <b>{r.client}</b>
              <small>
                {r.id} · {formatRs(r.amount)}
              </small>
            </span>
            <em className={styles.status} data-state={r.state}>
              {stateLabel[r.state]}
            </em>
            {r.state !== "paid" ? (
              <button type="button" className={styles.ghost} onClick={() => markPaid(r.id)}>
                Mark paid<span className="sr-only"> for {r.client}</span>
              </button>
            ) : (
              <span className={styles.ghostSpace} aria-hidden="true" />
            )}
          </li>
        ))}
        {visible.length === 0 && <li className={styles.empty}>No invoices here.</li>}
      </ul>

      {changed && (
        <button type="button" className={styles.link} onClick={reset}>
          Reset demo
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
