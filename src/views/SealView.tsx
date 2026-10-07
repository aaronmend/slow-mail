"use client";

import { useEffect, useState } from "react";
import { useAppEnv } from "@/components/AppEnv";
import { Envelope } from "@/components/illustrations";
import { Screen } from "@/components/Screen";
import styles from "./write.module.css";

// 3.2 Fold & seal — placeholder animation (keyframes 1/4 → 4/4 in Figma).
// Replace the stage with a Lottie/Rive file later; keep the auto-advance.
export function SealView({ id }: { id: string | null }) {
  const { navigate } = useAppEnv();
  const [sealed, setSealed] = useState(false);

  useEffect(() => {
    if (!id) {
      navigate("/mailbox", { replace: true });
      return;
    }
    const t1 = setTimeout(() => setSealed(true), 2100);
    const t2 = setTimeout(() => navigate(`/write/send?id=${id}`, { replace: true }), 2900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <Screen>
      <div className={styles.stage} aria-live="polite">
        <div className={styles.sheetPaper} aria-hidden="true" />
        <div className={styles.envelopeIn}>
          <Envelope open={!sealed} title={sealed ? "Sealed envelope" : "Letter going into the envelope"} />
        </div>
      </div>
      <p className={`type-label-meta ${styles.caption}`}>{sealed ? "Sealed" : "Folding your letter…"}</p>
    </Screen>
  );
}
