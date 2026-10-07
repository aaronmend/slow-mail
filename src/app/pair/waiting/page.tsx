import { redirect } from "next/navigation";
import { ButtonLink, StepHeader } from "@/components/ui";
import { WaitingForPartner } from "@/components/illustrations";
import { Screen, layout } from "@/components/Screen";
import { requireSetup } from "@/lib/session";
import { AutoRefresh } from "@/components/AutoRefresh";

// 2.2 Waiting for partner
export default async function Waiting() {
  const ctx = await requireSetup();
  if (ctx.partner) redirect("/pair/connected");

  return (
    <Screen
      footer={
        <>
          <ButtonLink href="/write">Write my first letter</ButtonLink>
          <ButtonLink variant="secondary" href="/pair/invite">
            Resend invite
          </ButtonLink>
        </>
      }
    >
      <AutoRefresh seconds={20} />
      <StepHeader glyph="…" />
      <h1 className="type-display-md">Waiting for your partner to join</h1>
      <p className={`type-body-md ${layout.muted}`}>
        Your code is <strong>{ctx.couple.invite_code}</strong>. You can write your first letter now. It&apos;ll be
        mailed once they arrive.
      </p>
      <WaitingForPartner />
    </Screen>
  );
}
