"use client";

// Full-screen popup with the journey map — opens when the sender taps a letter in transit.
import { useEffect, useId, useRef, type ReactNode } from "react";
import { formatKm, distanceKm } from "@/lib/delivery";
import { JourneyMap, journeyProgress, useNow, type Journey } from "./JourneyMap";
import s from "./journey.module.css";

export function JourneyPopup({
  title,
  journey,
  arrival,
  now: externalNow,
  onClose,
}: {
  title: string;
  journey: Journey;
  /** e.g. "Arrives around Fri, Oct 10" */
  arrival: ReactNode;
  now?: number;
  onClose: () => void;
}) {
  const now = useNow(externalNow);
  const headingId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const p = journeyProgress(journey, now);
  const km = distanceKm(journey.from, journey.to);
  const left = km * (1 - p);

  return (
    <>
      <div className={s.scrim} onClick={onClose} aria-hidden="true" />
      <div className={s.popup}>
        <div className={s.panel} role="dialog" aria-modal="true" aria-labelledby={headingId}>
          <div className={s.panelHead}>
            <div>
              <p className={`type-label-section ${s.kicker}`}>{p >= 1 ? "Delivered" : "In transit"}</p>
              <h2 id={headingId} className="type-heading-lg">
                {title}
              </h2>
            </div>
            <button ref={closeRef} type="button" className={s.close} onClick={onClose} aria-label="Close map">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <JourneyMap journey={journey} now={now} height={380} />

          <div className={s.bar} aria-hidden="true">
            <div className={s.barFill} style={{ width: `${Math.round(p * 100)}%` }} />
          </div>

          <div className={s.facts}>
            <p className="type-label-meta">
              {journey.from.city} → {journey.to.city}
            </p>
            <p className="type-body-md" style={{ color: "var(--text-default)" }}>
              {p >= 1 ? (
                <>Arrived after {formatKm(km)}.</>
              ) : (
                <>
                  {formatKm(left)} to go · {Math.round(p * 100)}% of the way
                </>
              )}
            </p>
            <p className="type-body-sm">{arrival}</p>
          </div>
        </div>
      </div>
    </>
  );
}
