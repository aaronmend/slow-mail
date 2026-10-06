import { ButtonLink, StepHeader, TextButton } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

// 1.3 Check inbox
export default function CheckInbox() {
  return (
    <Screen
      footer={
        <>
          <ButtonLink variant="secondary" href="/onboarding/name">
            Open email app
          </ButtonLink>
          <TextButton href="/onboarding/email">Didn&apos;t get it? Resend link</TextButton>
        </>
      }
    >
      <StepHeader glyph="✉" step={2} />
      <h1 className="type-display-md">Check your inbox</h1>
      <p className={`type-body-md ${layout.muted}`}>
        We sent a link to you@example.com. Open it on this device to continue.
      </p>
    </Screen>
  );
}
