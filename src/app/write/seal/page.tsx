"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Envelope } from "@/components/illustrations";
import { Screen } from "@/components/Screen";
import styles from "../write.module.css";

// 3.2 Fold & seal — placeholder animation (keyframes 1/4 → 4/4 in Figma).
// Replace the stage with a Lottie file later; keep the auto-advance.
export default function Seal() {
  const router = useRouter();
  const [sealed, setSealed] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setSealed(true), 2100);
    const t2 = setTimeout(() => router.push("/write/send"), 2900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [router]);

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
