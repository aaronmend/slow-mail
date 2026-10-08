"use client";

// One phone in the demo: an in-memory router that renders the SAME views as the real app.
import { useMemo } from "react";
import { DemoEnvProvider, type AppApi, type AppEnv } from "@/components/AppEnv";
import { formatKm, formatRange } from "@/lib/delivery";
import { ComposeView } from "@/views/ComposeView";
import { MailboxView } from "@/views/MailboxView";
import { NewLettersView } from "@/views/NewLettersView";
import { OpenView } from "@/views/OpenView";
import { ReadingView } from "@/views/ReadingView";
import { SealView } from "@/views/SealView";
import { SendView } from "@/views/SendView";
import { SentView } from "@/views/SentView";
import { When } from "@/components/When";
import type { Journey } from "@/components/JourneyMap";
import { preview } from "@/lib/text";
import { DEMO_SECONDS_PER_DAY, KM, PEOPLE, other, type DemoLetter, type Who } from "./data";

const secs = (ms: number) => Math.max(0, Math.ceil(ms / 1000));
const realDays = (l: DemoLetter) => Math.max(1, Math.round((l.realHours ?? 24) / 24));
const journeyOf = (l: DemoLetter): Journey | undefined =>
  l.sentAt && l.deliverAt
    ? { from: PEOPLE[l.from], to: PEOPLE[l.to], sentAt: l.sentAt, deliverAt: l.deliverAt }
    : undefined;

export function DemoPhone({
  who,
  letters,
  now,
  api,
  path,
  setPath,
}: {
  who: Who;
  letters: DemoLetter[];
  now: number;
  api: AppApi;
  path: string;
  setPath: (p: string) => void;
}) {
  const me = PEOPLE[who];
  const partner = PEOPLE[other(who)];

  const env: AppEnv = useMemo(
    () => ({ isDemo: true, api, navigate: (href) => setPath(href) }),
    [api, setPath],
  );

  const mine = letters.filter((l) => l.from === who);
  const drafts = mine.filter((l) => l.status === "draft").sort((a, b) => b.updatedAt - a.updatedAt);
  const inTransit = mine.filter((l) => l.status === "sent" && l.deliverAt! > now).sort((a, b) => a.deliverAt! - b.deliverAt!);
  const arrived = letters
    .filter((l) => l.to === who && l.status === "sent" && l.deliverAt! <= now)
    .sort((a, b) => b.deliverAt! - a.deliverAt!);
  const unread = arrived.filter((l) => !l.readAt);
  const byId = (id: string | null) => letters.find((l) => l.id === id) ?? null;

  const url = new URL(path, "https://demo.local");
  const id = url.searchParams.get("id");
  const letterMatch = url.pathname.match(/^\/letters\/([^/]+)(\/open)?$/);

  let screen: React.ReactNode;

  if (url.pathname === "/write") {
    const draft = byId(id);
    screen = (
      <ComposeView
        key={path}
        id={draft?.status === "draft" ? draft.id : null}
        initialBody={draft?.status === "draft" ? draft.body : `Dear ${partner.name},\n\n`}
        to={partner.name}
        city={me.city}
        leaveHref="/mailbox"
      />
    );
  } else if (url.pathname === "/write/seal") {
    screen = <SealView key={path} id={id} />;
  } else if (url.pathname === "/write/send" && byId(id)) {
    const demoS = Math.round((KM / 25.65 / 24) * DEMO_SECONDS_PER_DAY);
    screen = (
      <SendView
        key={path}
        id={id!}
        heading={`Arrives in ${formatRange(KM)}`}
        sub={`${me.city} → ${partner.city} · ${formatKm(KM)} · in this demo, about ${demoS} seconds`}
      />
    );
  } else if (url.pathname === "/write/sent" && byId(id)) {
    const l = byId(id)!;
    screen = (
      <SentView
        key={path}
        backHref="/mailbox"
        journey={journeyOf(l)}
        now={now}
        message={
          <>
            Your letter left {me.city}. In real life {partner.name} would open it in about {realDays(l)} days. Here it
            arrives in {secs((l.deliverAt ?? now) - now)} seconds. Watch {partner.name}&apos;s phone.
          </>
        }
      />
    );
  } else if (letterMatch && byId(letterMatch[1])) {
    const l = byId(letterMatch[1])!;
    const received = l.to === who;
    if (letterMatch[2] && received && !l.readAt) {
      screen = (
        <OpenView
          key={path}
          id={l.id}
          title={`A letter from ${PEOPLE[l.from].city}`}
          subtitle={
            <>
              From {PEOPLE[l.from].name} · travelled {formatKm(KM)} over {realDays(l)} days
            </>
          }
        />
      );
    } else {
      screen = (
        <ReadingView
          key={path}
          title={received ? `From ${partner.name}` : `To ${partner.name}`}
          label={<>Sent from {PEOPLE[l.from].city} · <When iso={new Date(l.sentAt!).toISOString()} /></>}
          body={l.body}
          canReply={received}
        />
      );
    }
  } else if (url.pathname === "/mailbox/new" && unread.length > 0) {
    screen = (
      <NewLettersView
        from={partner.name}
        letters={unread.map((l) => ({ id: l.id, sentAt: new Date(l.sentAt!).toISOString(), city: PEOPLE[l.from].city }))}
      />
    );
  } else {
    screen = (
      <MailboxView
        showSettings={false}
        now={now}
        partnerName={partner.name}
        unreadCount={unread.length}
        openNewHref={unread.length === 1 ? `/letters/${unread[0].id}/open` : "/mailbox/new"}
        drafts={drafts.map((l) => ({
          id: l.id,
          title: `To ${partner.name}`,
          sub: preview(l.body),
          meta: "Draft · not sent",
          href: `/write?id=${l.id}`,
        }))}
        inTransit={inTransit.map((l) => ({
          id: l.id,
          title: `To ${partner.name}`,
          sub: `${me.city} → ${partner.city}`,
          meta: `Arrives in ${secs(l.deliverAt! - now)}s · ${realDays(l)} days in real life`,
          journey: journeyOf(l),
        }))}
        arrived={arrived.map((l) => ({
          id: l.id,
          title: `From ${partner.name}`,
          sub: l.readAt ? preview(l.body) : "Unopened",
          meta: <>Arrived <When iso={new Date(l.deliverAt!).toISOString()} /> · {PEOPLE[l.from].city}</>,
          href: l.readAt ? `/letters/${l.id}` : `/letters/${l.id}/open`,
        }))}
      />
    );
  }

  return <DemoEnvProvider env={env}>{screen}</DemoEnvProvider>;
}
