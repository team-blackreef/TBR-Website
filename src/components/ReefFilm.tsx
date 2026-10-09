"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ReefFilm.module.css";

/** The launch film. Plays muted and only while on screen; the button turns sound on. */
export function ReefFilm({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !reduced) video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (video.paused) video.play().catch(() => undefined);
  };

  return (
    <div className={`${styles.film} ${className ?? ""}`}>
      <video
        ref={ref}
        className={styles.video}
        src="/media/reef-film.mp4"
        poster="/media/reef-film-poster.jpg"
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Black Reef launch film: a reef isn't one thing, it's thousands of small things."
      />
      <button type="button" className={styles.sound} onClick={toggleSound} aria-pressed={!muted}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none" />
          {muted ? (
            <path d="M16 9.5l5 5M21 9.5l-5 5" />
          ) : (
            <path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" />
          )}
        </svg>
        <span className="sr-only">{muted ? "Turn sound on" : "Turn sound off"}</span>
      </button>
    </div>
  );
}
