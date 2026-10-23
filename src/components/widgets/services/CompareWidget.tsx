"use client";

import { useState } from "react";
import { useMounted } from "../hooks";
import base from "../widgets.module.css";
import s from "./stage.module.css";

function BookingCard({ wire }: { wire?: boolean }) {
  return (
    <div className={s.design} data-wire={wire || undefined} aria-hidden={wire || undefined}>
      <span className={s.dImg}>{wire ? "Photo" : ""}</span>
      <p className={s.dKicker}>{wire ? "Label" : "Half-day trip"}</p>
      <p className={s.dTitle}>{wire ? "Title goes here" : "Île aux Cerfs by catamaran"}</p>
      <p className={s.dText}>{wire ? "Short description, two lines max" : "Snorkelling, a beach lunch and the waterfall at GRSE."}</p>
      <div className={s.dRow}>
        <span className={s.dPrice}>{wire ? "Price" : "Rs 2,900"}</span>
        <span className={s.dBtn}>{wire ? "Button" : "Book now"}</span>
      </div>
    </div>
  );
}

/** Drag between the wireframe and the finished screen. */
export function CompareWidget() {
  const [pos, setPos] = useState(50);
  const [used, setUsed] = useState(false);
  const mounted = useMounted();

  return (
    <div className={`${base.widget} ${s.card} ${s.compare}`}>
      <div className={s.compareStage} style={{ "--pos": `${pos}%` } as React.CSSProperties}>
        <BookingCard wire />
        <div className={s.finalLayer}>
          <BookingCard />
        </div>
        <span className={s.divider} aria-hidden="true" />
        <span className={s.tagL} aria-hidden="true">Wireframe</span>
        <span className={s.tagR} aria-hidden="true">Final design</span>
      </div>
      <label className={s.rangeRow}>
        <span className="sr-only">Wireframe to final design</span>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => {
            setPos(Number(e.target.value));
            setUsed(true);
          }}
        />
      </label>
      {mounted && (
        <span className={base.hint} data-used={used || undefined} aria-hidden="true">
          Drag it
        </span>
      )}
    </div>
  );
}
