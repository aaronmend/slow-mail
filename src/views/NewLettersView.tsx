"use client";

import { useState } from "react";
import { Mailbox } from "@/components/illustrations";
import { Screen } from "@/components/Screen";
import { LetterCard, SortButton, TopBar } from "@/components/ui";
import { When } from "@/components/When";
import styles from "./mailbox.module.css";

// 4.3 New letters (4.2a mailbox-opens animation goes before this screen later)
export function NewLettersView({
  from,
  letters,
}: {
  from: string;
  letters: { id: string; sentAt: string; city: string }[];
}) {
  const [order, setOrder] = useState<"oldest" | "newest">("oldest");
  const list = [...letters].sort((a, b) => (order === "oldest" ? 1 : -1) * (Date.parse(a.sentAt) - Date.parse(b.sentAt)));
  return (
    <Screen>
      <TopBar title={`${letters.length} new letter${letters.length > 1 ? "s" : ""}`} back="/mailbox" />
      <Mailbox flagUp width={214} className={styles.illustration} />
      <div className={styles.sortRow}>
        <SortButton order={order} onToggle={() => setOrder(order === "oldest" ? "newest" : "oldest")} />
      </div>
      <div className={styles.section}>
        {list.map((l) => (
          <LetterCard
            key={l.id}
            compact
            title={`From ${from}`}
            meta={<>Sent <When iso={l.sentAt} /> · {l.city}</>}
            href={`/letters/${l.id}/open`}
          />
        ))}
      </div>
    </Screen>
  );
}
