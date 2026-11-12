"use client";

import { useId, useState, ViewTransition } from "react";
import { useMounted } from "../hooks";
import { asFade, asMorph, morph, vtName } from "../morph";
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
  const uid = useId();

  const send = (kind: (typeof kinds)[number]) => {
    setUsed(true);
    morph(() => {
      setOpen(null);
      setNotes((n) => [{ key: Date.now(), kind }, ...n].slice(0, 3));
    });
  };

  // A tapped notification morphs into the screen it opens, and back again.
  const noteName = (key: number) => vtName(uid, "note", key);

  const opened = notes.find((n) => n.key === open);

  return (
    <div className={s.notifyWrap}>
      <div className={`${base.widget} ${base.phone} ${s.lock}`}>
        <span className={base.island} aria-hidden="true" />
        <div className={s.lockScreen}>
          {opened ? (
            <ViewTransition name={noteName(opened.key)} share={asMorph} default="none">
              <div className={s.opened}>
                <p className={base.kicker}>{opened.kind.app}</p>
                <p className={s.openedTitle}>{opened.kind.opens}</p>
                <p className={s.openedText}>{opened.kind.text}</p>
                <button type="button" className={base.ghost} onClick={() => morph(() => setOpen(null))}>
                  Back to lock screen
                </button>
              </div>
            </ViewTransition>
          ) : (
            <>
              <ViewTransition enter={asFade} exit={asFade} default="none">
                <div className={s.time} aria-hidden="true">
                  <p className={s.date}>Tuesday 9 January</p>
                  <p className={s.clock}>9:41</p>
                </div>
              </ViewTransition>
              <ul className={s.notes} aria-label="Notifications">
                {notes.map((n) => (
                  <li key={n.key}>
                    <ViewTransition name={noteName(n.key)} share={asMorph} update={asMorph} exit={asFade} default="none">
                      <button type="button" onClick={() => morph(() => setOpen(n.key))}>
                        <span className={s.appIcon} aria-hidden="true">
                          {n.kind.app[0]}
                        </span>
                        <span>
                          <b>{n.kind.app}</b>
                          <small>now</small>
                          <span>{n.kind.text}</span>
                        </span>
                      </button>
                    </ViewTransition>
                  </li>
                ))}
              </ul>
              <ViewTransition enter={asFade} exit={asFade} default="none">
                <div className={s.lockKeys} aria-hidden="true">
                  <span>
                    <svg viewBox="0 0 24 24">
                      <path d="M8 3h8v3l-2 4v10a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V10L8 6z" />
                      <path d="M12 13v2" />
                    </svg>
                  </span>
                  <span>
                    <svg viewBox="0 0 24 24">
                      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                      <circle cx="12" cy="13" r="3.5" />
                    </svg>
                  </span>
                </div>
              </ViewTransition>
            </>
          )}
          <span className={s.homeBar} aria-hidden="true" />
        </div>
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
