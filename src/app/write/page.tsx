import { redirect } from "next/navigation";
import { getLetter } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import { ComposeView } from "@/views/ComposeView";

// 3.1 Compose (+ 3.1a Leave letter? sheet) — view shared with /demo
export default async function Write({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const ctx = await requireSetup();
  const { id } = await searchParams;
  const draft = id ? await getLetter(ctx, id) : null;
  if (id && (!draft || draft.status !== "draft" || draft.sender_id !== ctx.userId)) redirect("/mailbox");

  const to = ctx.partner?.display_name ?? null;
  return (
    <ComposeView
      id={draft?.id ?? null}
      initialBody={draft?.body ?? (to ? `Dear ${to},\n\n` : "")}
      to={to}
      city={ctx.me.city ?? ""}
      leaveHref={ctx.partner ? "/mailbox" : "/pair/waiting"}
    />
  );
}
