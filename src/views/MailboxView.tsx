import type { ReactNode } from "react";
import { AppLink } from "@/components/AppEnv";
import { Mailbox } from "@/components/illustrations";
import { Screen, layout } from "@/components/Screen";
import { ButtonLink, IconButton, LetterCard, PlusIcon, SectionLabel, SettingsIcon } from "@/components/ui";
import type { Journey } from "@/components/JourneyMap";
import { InTransitCard } from "./InTransitCard";
import styles from "./mailbox.module.css";

export type CardData = {
  id: string;
  title: string;
  sub?: ReactNode;
  meta: ReactNode;
  href?: string;
  /** In-transit letters: tapping opens the journey map. */
  journey?: Journey;
};

// 4.1 Mailbox — no new mail  /  4.2 Mailbox — new mail
export function MailboxView({
  partnerName,
  unreadCount,
  openNewHref,
  waitingCode,
  drafts,
  inTransit,
  arrived,
  showSettings = true,
  top,
  now,
}: {
  partnerName: string;
  unreadCount: number;
  openNewHref: string;
  waitingCode?: string | null;
  drafts: CardData[];
  inTransit: CardData[];
  arrived: CardData[];
  showSettings?: boolean;
  top?: ReactNode;
  /** Demo clock; the real app uses the device clock. */
  now?: number;
}) {
  const hasNew = unreadCount > 0;
  return (
    <Screen>
      {top}
      <div className={styles.header}>
        <h1 className="type-display-md">Mailbox</h1>
        {showSettings && (
          <IconButton href="/settings" label="Settings">
            <SettingsIcon />
          </IconButton>
        )}
      </div>

      {hasNew ? (
        <AppLink
          href={openNewHref}
          className={styles.mailboxButton}
          aria-label={`${unreadCount} new letter${unreadCount > 1 ? "s" : ""}. Open mailbox`}
        >
          <Mailbox flagUp width={300} className={styles.illustration} />
        </AppLink>
      ) : (
        <Mailbox width={200} className={styles.illustration} />
      )}
      {hasNew && (
        <p className={`type-label-meta ${styles.hint}`}>
          {unreadCount} new letter{unreadCount > 1 ? "s" : ""} · tap the mailbox
        </p>
      )}

      {waitingCode && (
        <p className={`type-body-sm ${layout.muted}`}>
          Waiting for your partner to join with code <strong>{waitingCode}</strong>.
        </p>
      )}

      {drafts.length > 0 && (
        <section className={styles.section}>
          <SectionLabel>Drafts</SectionLabel>
          {drafts.map((c) => (
            <LetterCard key={c.id} title={c.title} sub={c.sub} meta={c.meta} href={c.href} />
          ))}
        </section>
      )}

      {inTransit.length > 0 && (
        <section className={styles.section}>
          <SectionLabel>In transit</SectionLabel>
          {inTransit.map((c) => (
            <InTransitCard key={c.id} card={c} now={now} />
          ))}
        </section>
      )}

      {/* Unread letters aren't listed — the mailbox is the only way in. Hide the empty
          "Arrived" section while there's new mail so nothing competes with the flag. */}
      {(arrived.length > 0 || !hasNew) && (
        <section className={styles.section}>
          <SectionLabel>Arrived</SectionLabel>
          {arrived.length === 0 && (
            <p className={`type-body-sm ${layout.muted}`}>Letters from {partnerName} will land here.</p>
          )}
          {arrived.map((c) => (
            <LetterCard key={c.id} title={c.title} sub={c.sub} meta={c.meta} href={c.href} />
          ))}
        </section>
      )}

      <div className={styles.ctaWrap}>
        <ButtonLink href="/write" icon={<PlusIcon />}>
          Write a letter
        </ButtonLink>
      </div>
    </Screen>
  );
}
