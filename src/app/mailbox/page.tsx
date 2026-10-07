import Link from "next/link";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ButtonLink, IconButton, LetterCard, PlusIcon, SectionLabel, SettingsIcon } from "@/components/ui";
import { Mailbox } from "@/components/illustrations";
import { Screen, layout } from "@/components/Screen";
import { When } from "@/components/When";
import { getMailbox, preview } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import styles from "./mailbox.module.css";

// 4.1 Mailbox — no new mail  /  4.2 Mailbox — new mail
export default async function MailboxPage() {
  const ctx = await requireSetup();
  const { drafts, inTransit, arrived, unread } = await getMailbox(ctx);
  const partner = ctx.partner?.display_name ?? "your partner";
  const hasNew = unread.length > 0;

  return (
    <Screen>
      <AutoRefresh seconds={ctx.couple.test_mode ? 10 : 60} />
      {ctx.couple.test_mode && (
        <p className={`type-label-meta ${styles.testBadge}`}>Test mode · 1 day = 1 minute</p>
      )}
      <div className={styles.header}>
        <h1 className="type-display-md">Mailbox</h1>
        <IconButton href="/settings" label="Settings">
          <SettingsIcon />
        </IconButton>
      </div>

      {hasNew ? (
        <Link
          href={unread.length === 1 ? `/letters/${unread[0].id}/open` : "/mailbox/new"}
          className={styles.mailboxButton}
          aria-label={`${unread.length} new letter${unread.length > 1 ? "s" : ""}. Open mailbox`}
        >
          <Mailbox flagUp width={300} className={styles.illustration} />
        </Link>
      ) : (
        <Mailbox width={200} className={styles.illustration} />
      )}
      {hasNew && (
        <p className={`type-label-meta ${styles.hint}`}>
          {unread.length} new letter{unread.length > 1 ? "s" : ""} · tap the mailbox
        </p>
      )}

      {!ctx.partner && (
        <p className={`type-body-sm ${layout.muted}`}>
          Waiting for your partner to join with code <strong>{ctx.couple.invite_code}</strong>.
        </p>
      )}

      {drafts.length > 0 && (
        <section className={styles.section}>
          <SectionLabel>Drafts</SectionLabel>
          {drafts.map((l) => (
            <LetterCard
              key={l.id}
              title={`To ${partner}`}
              sub={preview(l.body)}
              meta={<>Edited <When iso={l.updated_at} /> · not sent</>}
              href={`/write?id=${l.id}`}
            />
          ))}
        </section>
      )}

      {inTransit.length > 0 && (
        <section className={styles.section}>
          <SectionLabel>In transit</SectionLabel>
          {inTransit.map((l) => (
            <LetterCard
              key={l.id}
              title={`To ${partner}`}
              sub={l.from_city && l.to_city ? `${l.from_city} → ${l.to_city}` : "At the post office"}
              meta={l.deliver_at ? <>Arrives around <When iso={l.deliver_at} style={ctx.couple.test_mode ? "time" : "weekday"} /></> : "Leaves when they join"}
            />
          ))}
        </section>
      )}

      <section className={styles.section}>
        <SectionLabel>Arrived</SectionLabel>
        {arrived.length === 0 && (
          <p className={`type-body-sm ${layout.muted}`}>Letters from {partner} will land here.</p>
        )}
        {arrived.map((l) => (
          <LetterCard
            key={l.id}
            title={`From ${partner}`}
            sub={l.read_at ? preview(l.body) : "Unopened"}
            meta={<>Arrived <When iso={l.deliver_at!} /> · {l.from_city}</>}
            href={l.read_at ? `/letters/${l.id}` : `/letters/${l.id}/open`}
          />
        ))}
      </section>

      <div className={styles.ctaWrap}>
        <ButtonLink href="/write" icon={<PlusIcon />}>
          Write a letter
        </ButtonLink>
      </div>
    </Screen>
  );
}
