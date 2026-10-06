"use client";

import { useState } from "react";
import { ButtonLink, SectionLabel, Sheet, TextButton, TopBar } from "@/components/ui";
import { Screen } from "@/components/Screen";
import { me, partner } from "@/lib/mock";
import styles from "./write.module.css";

// 3.1 Compose  (+ 3.1a Leave letter? sheet)
export default function Compose() {
  const [body, setBody] = useState(`Dear ${partner.name},\n\n`);
  const [leaving, setLeaving] = useState(false);
  const today = new Date().toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" });

  return (
    <Screen footer={<ButtonLink href="/write/seal">Seal it</ButtonLink>}>
      <TopBar title={`To ${partner.name}`} backGlyph="✕" backLabel="Close letter" onBack={() => setLeaving(true)} />
      <SectionLabel as="p">
        {me.city} · {today}
      </SectionLabel>
      <label htmlFor="letter" className="visually-hidden">
        Your letter
      </label>
      <textarea
        id="letter"
        className={`type-letter-body ${styles.letter}`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        autoFocus
      />

      {leaving && (
        <Sheet onClose={() => setLeaving(false)} labelledBy="leave-title">
          <h2 id="leave-title" className="type-heading-lg">
            Save this letter for later?
          </h2>
          <p className="type-body-md">Saved letters wait in Drafts in your mailbox. Discarding deletes it for good.</p>
          <ButtonLink href="/mailbox">Save draft</ButtonLink>
          <ButtonLink variant="secondary" href="/mailbox">
            Discard letter
          </ButtonLink>
          <TextButton onClick={() => setLeaving(false)}>Keep writing</TextButton>
        </Sheet>
      )}
    </Screen>
  );
}
