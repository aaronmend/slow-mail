"use client";

import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { TopBar } from "@/components/ui";
import { Envelope } from "@/components/illustrations";
import { Screen, layout } from "@/components/Screen";
import { distanceKm, partner } from "@/lib/mock";
import styles from "../../../mailbox/mailbox.module.css";

// 4.4 Swipe to open — drag the knob to "tear open" (4.4a tear animation is a placeholder for Rive later)
export default function OpenLetter() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [torn, setTorn] = useState(false);

  const max = () => (track.current ? track.current.clientWidth - 52 - 14 : 270);

  const open = () => {
    setTorn(true);
    setTimeout(() => router.push(`/letters/${id}`), 650);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!dragging || !track.current) return;
    const rect = track.current.getBoundingClientRect();
    setX(Math.max(0, Math.min(max(), e.clientX - rect.left - 33)));
  };

  const onUp = () => {
    setDragging(false);
    if (x > max() * 0.85) {
      setX(max());
      open();
    } else setX(0);
  };

  return (
    <Screen>
      <TopBar title="New letter" back="/mailbox/new" />
      <div className={styles.envelopeStage}>
        <div className={torn ? styles.tearing : undefined} style={{ width: 280 }}>
          <Envelope open={torn} />
        </div>
      </div>
      <h1 className="type-display-md">A letter from {partner.city}</h1>
      <p className={`type-body-md ${layout.muted}`}>
        From {partner.name} · sent Sep 30 · travelled {distanceKm.toLocaleString("en-CA")} km over 8 days
      </p>
      <div
        ref={track}
        className={styles.track}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <button
          type="button"
          className={styles.knob}
          style={{ transform: `translateX(${x}px)`, transition: dragging ? "none" : "transform 200ms ease" }}
          onPointerDown={(e) => {
            (e.currentTarget.parentElement as HTMLElement).setPointerCapture(e.pointerId);
            setDragging(true);
          }}
          onClick={(e) => {
            // keyboard / assistive tech fallback: Enter or Space opens directly
            if (e.detail === 0) open();
          }}
          aria-label="Tear open the letter"
        >
          →
        </button>
        <span className={`type-label-link ${styles.trackLabel}`} aria-hidden="true">
          tear open
        </span>
      </div>
    </Screen>
  );
}
