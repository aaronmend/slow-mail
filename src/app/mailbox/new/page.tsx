import { redirect } from "next/navigation";
import { Mailbox } from "@/components/illustrations";
import { Screen } from "@/components/Screen";
import { TopBar } from "@/components/ui";
import { getMailbox } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import styles from "../mailbox.module.css";
import { NewList } from "./NewList";

// 4.3 New letters (4.2a mailbox-opens animation goes before this screen later)
export default async function NewLetters() {
  const ctx = await requireSetup();
  const { unread } = await getMailbox(ctx);
  if (unread.length === 0) redirect("/mailbox");
  const from = ctx.partner?.display_name ?? "your partner";

  return (
    <Screen>
      <TopBar title={`${unread.length} new letter${unread.length > 1 ? "s" : ""}`} back="/mailbox" />
      <Mailbox flagUp width={214} className={styles.illustration} />
      <NewList from={from} letters={unread.map((l) => ({ id: l.id, sentAt: l.sent_at!, city: l.from_city ?? "" }))} />
    </Screen>
  );
}
