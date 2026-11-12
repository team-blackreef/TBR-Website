"use client";

import { useEffect, useId, useState, ViewTransition } from "react";
import { useMounted } from "../hooks";
import { asFade, asMorph, asReflow, morph, vtName } from "../morph";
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
  const uid = useId();

  // Each step morphs into the next: the alert, the incident list and the button.
  useEffect(() => {
    if (phase === "down") {
      const id = window.setTimeout(() => morph(() => setPhase("fixing")), 1600);
      return () => window.clearTimeout(id);
    }
    if (phase === "fixing") {
      const id = window.setTimeout(
        () =>
          morph(() => {
            setPhase("resolved");
            setIncidents((l) => ["Today · Booking API down 4 min · restarted, cause fixed", ...l].slice(0, 3));
          }),
        2000,
      );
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

      <div role="status" aria-live="polite">
        {alert && (
          <ViewTransition key={phase} name={vtName(uid, "alert")} share={asMorph} enter={asFade} exit={asFade} default="none">
            <p className={s.alert}>{alert}</p>
          </ViewTransition>
        )}
      </div>

      {/* The history slides down as a whole to make room for the alert. */}
      <ViewTransition update={asReflow} default="none">
        <div className={s.incidents}>
          <p className={base.kicker}>Incident history</p>
          <ul>
            {incidents.map((i) => (
              <ViewTransition key={i} enter={asFade} update={asMorph} default="none">
                <li>{i}</li>
              </ViewTransition>
            ))}
          </ul>
        </div>
      </ViewTransition>

      <div className={s.actions}>
        <ViewTransition update={asMorph} default="none">
          <button
            type="button"
            className={base.primary}
            disabled={phase === "down" || phase === "fixing"}
            onClick={() => {
              setUsed(true);
              morph(() => setPhase("down"));
            }}
          >
            {phase === "down" || phase === "fixing" ? "Handling it…" : "Simulate an outage"}
          </button>
        </ViewTransition>
      </div>

      {mounted && (
        <span className={base.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
