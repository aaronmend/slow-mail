import { redirect } from "next/navigation";
import { CodeDisplay, SectionLabel, StepHeader } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";
import { getContext, nextStep } from "@/lib/session";
import { InviteActions } from "./InviteActions";

// 2.1 Invite partner
export default async function Invite() {
  const ctx = await getContext();
  const step = nextStep(ctx);
  if (step && step !== "/pair/invite") redirect(step);
  if (ctx.partner) redirect("/mailbox");

  const { data: code, error } = await ctx.supabase.rpc("create_invite");
  if (error || !code) throw new Error(error?.message ?? "Couldn't create an invite");

  return (
    <Screen footer={<InviteActions code={code} name={ctx.me?.display_name ?? ""} />}>
      <StepHeader glyph="+" step={5} />
      <h1 className="type-display-md">Invite your person</h1>
      <p className={`type-body-md ${layout.muted}`}>
        Letters only travel between the two of you. Send them this code or link.
      </p>
      <SectionLabel as="p">Your invite code</SectionLabel>
      <CodeDisplay code={code} />
    </Screen>
  );
}
