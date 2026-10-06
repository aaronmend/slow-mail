"use client";

import { useState } from "react";
import { LetterCard, SortButton } from "@/components/ui";
import { When } from "@/components/When";
import styles from "../mailbox.module.css";

export function NewList({ from, letters }: { from: string; letters: { id: string; sentAt: string; city: string }[] }) {
  const [order, setOrder] = useState<"oldest" | "newest">("oldest");
  const list = [...letters].sort((a, b) => (order === "oldest" ? 1 : -1) * (Date.parse(a.sentAt) - Date.parse(b.sentAt)));
  return (
    <>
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
    </>
  );
}
