"use client";

import { useRef, useState, type ReactNode } from "react";
import { useAppEnv } from "@/components/AppEnv";
import { Envelope } from "@/components/illustrations";
import { Screen, layout } from "@/components/Screen";
import { TopBar } from "@/components/ui";
import styles from "./mailbox.module.css";

// 4.4 Swipe to open — drag the knob to "tear open". 4.4a tear animation is a placeholder for Rive later.
export function OpenView({ id, title, subtitle }: { id: string; title: ReactNode; subtitle: ReactNode }) {
  const { api, navigate } = useAppEnv();
  const track = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [torn, setTorn] = useState(false);

  const max = () => (track.current ? track.current.clientWidth - 52 - 14 : 270);

  const open = async () => {
    if (torn) return;
    setTorn(true);
    await Promise.all([api.markRead(id), new Promise((r) => setTimeout(r, 650))]);
    navigate(`/letters/${id}`, { replace: true });
  };

  const onMove = (e: React.PointerEvent) => {
    if (!dragging || !track.current) return;
    const rect = track.current.getBoundingClientRect();
    // the demo scales phones down, so convert screen pixels back to layout pixels
    const scale = rect.width / track.current.offsetWidth || 1;
    setX(Math.max(0, Math.min(max(), (e.clientX - rect.left) / scale - 33)));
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
    <Screen>
      <TopBar title="New letter" back="/mailbox" />
      <div className={styles.envelopeStage}>
        <div className={torn ? styles.tearing : undefined} style={{ width: 280 }}>
          <Envelope open={torn} />
        </div>
      </div>
      <h1 className="type-display-md">{title}</h1>
      <p className={`type-body-md ${layout.muted}`}>{subtitle}</p>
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
    </Screen>
  );
}
