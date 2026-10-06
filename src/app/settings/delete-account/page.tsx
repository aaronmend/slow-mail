"use client";

import { useState } from "react";
import { Button, ButtonLink, Input, TopBar } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";
import { partner } from "@/lib/mock";

// 5.4 Delete account
export default function DeleteAccount() {
  const [typed, setTyped] = useState("");
  const ok = typed.trim() === "DELETE";

  return (
    <Screen
      footer={
        <>
          <Button variant="destructive" disabled={!ok}>
            Delete account permanently
          </Button>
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
        <li>You&apos;ll be unpaired from {partner.name}</li>
      </ul>
      <label htmlFor="confirm" className={`type-body-sm ${layout.muted}`}>
        To confirm, type DELETE below.
      </label>
      <Input id="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" placeholder="DELETE" />
    </Screen>
  );
}
