"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { markRead } from "@/app/actions";
import { Envelope } from "@/components/illustrations";
import styles from "../../../mailbox/mailbox.module.css";

// Drag the knob to "tear open". 4.4a tear animation is a placeholder for Rive later.
export function SwipeToOpen({ id, children }: { id: string; children: ReactNode }) {
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [torn, setTorn] = useState(false);

  const max = () => (track.current ? track.current.clientWidth - 52 - 14 : 270);

  const open = async () => {
    if (torn) return;
    setTorn(true);
    await Promise.all([markRead(id), new Promise((r) => setTimeout(r, 650))]);
    router.push(`/letters/${id}`);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!dragging || !track.current) return;
    const rect = track.current.getBoundingClientRect();
    setX(Math.max(0, Math.min(max(), e.clientX - rect.left - 33)));
  };

  const onUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (x > max() * 0.85) {
      setX(max());
      open();
    } else setX(0);
  };

  return (
    <>
      <div className={styles.envelopeStage}>
        <div className={torn ? styles.tearing : undefined} style={{ width: 280 }}>
          <Envelope open={torn} />
        </div>
      </div>
      {children}
      <div ref={track} className={styles.track} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <button
          type="button"
          className={styles.knob}
          style={{ transform: `translateX(${x}px)`, transition: dragging ? "none" : "transform 200ms ease" }}
          onPointerDown={(e) => {
            track.current?.setPointerCapture(e.pointerId);
            setDragging(true);
          }}
          onClick={(e) => {
            // keyboard / assistive tech: Enter or Space opens directly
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
    </>
  );
}
