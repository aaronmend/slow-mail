import Link from "next/link";
import { ButtonLink, IconButton, LetterCard, PlusIcon, SectionLabel, SettingsIcon } from "@/components/ui";
import { Mailbox } from "@/components/illustrations";
import { Screen } from "@/components/Screen";
import { letters, newLetters } from "@/lib/mock";
import styles from "./mailbox.module.css";

// 4.1 Mailbox — no new mail  /  4.2 Mailbox — new mail (?new=1 for now; Supabase will decide later)
export default async function MailboxPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { new: hasNewParam } = await searchParams;
  const hasNew = hasNewParam === "1";

  const drafts = letters.filter((l) => l.status === "draft");
  const transit = letters.filter((l) => l.status === "in_transit");
  const arrived = letters.filter((l) => l.status === "arrived");

  return (
    <Screen>
      <div className={styles.header}>
        <h1 className="type-display-md">Mailbox</h1>
        <IconButton href="/settings" label="Settings">
          <SettingsIcon />
        </IconButton>
      </div>

      {hasNew ? (
        <Link href="/mailbox/new" className={styles.mailboxButton} aria-label={`${newLetters.length} new letters. Open mailbox`}>
          <Mailbox flagUp width={300} className={styles.illustration} />
        </Link>
      ) : (
        <Mailbox width={200} className={styles.illustration} />
      )}

      {drafts.length > 0 && (
        <section className={styles.section}>
          <SectionLabel>Drafts</SectionLabel>
          {drafts.map((l) => (
            <LetterCard key={l.id} title={`To ${l.to}`} sub={l.preview} meta={l.meta} href="/write" />
          ))}
        </section>
      )}

      {transit.length > 0 && (
        <section className={styles.section}>
          <SectionLabel>In transit</SectionLabel>
          {transit.map((l) => (
            <LetterCard key={l.id} title={`To ${l.to}`} sub={l.preview} meta={l.meta} />
          ))}
        </section>
      )}

      <section className={styles.section}>
        <SectionLabel>Arrived</SectionLabel>
        {arrived.map((l) => (
          <LetterCard key={l.id} title={`From ${l.from}`} sub={l.preview} meta={l.meta} href={`/letters/${l.id}`} />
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
