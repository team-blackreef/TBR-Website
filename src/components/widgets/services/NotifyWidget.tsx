"use client";

import { useState } from "react";
import { useMounted } from "../hooks";
import base from "../widgets.module.css";
import s from "./stage.module.css";

const kinds = [
  { id: "order", label: "Order ready", app: "Corail Kitchen", text: "Your order 1042 is ready to collect.", opens: "Order 1042" },
  { id: "booking", label: "Reminder", app: "Lagoon Dive Co.", text: "Your dive leaves Blue Bay at 08:30 tomorrow.", opens: "Booking details" },
  { id: "reward", label: "Reward", app: "Café Ravine", text: "You have earned a free coffee. Show this at the till.", opens: "Loyalty card" },
] as const;

type Note = { key: number; kind: (typeof kinds)[number] };

/** A lock screen: send notifications, then tap one to see where it lands. */
export function NotifyWidget() {
  const [notes, setNotes] = useState<Note[]>([{ key: 0, kind: kinds[0] }]);
  const [open, setOpen] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const mounted = useMounted();

  const send = (kind: (typeof kinds)[number]) => {
    setUsed(true);
    setOpen(null);
    setNotes((n) => [{ key: Date.now(), kind }, ...n].slice(0, 3));
  };

  const opened = notes.find((n) => n.key === open);

  return (
    <div className={s.notifyWrap}>
      <div className={`${base.widget} ${base.phone} ${s.lock}`}>
        <span className={base.island} aria-hidden="true" />
        {opened ? (
          <div className={s.opened}>
            <p className={base.kicker}>{opened.kind.app}</p>
            <p className={s.openedTitle}>{opened.kind.opens}</p>
            <p className={s.openedText}>{opened.kind.text}</p>
            <button type="button" className={base.ghost} onClick={() => setOpen(null)}>
              Back to lock screen
            </button>
          </div>
        ) : (
          <>
            <p className={s.clock} aria-hidden="true">
              9:41
            </p>
            <ul className={s.notes} aria-label="Notifications">
              {notes.map((n) => (
                <li key={n.key}>
                  <button type="button" onClick={() => setOpen(n.key)}>
                    <span className={s.appIcon} aria-hidden="true">
                      {n.kind.app[0]}
                    </span>
                    <span>
                      <b>{n.kind.app}</b>
                      <small>now</small>
                      <span>{n.kind.text}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {mounted && (
          <span className={base.hint} data-used={used || undefined} aria-hidden="true">
            Try it
          </span>
        )}
      </div>

      <div className={s.sendRow} role="group" aria-label="Send a notification">
        {kinds.map((k) => (
          <button key={k.id} type="button" className={s.sendBtn} onClick={() => send(k)}>
            Send “{k.label}”
          </button>
        ))}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {opened ? `Opened ${opened.kind.opens}.` : notes[0] ? `New notification from ${notes[0].kind.app}.` : ""}
      </p>
    </div>
  );
}
