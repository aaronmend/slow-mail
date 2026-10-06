"use client";

import { useActionState, type ReactElement } from "react";
import { cloneElement } from "react";
import { sendLetter } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { FormError } from "@/components/ui";

/** Wraps the 3.3 screen: injects the "Send it" button and any error into the screen's footer. */
export function SendForm({ id, children }: { id: string; children: ReactElement<{ footer?: React.ReactNode }> }) {
  const [state, action] = useActionState(sendLetter.bind(null, id), undefined);
  const footer = (
    <>
      <FormError message={state?.error} />
      <SubmitButton pendingLabel="Posting…">Send it</SubmitButton>
      {children.props.footer}
    </>
  );
  return (
    <form action={action} style={{ display: "contents" }}>
      {cloneElement(children, { footer })}
    </form>
  );
}
