import { redirect } from "next/navigation";
import { When } from "@/components/When";
import { getLetter } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import { ReadingView } from "@/views/ReadingView";

// 4.5 Reading — view shared with /demo
export default async function Reading({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await requireSetup();
  const { id } = await params;
  const letter = await getLetter(ctx, id);
  if (!letter || letter.status !== "sent") redirect("/mailbox");

  const received = letter.recipient_id === ctx.userId;
  if (received && !letter.read_at) redirect(`/letters/${id}/open`);
  const partner = ctx.partner?.display_name ?? "your partner";

  return (
    <ReadingView
      title={received ? `From ${partner}` : `To ${partner}`}
      label={<>Sent from {letter.from_city ?? "…"} · <When iso={letter.sent_at!} /></>}
      body={letter.body}
      canReply={received}
    />
  );
}
