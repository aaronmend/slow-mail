"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppApi } from "@/components/AppEnv";
import { DemoJourney } from "./DemoJourney";
import { DemoPhone } from "./DemoPhone";
import {
  HANDOVER_MS,
  KM,
  PEOPLE,
  demoNow,
  demoSpan,
  hoursMs,
  newId,
  other,
  realDeliveryHours,
  resetDemoClock,
  seedLetters,
  type DemoLetter,
  type Who,
} from "./data";
import s from "./demo.module.css";

const FRAME_W = 390;
const FRAME_H = 844;
/** Space between the phones while a letter travels (the journey animation lives here). */
const TRACK_W = 260;
/** Space between the phones afterwards. */
const GAP_W = 48;

function useScale() {
  const [state, setState] = useState({ scale: 0.8, narrow: false });
  useEffect(() => {
    const fit = () => {
      const narrow = window.innerWidth < 900;
      const availH = window.innerHeight - (narrow ? 170 : 210);
      const availW = narrow ? window.innerWidth - 32 : (window.innerWidth - 80 - TRACK_W) / 2;
      setState({ narrow, scale: Math.max(0.45, Math.min(1, availH / FRAME_H, availW / FRAME_W)) });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return state;
}

export function DemoApp() {
  // Rendered client-only (see DemoLoader), so seeding from the clock is safe.
  const [letters, setLetters] = useState<DemoLetter[]>(() => seedLetters());
  const [now, setNow] = useState(() => demoNow());
  const [paths, setPaths] = useState<Record<Who, string>>({ tom: "/mailbox", maya: "/mailbox" });
  // Tom starts alone. His first letter brings Maya's phone in.
  const [revealed, setRevealed] = useState(false);
  // Only one phone is usable at a time: whoever is waiting for the letter that was just sent.
  const [focus, setFocus] = useState<Who>("tom");
  const handover = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { scale, narrow } = useScale();

  const reset = useCallback(() => {
    if (handover.current) clearTimeout(handover.current);
    resetDemoClock();
    setLetters(seedLetters());
    setPaths({ tom: "/mailbox", maya: "/mailbox" });
    setRevealed(false);
    setFocus("tom");
    setNow(demoNow());
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(demoNow()), 250);
    return () => {
      clearInterval(t);
      if (handover.current) clearTimeout(handover.current);
    };
  }, []);

  const makeApi = useCallback(
    (who: Who): AppApi => ({
      saveDraft: async (id, body) => {
        const t = demoNow();
        if (id) {
          setLetters((prev) => prev.map((l) => (l.id === id ? { ...l, body, updatedAt: t } : l)));
          return { ok: true, id };
        }
        const nid = newId();
        setLetters((prev) => [...prev, { id: nid, from: who, to: other(who), body, status: "draft", createdAt: t, updatedAt: t }]);
        return { ok: true, id: nid };
      },
      deleteDraft: async (id) => {
        setLetters((prev) => prev.filter((l) => !(l.id === id && l.status === "draft")));
        return { ok: true };
      },
      sendLetter: async (id) => {
        const t = demoNow();
        const hours = realDeliveryHours(KM);
        // The letter leaves once the "On its way" screen has had its moment.
        const leaves = t + demoSpan(HANDOVER_MS);
        setLetters((prev) =>
          prev.map((l) =>
            l.id === id
              ? { ...l, status: "sent", sentAt: leaves, updatedAt: t, deliverAt: leaves + hoursMs(hours), realHours: hours }
              : l,
          ),
        );
        // Then the sender goes back to their mailbox and locks, and the recipient takes over.
        if (handover.current) clearTimeout(handover.current);
        handover.current = setTimeout(() => {
          setPaths((prev) => ({ ...prev, [who]: "/mailbox" }));
          setRevealed(true);
          setFocus(other(who));
        }, HANDOVER_MS);
        return { ok: true };
      },
      markRead: async (id) => {
        const t = demoNow();
        setLetters((prev) => prev.map((l) => (l.id === id && !l.readAt ? { ...l, readAt: t } : l)));
        return { ok: true };
      },
    }),
    [],
  );
  const apis = useMemo(() => ({ tom: makeApi("tom"), maya: makeApi("maya") }), [makeApi]);
  const setPathFor = useMemo(
    () => ({
      tom: (p: string) => setPaths((prev) => ({ ...prev, tom: p })),
      maya: (p: string) => setPaths((prev) => ({ ...prev, maya: p })),
    }),
    [],
  );

  const locked = (who: Who) => revealed && focus !== who;
  const sent = letters.filter((l) => !l.seed && l.status === "sent" && l.sentAt != null);
  // The most recent letter that has set off; it drives the journey between the phones.
  const lastFlight = sent.filter((l) => l.sentAt! <= now).sort((a, b) => b.sentAt! - a.sentAt!)[0];
  const flying = !!lastFlight && lastFlight.deliverAt! > now;

  const unreadFor = (who: Who) =>
    letters.filter((l) => l.to === who && l.status === "sent" && l.deliverAt! <= now && !l.readAt).length;
  const inTransitFrom = (who: Who) => letters.filter((l) => l.from === who && l.status === "sent" && l.deliverAt! > now);

  const hint = (who: Who) => {
    const p = PEOPLE[who];
    const o = PEOPLE[other(who)];
    const path = paths[who];
    if (locked(who))
      return inTransitFrom(who).length > 0 ? `On its way to ${o.city}` : `Waiting for ${o.name} to write back`;
    if (/^\/letters\/[^/]+\/open$/.test(path)) return "Drag the knob to tear it open";
    if (unreadFor(who) > 0 && path === "/mailbox") return "New mail. Tap the mailbox ↑";
    const reading = path.match(/^\/letters\/([^/]+)$/);
    if (reading && letters.find((l) => l.id === reading[1])?.to === who) return `Tap "Write back" to reply as ${p.name}`;
    if (path.startsWith("/write/sent")) return `Your letter is on its way to ${o.city}`;
    if (inTransitFrom(other(who)).length > 0) return `A letter from ${o.name} is on its way`;
    if (path.startsWith("/write")) return "Write anything, then seal and send";
    return `Write ${o.name} a letter ↓`;
  };

  const phone = (who: Who) => (
    <figure className={s.phoneCol} key={who}>
      <figcaption className={s.caption}>
        <span className="type-label-section">{PEOPLE[who].name}</span>
        <span className="type-label-meta">
          {PEOPLE[who].city}, {PEOPLE[who].region}
        </span>
      </figcaption>
      <div className={s.frameBox} style={{ width: FRAME_W * scale + 20 * scale, height: FRAME_H * scale + 20 * scale }}>
        <div className={s.frame} style={{ transform: `scale(${scale})` }}>
          <div className={s.screenBox}>
            <div className={s.scroller}>
              <DemoPhone
                who={who}
                letters={letters}
                now={now}
                api={apis[who]}
                path={paths[who]}
                setPath={setPathFor[who]}
              />
            </div>
          </div>
        </div>
      </div>
      <p className={`type-body-sm ${s.hint}`} aria-live="polite">
        {hint(who)}
      </p>
    </figure>
  );

  // Dimmed + not clickable while it's the other person's turn.
  const wrap = (who: Who) => (
    <div className={locked(who) ? s.dimmed : s.lit} inert={locked(who)}>
      {phone(who)}
    </div>
  );

  return (
    <div className={s.page}>
      <header className={s.header}>
        <div>
          <h1 className="type-heading-lg">Slow Mail • Interactive Demo</h1>
          <p className={`type-body-sm ${s.sub}`}>
            Tom is in Toronto, Maya is in Lisbon. Write her a letter and see how it works.
          </p>
        </div>
        <button type="button" className={`type-label-link ${s.reset}`} onClick={reset}>
          Reset demo
        </button>
      </header>

      {narrow ? (
        <>
          {flying && (
            <div className={s.trackNarrow}>
              <DemoJourney
                letter={lastFlight}
                now={now}
                width={Math.min(360, window.innerWidth - 32)}
                reverse={lastFlight.from === "maya"}
                compact
              />
            </div>
          )}
          {/* Small screens show whichever phone it's currently the visitor's turn on. */}
          <div className={s.phones}>{wrap(focus)}</div>
        </>
      ) : (
        <div className={s.phones}>
          {wrap("tom")}
          <div
            className={s.trackSlot}
            style={{ width: !revealed ? 0 : flying ? TRACK_W : GAP_W }}
            aria-hidden={!flying}
          >
            {lastFlight && (
              <div className={flying ? s.trackOn : s.trackOff}>
                <DemoJourney letter={lastFlight} now={now} width={TRACK_W - 24} reverse={lastFlight.from === "maya"} />
              </div>
            )}
          </div>
          <div
            className={`${s.mayaSlot} ${revealed ? s.mayaIn : ""}`}
            style={{ width: revealed ? FRAME_W * scale + 20 * scale : 0 }}
            inert={!revealed}
          >
            {wrap("maya")}
          </div>
        </div>
      )}
    </div>
  );
}
