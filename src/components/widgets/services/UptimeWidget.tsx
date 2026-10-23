"use client";

import { useEffect, useState } from "react";
import { useMounted } from "../hooks";
import base from "../widgets.module.css";
import s from "./stage.module.css";

const systems = ["Website", "Booking API", "Database", "Nightly backups"];
// 30 days; day 11 had a short blip.
const days = Array.from({ length: 30 }, (_, i) => (i === 11 ? "minor" : "ok"));

type Phase = "ok" | "down" | "fixing" | "resolved";

/** A status page: cause an outage and watch the alert, the fix and the write-up. */
export function UptimeWidget() {
  const [phase, setPhase] = useState<Phase>("ok");
  const [incidents, setIncidents] = useState(["12 Oct · Database slow for 6 min · resolved"]);
  const [used, setUsed] = useState(false);
  const mounted = useMounted();

  useEffect(() => {
    if (phase === "down") {
      const id = window.setTimeout(() => setPhase("fixing"), 1600);
      return () => window.clearTimeout(id);
    }
    if (phase === "fixing") {
      const id = window.setTimeout(() => {
        setPhase("resolved");
        setIncidents((l) => ["Today · Booking API down 4 min · restarted, cause fixed", ...l].slice(0, 3));
      }, 2000);
      return () => window.clearTimeout(id);
    }
  }, [phase]);

  const apiState = { ok: "Operational", resolved: "Operational", down: "Down", fixing: "Recovering" }[phase];
  const alert = {
    ok: null,
    down: "Alert sent to the on-call engineer · 0:42",
    fixing: "Engineer on it · service restarting",
    resolved: "Resolved in 4 min · write-up sent to you",
  }[phase];

  return (
    <div className={`${base.widget} ${s.card}`}>
      <div className={s.toolbar}>
        <p className={base.kicker}>Status · last 30 days</p>
        <b className={s.uptime}>99.98% uptime</b>
      </div>

      <div className={s.days} aria-hidden="true">
        {days.map((d, i) => (
          <span key={i} data-state={i === 29 && (phase === "down" || phase === "fixing") ? "down" : d} />
        ))}
      </div>

      <ul className={s.systems}>
        {systems.map((name) => {
          const state = name === "Booking API" ? apiState : "Operational";
          return (
            <li key={name} data-state={state}>
              <span className={s.dot} aria-hidden="true" />
              {name}
              <span>{state}</span>
            </li>
          );
        })}
      </ul>

      {alert && (
        <p className={s.alert} role="status" aria-live="polite">
          {alert}
        </p>
      )}

      <div className={s.incidents}>
        <p className={base.kicker}>Incident history</p>
        <ul>
          {incidents.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>

      <div className={s.actions}>
        <button
          type="button"
          className={base.primary}
          disabled={phase === "down" || phase === "fixing"}
          onClick={() => {
            setPhase("down");
            setUsed(true);
          }}
        >
          {phase === "down" || phase === "fixing" ? "Handling it…" : "Simulate an outage"}
        </button>
      </div>

      {mounted && (
        <span className={base.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
