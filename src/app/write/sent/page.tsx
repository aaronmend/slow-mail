import { redirect } from "next/navigation";
import { When } from "@/components/When";
import { getLetter, journeyOf } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import { SentView } from "@/views/SentView";

// 3.4 On its way — view shared with /demo
export default async function Sent({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const ctx = await requireSetup();
  const { id } = await searchParams;
  const letter = id ? await getLetter(ctx, id) : null;
  if (!letter || letter.status !== "sent") redirect("/mailbox");
  const name = ctx.partner?.display_name ?? "your partner";

  return (
    <SentView
      backHref={ctx.partner ? "/mailbox" : "/pair/waiting"}
      journey={journeyOf(letter, ctx)}
      message={
        letter.deliver_at ? (
          <>
            Your letter left {letter.from_city ?? ctx.me.city}. {name} can open it around{" "}
            <When iso={letter.deliver_at} style="weekday" />.
          </>
        ) : (
          <>It&apos;s waiting at the post office and will set off the moment {name} joins.</>
        )
      }
    />
  );
}
