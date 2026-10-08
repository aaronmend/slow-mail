"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppApi } from "@/components/AppEnv";
import { DemoJourney } from "./DemoJourney";
import { DemoPhone } from "./DemoPhone";
import { KM, MAYA_REPLIES, PEOPLE, demoNow, demoSpan, hoursMs, newId, resetDemoClock, other, realDeliveryHours, seedLetters, type DemoLetter, type Who } from "./data";
import s from "./demo.module.css";

const FRAME_W = 390;
const FRAME_H = 844;
/** Space between the phones while the first letter travels (the journey animation lives here). */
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
  const [active, setActive] = useState<Who>("tom");
  const replied = useRef(new Set<string>());
  // The first letter Tom sends starts the reveal: Maya's phone slides in while it travels.
  const [firstSendId, setFirstSendId] = useState<string | null>(null);
  const { scale, narrow } = useScale();

  const reset = useCallback(() => {
    replied.current = new Set();
    resetDemoClock();
    setLetters(seedLetters());
    setPaths({ tom: "/mailbox", maya: "/mailbox" });
    setActive("tom");
    setFirstSendId(null);
    setNow(demoNow());
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(demoNow()), 500);
    return () => clearInterval(t);
  }, []);

  // Maya writes back on her own: a few seconds after she reads Tom's letter,
  // or 25 s after it lands if the visitor never opens her phone.
  useEffect(() => {
    for (const l of letters) {
      if (l.seed || l.from !== "tom" || l.status !== "sent" || !l.deliverAt || l.deliverAt > now) continue;
      if (replied.current.has(l.id)) continue;
      const ready = (l.readAt && now - l.readAt > demoSpan(4000)) || now - l.deliverAt > demoSpan(25000);
      if (!ready) continue;
      replied.current.add(l.id);
      const hours = realDeliveryHours(KM);
      const body = MAYA_REPLIES[(replied.current.size - 1) % MAYA_REPLIES.length];
      setLetters((prev) => [
        ...prev,
        {
          id: newId(),
          from: "maya",
          to: "tom",
          body,
          status: "sent",
          createdAt: now,
          updatedAt: now,
          sentAt: now,
          deliverAt: now + hoursMs(hours),
          realHours: hours,
        },
      ]);
    }
  }, [now, letters]);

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
        if (who === "tom") setFirstSendId((cur) => cur ?? id);
        setLetters((prev) =>
          prev.map((l) =>
            l.id === id ? { ...l, status: "sent", sentAt: t, updatedAt: t, deliverAt: t + hoursMs(hours), realHours: hours } : l,
          ),
        );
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

  const unreadFor = (who: Who) =>
    letters.filter((l) => l.to === who && l.status === "sent" && l.deliverAt! <= now && !l.readAt).length;
  const inTransitFrom = (who: Who) => letters.filter((l) => l.from === who && l.status === "sent" && l.deliverAt! > now);

  const hint = (who: Who) => {
    const p = PEOPLE[who];
    const o = PEOPLE[other(who)];
    if (/^\/letters\/[^/]+\/open$/.test(paths[who])) return "Drag the knob to tear it open";
    if (unreadFor(who) > 0 && paths[who] === "/mailbox") return "New mail. Tap the mailbox ↑";
    if (inTransitFrom(who).length > 0)
      return paths[who] === "/mailbox"
        ? "Tap the letter in transit to see where it is"
        : `On its way to ${o.city}. Watch ${o.name}'s phone`;
    if (inTransitFrom(other(who)).length > 0) return `A letter from ${o.name} is in the mail`;
    if (paths[who].startsWith("/write")) return "Write anything, then seal and send";
    return who === "tom" ? `Write ${o.name} a letter ↓` : `${p.name} is waiting for mail`;
  };

  // solo → journey (Maya slides in, Tom dims, the letter travels between them) → duo
  const firstLetter = letters.find((l) => l.id === firstSendId && l.status === "sent");
  const stage: "solo" | "journey" | "duo" = !firstLetter
    ? "solo"
    : firstLetter.deliverAt! > now
      ? "journey"
      : "duo";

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

  return (
    <div className={s.page}>
      <header className={s.header}>
        <div>
          <p className={`type-label-section ${s.kicker}`}>Slow Mail · interactive demo</p>
          <h1 className="type-heading-lg">Two people, two phones, {Math.round(KM).toLocaleString("en-CA")} km apart.</h1>
          <p className={`type-body-sm ${s.sub}`}>
            Tom is in Toronto, Maya is in Lisbon. Write her a letter and follow it across the Atlantic.
          </p>
        </div>
        <button type="button" className={`type-label-link ${s.reset}`} onClick={reset}>
          Reset demo
        </button>
      </header>

      {narrow && stage === "duo" && (
        <div className={s.tabs} role="tablist" aria-label="Choose a phone">
          {(["tom", "maya"] as Who[]).map((w) => (
            <button
              key={w}
              role="tab"
              aria-selected={active === w}
              className={`type-label-button ${s.tab} ${active === w ? s.tabOn : ""}`}
              onClick={() => setActive(w)}
            >
              {PEOPLE[w].name}
              {unreadFor(w) > 0 && <span className={s.dot} aria-label="new mail" />}
            </button>
          ))}
        </div>
      )}

      {narrow ? (
        <>
          {stage === "journey" && firstLetter && (
            <div className={s.trackNarrow}>
              <DemoJourney letter={firstLetter} now={now} width={Math.min(360, window.innerWidth - 32)} compact />
            </div>
          )}
          <div className={s.phones}>
            <div className={stage === "journey" ? s.dimmed : s.lit}>{phone(stage === "duo" ? active : "tom")}</div>
          </div>
        </>
      ) : (
        <div className={s.phones} data-stage={stage}>
          <div className={stage === "journey" ? s.dimmed : s.lit} inert={stage === "journey"}>
            {phone("tom")}
          </div>
          <div
            className={s.trackSlot}
            style={{ width: stage === "solo" ? 0 : stage === "journey" ? TRACK_W : GAP_W }}
            aria-hidden={stage !== "journey"}
          >
            {firstLetter && (
              <div className={stage === "journey" ? s.trackOn : s.trackOff}>
                <DemoJourney letter={firstLetter} now={now} width={TRACK_W - 24} />
              </div>
            )}
          </div>
          <div
            className={`${s.mayaSlot} ${stage === "solo" ? "" : s.mayaIn}`}
            style={{ width: stage === "solo" ? 0 : FRAME_W * scale + 20 * scale }}
            inert={stage === "solo"}
          >
            {phone("maya")}
          </div>
        </div>
      )}
    </div>
  );
}
