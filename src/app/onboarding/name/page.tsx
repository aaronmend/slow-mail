import { Input, NextButton, StepHeader } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

// 1.4 Name
export default function Name() {
  return (
    <Screen footer={<NextButton href="/onboarding/location" />}>
      <StepHeader glyph="✎" step={3} />
      <h1 className="type-display-md">What&apos;s your name?</h1>
      <p className={`type-body-md ${layout.muted}`}>This is how your name appears on envelopes.</p>
      <label className="visually-hidden" htmlFor="name">
        Name
      </label>
      <Input id="name" autoComplete="given-name" placeholder="Your name" />
    </Screen>
  );
}
