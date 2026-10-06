import { Button, ButtonLink, StepHeader } from "@/components/ui";
import { WaitingForPartner } from "@/components/illustrations";
import { Screen, layout } from "@/components/Screen";

// 2.2 Waiting for partner
export default function Waiting() {
  return (
    <Screen
      footer={
        <>
          <ButtonLink href="/write">Write my first letter</ButtonLink>
          <Button variant="secondary" type="button">
            Resend invite
          </Button>
        </>
      }
    >
      <StepHeader glyph="…" />
      <h1 className="type-display-md">Waiting for your partner to join</h1>
      <p className={`type-body-md ${layout.muted}`}>
        We&apos;ll email you when they accept. You can write your first letter now. It&apos;ll be mailed once they
        arrive.
      </p>
      <WaitingForPartner />
    </Screen>
  );
}
