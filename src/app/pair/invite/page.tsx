import { Button, ButtonLink, CodeDisplay, SectionLabel, StepHeader } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

// 2.1 Invite partner
export default function Invite() {
  return (
    <Screen
      footer={
        <>
          <ButtonLink href="/pair/waiting">Share invite link</ButtonLink>
          <Button variant="secondary" type="button">
            Copy code
          </Button>
        </>
      }
    >
      <StepHeader glyph="+" step={5} />
      <h1 className="type-display-md">Invite your person</h1>
      <p className={`type-body-md ${layout.muted}`}>
        Letters only travel between the two of you. Send them this code or link.
      </p>
      <SectionLabel as="p">Your invite code</SectionLabel>
      <CodeDisplay code="RQ7KM2" />
    </Screen>
  );
}
