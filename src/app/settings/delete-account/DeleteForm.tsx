"use client";

import { useActionState, useState } from "react";
import { deleteAccount } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { ButtonLink, FormError, Input, TopBar } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

export function DeleteForm({ partner }: { partner: string | null }) {
  const [state, action] = useActionState(deleteAccount, undefined);
  const [typed, setTyped] = useState("");

  return (
    <form action={action} style={{ display: "contents" }}>
      <Screen
        footer={
          <>
            <SubmitButton variant="destructive" disabled={typed.trim() !== "DELETE"} pendingLabel="Deleting…">
              Delete account permanently
            </SubmitButton>
            <ButtonLink variant="secondary" href="/settings">
              Keep my account
            </ButtonLink>
          </>
        }
      >
        <TopBar title="Delete account" back="/settings" />
        <h1 className="type-display-md">Delete your account?</h1>
        <p className="type-heading-sm" style={{ color: "var(--text-destructive)" }}>
          This is permanent and can&apos;t be undone.
        </p>
        <ul className={`type-body-md ${layout.stackSm}`} style={{ margin: 0, paddingLeft: 20 }}>
          <li>Every letter you&apos;ve sent and received will be lost for good</li>
          <li>Letters still in transit will never arrive</li>
          {partner && <li>You&apos;ll be unpaired from {partner}</li>}
        </ul>
        <label htmlFor="confirm" className={`type-body-sm ${layout.muted}`}>
          To confirm, type DELETE below.
        </label>
        <Input id="confirm" name="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" placeholder="DELETE" />
        <FormError message={state?.error} />
      </Screen>
    </form>
  );
}
