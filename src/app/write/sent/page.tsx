import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui";
import { PhotoScreen } from "@/components/Screen";
import { When } from "@/components/When";
import { getLetter } from "@/lib/letters";
import { requireSetup } from "@/lib/session";

// 3.4 On its way
export default async function Sent({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const ctx = await requireSetup();
  const { id } = await searchParams;
  const letter = id ? await getLetter(ctx, id) : null;
  if (!letter || letter.status !== "sent") redirect("/mailbox");
  const name = ctx.partner?.display_name ?? "your partner";
  const back = ctx.partner ? "/mailbox" : "/pair/waiting";

  return (
    <PhotoScreen src="/photos/on-its-way.jpg" footer={<ButtonLink variant="light" href={back}>Back to mailbox</ButtonLink>}>
      <h1 className="type-display-md">Your letter is on its way!</h1>
      <p className="type-body-md">
        {letter.deliver_at ? (
          <>
            Your letter left {letter.from_city ?? ctx.me.city}. {name} can open it around{" "}
            <When iso={letter.deliver_at} style={ctx.couple.test_mode ? "time" : "weekday"} />.
          </>
        ) : (
          <>It&apos;s waiting at the post office and will set off the moment {name} joins.</>
        )}
      </p>
    </PhotoScreen>
  );
}
