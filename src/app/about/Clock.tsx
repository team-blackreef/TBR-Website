"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Indian/Mauritius", hour: "2-digit", minute: "2-digit", hour12: false });

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 10_000);
  return () => window.clearInterval(id);
}

/** The time in Mauritius, ticking over each minute. The server renders a blank so the page stays static. */
export function Clock({ className }: { className?: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => format.format(new Date()),
    () => "--:--"
  );
  return (
    <time className={className} suppressHydrationWarning>
      {time}
    </time>
  );
}
