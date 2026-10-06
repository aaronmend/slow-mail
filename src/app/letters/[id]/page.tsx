import { redirect } from "next/navigation";
import { ButtonLink, SectionLabel, TopBar } from "@/components/ui";
import { Screen } from "@/components/Screen";
import { When } from "@/components/When";
import { getLetter } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import styles from "../../mailbox/mailbox.module.css";

// 4.5 Reading
export default async function Reading({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await requireSetup();
  const { id } = await params;
  const letter = await getLetter(ctx, id);
  if (!letter || letter.status !== "sent") redirect("/mailbox");

  const received = letter.recipient_id === ctx.userId;
  if (received && !letter.read_at) redirect(`/letters/${id}/open`);
  const partner = ctx.partner?.display_name ?? "your partner";

  return (
    <Screen footer={received ? <ButtonLink href="/write">Write back</ButtonLink> : undefined}>
      <TopBar title={received ? `From ${partner}` : `To ${partner}`} back="/mailbox" />
      <SectionLabel as="p">
        Sent from {letter.from_city ?? "…"} · <When iso={letter.sent_at!} />
      </SectionLabel>
      <article className={`type-letter-body ${styles.letterBody}`}>{letter.body}</article>
    </Screen>
  );
}
