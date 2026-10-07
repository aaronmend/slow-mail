"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useAppEnv } from "@/components/AppEnv";
import { Envelope } from "@/components/illustrations";
import { Screen, layout } from "@/components/Screen";
import { Button, ButtonLink, FormError, TopBar } from "@/components/ui";

// 3.3 Ready to send
export function SendView({ id, heading, sub }: { id: string; heading: ReactNode; sub: ReactNode }) {
  const { api, navigate } = useAppEnv();
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const send = () =>
    start(async () => {
      const r = await api.sendLetter(id);
      if (r?.error) return setError(r.error);
      navigate(`/write/sent?id=${id}`, { replace: true });
    });

  return (
    <Screen
      footer={
        <>
          <FormError message={error} />
          <Button onClick={send} disabled={pending} aria-busy={pending}>
            {pending ? "Posting…" : "Send it"}
          </Button>
          <ButtonLink variant="secondary" href={`/write?id=${id}`}>
            Keep editing
          </ButtonLink>
        </>
      }
    >
      <TopBar title="Ready to send?" back={`/write?id=${id}`} />
      <div className={layout.center}>
        <Envelope width={240} />
      </div>
      <div className={layout.stackSm}>
        <h1 className="type-heading-md">{heading}</h1>
        <p className={`type-body-sm ${layout.muted}`}>{sub}</p>
      </div>
      <p className="type-body-md">Once it&apos;s in the mail, it can&apos;t be cancelled.</p>
    </Screen>
  );
}
