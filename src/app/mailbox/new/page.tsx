import { redirect } from "next/navigation";
import { getMailbox } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import { NewLettersView } from "@/views/NewLettersView";

// 4.3 New letters — view shared with /demo
export default async function NewLetters() {
  const ctx = await requireSetup();
  const { unread } = await getMailbox(ctx);
  if (unread.length === 0) redirect("/mailbox");
  return (
    <NewLettersView
      from={ctx.partner?.display_name ?? "your partner"}
      letters={unread.map((l) => ({ id: l.id, sentAt: l.sent_at!, city: l.from_city ?? "" }))}
    />
  );
}
