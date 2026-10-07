"use client";

import { useActionState } from "react";
import { sendMagicLink } from "@/app/actions";
import { NextSubmit } from "@/components/SubmitButton";
import { FormError, Input, StepHeader } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

export function EmailForm({ returning = false }: { returning?: boolean }) {
  const [state, action] = useActionState(sendMagicLink, undefined);
  return (
    <form action={action} style={{ display: "contents" }}>
      <Screen footer={<NextSubmit label="Send sign-in link" />}>
        <StepHeader glyph="✉" step={returning ? undefined : 1} />
        <h1 className="type-display-md">{returning ? "Welcome back" : "What\u2019s your email?"}</h1>
        <p className={`type-body-md ${layout.muted}`}>
          {returning
            ? "Enter the email you signed up with and we\u2019ll send you a link straight to your mailbox."
            : "We\u2019ll send you a sign-in link."}
        </p>
        <label className="visually-hidden" htmlFor="email">
          Email
        </label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required autoFocus />
        <FormError message={state?.error} />
      </Screen>
    </form>
  );
}
