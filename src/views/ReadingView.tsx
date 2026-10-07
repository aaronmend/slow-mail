import type { ReactNode } from "react";
import { Screen } from "@/components/Screen";
import { ButtonLink, SectionLabel, TopBar } from "@/components/ui";
import styles from "./mailbox.module.css";

// 4.5 Reading
export function ReadingView({
  title,
  label,
  body,
  canReply,
}: {
  title: string;
  label: ReactNode;
  body: string;
  canReply: boolean;
}) {
  return (
    <Screen footer={canReply ? <ButtonLink href="/write">Write back</ButtonLink> : undefined}>
      <TopBar title={title} back="/mailbox" />
      <SectionLabel as="p">{label}</SectionLabel>
      <article className={`type-letter-body ${styles.letterBody}`}>{body}</article>
    </Screen>
  );
}
