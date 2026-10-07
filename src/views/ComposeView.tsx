"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useAppEnv } from "@/components/AppEnv";
import { Button, FormError, SectionLabel, Sheet, TextButton, TopBar } from "@/components/ui";
import { Screen } from "@/components/Screen";
import styles from "./write.module.css";

// 3.1 Compose (+ 3.1a Leave letter? sheet)
export function ComposeView({
  id: initialId,
  initialBody,
  to,
  city,
  leaveHref,
}: {
  id: string | null;
  initialBody: string;
  to: string | null;
  city: string;
  leaveHref: string;
}) {
  const { api, navigate } = useAppEnv();
  const router = { push: (h: string) => navigate(h) };
  const saveDraft = api.saveDraft;
  const deleteDraft = api.deleteDraft;
  const [id, setId] = useState(initialId);
  const [body, setBody] = useState(initialBody);
  const [savedBody, setSavedBody] = useState(initialBody);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const idRef = useRef(initialId);

  const dirty = body !== savedBody;
  const hasContent = body.trim().length > 0 && body.trim() !== `Dear ${to},`.trim();

  async function persist(): Promise<string | null> {
    if (!dirty && idRef.current) return idRef.current;
    const r = await saveDraft(idRef.current, body);
    if (r?.error || !r?.id) {
      setError(r?.error ?? "Couldn't save your letter.");
      return null;
    }
    idRef.current = r.id;
    setId(r.id);
    setSavedBody(body);
    return r.id;
  }

  // Autosave once a draft exists (or once there's real content), 1.5 s after typing stops.
  useEffect(() => {
    if (!dirty || (!idRef.current && !hasContent)) return;
    const t = setTimeout(() => start(() => void persist()), 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body]);

  const seal = () =>
    start(async () => {
      if (!hasContent) return setError("Write a few words first.");
      const saved = await persist();
      if (saved) router.push(`/write/seal?id=${saved}`);
    });

  const close = () => (hasContent || id ? setLeaving(true) : router.push(leaveHref));

  const today = new Date().toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" });

  return (
    <Screen
      footer={
        <Button onClick={seal} disabled={pending}>
          Seal it
        </Button>
      }
    >
      <TopBar title={to ? `To ${to}` : "Your first letter"} backGlyph="✕" backLabel="Close letter" onBack={close} />
      <SectionLabel as="p">
        <span suppressHydrationWarning>
          {city} · {today}
        </span>
        {pending ? " · saving" : dirty ? "" : id ? " · saved" : ""}
      </SectionLabel>
      <label htmlFor="letter" className="visually-hidden">
        Your letter
      </label>
      <textarea
        id="letter"
        className={`type-letter-body ${styles.letter}`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={to ? undefined : "Dear…"}
        autoFocus
      />
      <FormError message={error} />

      {leaving && (
        <Sheet onClose={() => setLeaving(false)} labelledBy="leave-title">
          <h2 id="leave-title" className="type-heading-lg">
            Save this letter for later?
          </h2>
          <p className="type-body-md">Saved letters wait in Drafts in your mailbox. Discarding deletes it for good.</p>
          <Button
            disabled={pending}
            onClick={() =>
              start(async () => {
                if (await persist()) router.push(leaveHref);
              })
            }
          >
            Save draft
          </Button>
          <Button
            variant="secondary"
            disabled={pending}
            onClick={() =>
              start(async () => {
                if (idRef.current) await deleteDraft(idRef.current);
                router.push(leaveHref);
              })
            }
          >
            Discard letter
          </Button>
          <TextButton onClick={() => setLeaving(false)}>Keep writing</TextButton>
        </Sheet>
      )}
    </Screen>
  );
}
