"use client";

import { useState } from "react";
import { LetterCard, SortButton, TopBar } from "@/components/ui";
import { Mailbox } from "@/components/illustrations";
import { Screen } from "@/components/Screen";
import { newLetters } from "@/lib/mock";
import styles from "../mailbox.module.css";

// 4.3 New letters (4.2a mailbox-opens animation goes before this screen later)
export default function NewLetters() {
  const [order, setOrder] = useState<"oldest" | "newest">("oldest");
  const list = order === "oldest" ? newLetters : [...newLetters].reverse();

  return (
    <Screen>
      <TopBar title={`${newLetters.length} new letters`} back="/mailbox?new=1" />
      <Mailbox flagUp width={214} className={styles.illustration} />
      <div className={styles.sortRow}>
        <SortButton order={order} onToggle={() => setOrder(order === "oldest" ? "newest" : "oldest")} />
      </div>
      <div className={styles.section}>
        {list.map((l) => (
          <LetterCard key={l.id} compact title="From Maya" meta={l.sent} href={`/letters/${l.id}/open`} />
        ))}
      </div>
    </Screen>
  );
}
