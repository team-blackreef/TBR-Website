"use client";

import { useState } from "react";
import { useMounted, useSeen } from "../hooks";
import base from "../widgets.module.css";
import s from "./stage.module.css";

const devices = [
  { id: "desktop", label: "Desktop" },
  { id: "tablet", label: "Tablet" },
  { id: "phone", label: "Phone" },
] as const;

const scores = [
  { label: "Speed", value: 98 },
  { label: "Accessibility", value: 100 },
  { label: "SEO", value: 100 },
];

/** One site, three screens: pick a device and watch the same page reflow. */
export function DeviceWidget() {
  const [device, setDevice] = useState<(typeof devices)[number]["id"]>("desktop");
  const [used, setUsed] = useState(false);
  const mounted = useMounted();
  const [ref, seen] = useSeen<HTMLDivElement>(0.5);

  return (
    <div ref={ref} className={`${base.widget} ${s.card}`}>
      <div className={s.toolbar} role="group" aria-label="Preview on">
        {devices.map((d) => (
          <button
            key={d.id}
            type="button"
            className={base.chip}
            aria-pressed={device === d.id}
            onClick={() => {
              setDevice(d.id);
              setUsed(true);
            }}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className={s.viewport}>
        <div className={s.screen} data-device={device}>
          <div className={s.page}>
            <div className={s.pageNav}>
              <b>Lagoon Dive Co.</b>
              <span className={s.burger} aria-hidden="true" />
              <ul aria-hidden="true">
                <li>Dives</li>
                <li>Courses</li>
                <li>Book</li>
              </ul>
            </div>
            <div className={s.pageHero}>
              <div>
                <p className={s.pageTitle}>Dive the reef at Blue Bay.</p>
                <p className={s.pageText}>Small groups, certified guides, boats every morning.</p>
                <span className={s.pageCta}>Book a dive</span>
              </div>
              <span className={s.pageImg} aria-hidden="true" />
            </div>
            <div className={s.pageCards} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
      </div>

      <ul className={s.scores} aria-label="Lighthouse scores">
        {scores.map((sc) => (
          <li key={sc.label}>
            <svg viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="15.5" />
              <circle cx="18" cy="18" r="15.5" style={{ strokeDashoffset: seen ? 97.4 * (1 - sc.value / 100) : 97.4 }} />
            </svg>
            <b>{sc.value}</b>
            <span>{sc.label}</span>
          </li>
        ))}
      </ul>

      <p className="sr-only" role="status" aria-live="polite">
        {`Showing the ${device} layout.`}
      </p>
      {mounted && (
        <span className={base.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
