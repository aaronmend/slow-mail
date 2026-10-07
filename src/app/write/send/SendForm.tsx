"use client";

import { useActionState } from "react";
import { sendLetter } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { FormError } from "@/components/ui";

/** "Send it" button for 3.3, with its own small form so it can live in the screen footer. */
export function SendButton({ id }: { id: string }) {
  const [state, action] = useActionState(sendLetter.bind(null, id), undefined);
  return (
    <form action={action} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <FormError message={state?.error} />
      <SubmitButton pendingLabel="Posting…">Send it</SubmitButton>
    </form>
  );
}
