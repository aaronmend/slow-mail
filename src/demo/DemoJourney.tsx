"use client";

// Demo only: the first letter's trip, drawn between Tom's and Maya's phones while Maya's slides in.
import { formatKm } from "@/lib/delivery";
import { KM, PEOPLE, type DemoLetter } from "./data";
import s from "./demo.module.css";

export function DemoJourney({
  letter,
  now,
  width,
  reverse = false,
  compact = false,
}: {
  letter: DemoLetter;
  now: number;
  width: number;
  /** Maya → Tom: travel right to left. */
  reverse?: boolean;
  compact?: boolean;
}) {
  const total = letter.deliverAt! - letter.sentAt!;
  const p = total > 0 ? Math.min(1, Math.max(0, (now - letter.sentAt!) / total)) : 1;
  const days = Math.max(1, Math.round((letter.realHours ?? 24) / 24));
  const day = Math.min(days, Math.max(1, Math.ceil(p * days)));

  // A gentle arc from the sender's phone to the recipient's (quadratic Bézier).
  const H = compact ? 90 : 150;
  const left = { x: 10, y: H - 18 };
  const right = { x: width - 10, y: H - 18 };
  const P0 = reverse ? right : left;
  const P2 = reverse ? left : right;
  const C = { x: width / 2, y: compact ? -10 : -40 };
  const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
  const q0 = lerp(P0, C, p);
  const q1 = lerp(C, P2, p);
  const here = lerp(q0, q1, p);
  let angle = (Math.atan2(q1.y - q0.y, q1.x - q0.x) * 180) / Math.PI;
  if (angle > 90) angle -= 180; // keep the envelope upright when flying right to left
  if (angle < -90) angle += 180;

  const from = PEOPLE[letter.from];
  const to = PEOPLE[letter.to];

  return (
    <div className={s.journey} style={{ width }}>
      <p className={`type-label-section ${s.journeyKicker}`}>
        {from.city} → {to.city}
      </p>
      <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} aria-hidden="true" className={s.journeySvg}>
        <path d={`M${P0.x} ${P0.y} Q${C.x} ${C.y} ${P2.x} ${P2.y}`} className={s.journeyRoute} />
        <path d={`M${P0.x} ${P0.y} Q${q0.x} ${q0.y} ${here.x} ${here.y}`} className={s.journeyDone} />
        <circle cx={P0.x} cy={P0.y} r={4} className={s.journeyFrom} />
        <circle cx={P2.x} cy={P2.y} r={5} className={s.journeyTo} />
        <g className={s.journeyLetter} style={{ transform: `translate(${here.x}px, ${here.y}px) rotate(${angle}deg)` }}>
          <rect x={-14} y={-9.5} width={28} height={19} rx={2} className={s.journeyEnvelope} />
          <path d="M-14 -9 L0 2 L14 -9" className={s.journeyFlap} />
        </g>
      </svg>
      <p className={compact ? "type-heading-md" : "type-heading-lg"}>
        Day {day} of {days}
      </p>
      <p className={`type-label-meta ${s.journeyMeta}`} aria-live="off">
        {p >= 1 ? "Delivered" : `${formatKm(KM * (1 - p))} to go`}
      </p>
    </div>
  );
}
