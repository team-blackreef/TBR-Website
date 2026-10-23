"use client";

import { useEffect, useState } from "react";
import { useMounted } from "../hooks";
import base from "../widgets.module.css";
import s from "./stage.module.css";

const files = ["patients-2026.db", "lab-results/", "invoices-q3.xlsx", "appointments.csv", "scans/"];

type Phase = "safe" | "hit" | "restoring" | "restored";

/** A ransomware drill: the files get locked, then come back from last night's backup. */
export function BackupWidget() {
  const [phase, setPhase] = useState<Phase>("safe");
  const [used, setUsed] = useState(false);
  const mounted = useMounted();

  useEffect(() => {
    if (phase !== "restoring") return;
    const id = window.setTimeout(() => setPhase("restored"), 1800);
    return () => window.clearTimeout(id);
  }, [phase]);

  const locked = phase === "hit" || phase === "restoring";

  const status = {
    safe: "All files healthy · last backup 02:00, tested Sunday",
    hit: "5 files encrypted. Ransom note found. Server isolated from the network.",
    restoring: "Restoring from the 02:00 backup…",
    restored: "Restored 5 files from the 02:00 backup. Nothing paid, nothing lost.",
  }[phase];

  return (
    <div className={`${base.widget} ${s.card}`} data-phase={phase}>
      <div className={s.toolbar}>
        <p className={base.kicker}>Clinic file server · \\FS01</p>
        <span className={s.badge} data-tone={locked ? "bad" : undefined}>
          {locked ? "Under attack" : "Protected"}
        </span>
      </div>

      <ul className={s.files}>
        {files.map((f, i) => (
          <li key={f} data-locked={locked || undefined} style={{ "--i": i } as React.CSSProperties}>
            <span className={s.fileIcon} data-kind={locked ? "lock" : f.endsWith("/") ? "dir" : "file"} aria-hidden="true" />
            <span className={s.fileName}>{locked ? `${f.replace("/", "")}.locked` : f}</span>
            <span className={s.fileState}>{locked ? "Encrypted" : "OK"}</span>
          </li>
        ))}
      </ul>

      <div className={s.bar} aria-hidden="true">
        <span data-run={phase === "restoring" || phase === "restored" || undefined} />
      </div>
      <p className={s.statusLine} role="status" aria-live="polite">
        {status}
      </p>

      <div className={s.actions}>
        {phase === "safe" && (
          <button
            type="button"
            className={base.primary}
            onClick={() => {
              setPhase("hit");
              setUsed(true);
            }}
          >
            Simulate a ransomware attack
          </button>
        )}
        {phase === "hit" && (
          <button type="button" className={base.primary} onClick={() => setPhase("restoring")}>
            Restore from backup
          </button>
        )}
        {phase === "restored" && (
          <button type="button" className={base.ghost} onClick={() => setPhase("safe")}>
            Run the drill again
          </button>
        )}
      </div>

      {mounted && (
        <span className={base.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
