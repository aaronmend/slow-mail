"use client";

import { useActionState } from "react";
import { saveName } from "@/app/actions";
import { NextSubmit } from "@/components/SubmitButton";
import { FormError, Input, StepHeader } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

export function NameForm({ initial }: { initial: string }) {
  const [state, action] = useActionState(saveName, undefined);
  return (
    <form action={action} style={{ display: "contents" }}>
      <Screen footer={<NextSubmit />}>
        <StepHeader glyph="✎" step={3} />
        <h1 className="type-display-md">What&apos;s your name?</h1>
        <p className={`type-body-md ${layout.muted}`}>This is how your name appears on envelopes.</p>
        <label className="visually-hidden" htmlFor="name">
          Name
        </label>
        <Input id="name" name="name" defaultValue={initial} autoComplete="given-name" placeholder="Your name" maxLength={40} required autoFocus />
        <FormError message={state?.error} />
      </Screen>
    </form>
  );
}
