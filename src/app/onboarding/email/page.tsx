import { Input, NextButton, StepHeader } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

// 1.2 Email — magic-link sign-in (Supabase Auth in step 3)
export default function Email() {
  return (
    <Screen footer={<NextButton href="/onboarding/check-inbox" label="Send sign-in link" />}>
      <StepHeader glyph="✉" step={1} />
      <h1 className="type-display-md">What&apos;s your email?</h1>
      <p className={`type-body-md ${layout.muted}`}>We&apos;ll send you a sign-in link.</p>
      <label className="visually-hidden" htmlFor="email">
        Email
      </label>
      <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" />
    </Screen>
  );
}
