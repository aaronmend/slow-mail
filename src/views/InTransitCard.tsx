"use client";

// A letter in transit (sender only). Tapping it opens the journey map popup.
import { useCallback, useState } from "react";
import { JourneyPopup } from "@/components/JourneyPopup";
import { LetterCard } from "@/components/ui";
import type { CardData } from "./MailboxView";

export function InTransitCard({ card, now }: { card: CardData; now?: number }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  if (!card.journey) return <LetterCard title={card.title} sub={card.sub} meta={card.meta} />;
  return (
    <>
      <LetterCard title={card.title} sub={card.sub} meta={card.meta} onClick={() => setOpen(true)} />
      {open && (
        <JourneyPopup title={card.title} journey={card.journey} arrival={card.meta} now={now} onClose={close} />
      )}
    </>
  );
}
