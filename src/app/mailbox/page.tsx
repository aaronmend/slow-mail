import { AutoRefresh } from "@/components/AutoRefresh";
import { When } from "@/components/When";
import { getMailbox, journeyOf, preview } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import { MailboxView } from "@/views/MailboxView";

// 4.1 / 4.2 Mailbox — view shared with /demo
export default async function MailboxPage() {
  const ctx = await requireSetup();
  const { drafts, inTransit, arrived, unread } = await getMailbox(ctx);
  const partner = ctx.partner?.display_name ?? "your partner";

  return (
    <MailboxView
      top={<AutoRefresh seconds={60} />}
      partnerName={partner}
      unreadCount={unread.length}
      openNewHref={unread.length === 1 ? `/letters/${unread[0].id}/open` : "/mailbox/new"}
      waitingCode={ctx.partner ? null : ctx.couple.invite_code}
      drafts={drafts.map((l) => ({
        id: l.id,
        title: `To ${partner}`,
        sub: preview(l.body),
        meta: <>Edited <When iso={l.updated_at} /> · not sent</>,
        href: `/write?id=${l.id}`,
      }))}
      inTransit={inTransit.map((l) => ({
        id: l.id,
        title: `To ${partner}`,
        sub: l.from_city && l.to_city ? `${l.from_city} → ${l.to_city}` : "At the post office",
        meta: l.deliver_at ? <>Arrives around <When iso={l.deliver_at} style="weekday" /></> : "Leaves when they join",
        journey: journeyOf(l, ctx) ?? undefined,
      }))}
      // Unread letters only live in the mailbox (tap it to open); they join this list once read.
      arrived={arrived
        .filter((l) => l.read_at)
        .map((l) => ({
          id: l.id,
          title: `From ${partner}`,
          sub: preview(l.body),
          meta: <>Arrived <When iso={l.deliver_at!} /> · {l.from_city}</>,
          href: `/letters/${l.id}`,
        }))}
    />
  );
}
