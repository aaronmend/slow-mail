// Demo data model. Everything lives in the visitor's browser — nothing touches Supabase.
import { KM_PER_HOUR, JITTER_HOURS, MIN_HOURS, distanceKm } from "@/lib/delivery";

export type Who = "tom" | "maya";

export type DemoPerson = { id: Who; name: string; city: string; region: string; country: string; lat: number; lng: number };

export const PEOPLE: Record<Who, DemoPerson> = {
  tom: { id: "tom", name: "Tom", city: "Toronto", region: "Ontario", country: "Canada", lat: 43.65, lng: -79.38 },
  maya: { id: "maya", name: "Maya", city: "Lisbon", region: "Portugal", country: "Portugal", lat: 38.72, lng: -9.14 },
};

export const other = (w: Who): Who => (w === "tom" ? "maya" : "tom");
export const KM = distanceKm(PEOPLE.tom, PEOPLE.maya);

/** In the demo one day passes in this many seconds (Toronto → Lisbon ≈ 9 days ≈ 15 s). */
export const DEMO_SECONDS_PER_DAY = 1.6;

// The demo runs on its own fast calendar, so every screen can show real dates and
// day counts ("Arrives around Fri, Oct 17") exactly like the app, just sooner.
const SPEED = 86_400 / DEMO_SECONDS_PER_DAY;
let realStart = Date.now();
let demoStart = realStart;
/** Current time on the demo calendar (ms). */
export const demoNow = () => demoStart + (Date.now() - realStart) * SPEED;
export function resetDemoClock() {
  realStart = Date.now();
  demoStart = realStart;
}
/** Converts a real-world wait (ms on the visitor's watch) to demo-calendar ms. */
export const demoSpan = (realMs: number) => realMs * SPEED;

export type DemoLetter = {
  id: string;
  from: Who;
  to: Who;
  body: string;
  status: "draft" | "sent";
  createdAt: number;
  updatedAt: number;
  sentAt?: number;
  deliverAt?: number;
  readAt?: number;
  /** Real-world travel time this letter "would" have taken, in hours. */
  realHours?: number;
  /** Pre-filled history (Maya never auto-replies to these). */
  seed?: boolean;
};

/** Same rule as the database (public.delivery_hours): distance ÷ 25.65 km/h, ±24 h, minimum 24 h. */
export function realDeliveryHours(km: number) {
  const jitter = Math.floor(Math.random() * (2 * JITTER_HOURS + 1)) - JITTER_HOURS;
  return Math.max(MIN_HOURS, Math.round(km / KM_PER_HOUR) + jitter);
}

export const hoursMs = (hours: number) => hours * 3_600_000;

let n = 0;
export const newId = () => `d${Date.now().toString(36)}${(n++).toString(36)}`;

const DAY = 86_400_000;

export function seedLetters(now = demoNow()): DemoLetter[] {
  const sent = (from: Who, body: string, daysAgoSent: number, travelDays: number, read: boolean, extra = 0): DemoLetter => {
    const sentAt = now - daysAgoSent * DAY;
    const deliverAt = sentAt + travelDays * DAY - extra;
    return {
      id: newId(),
      from,
      to: other(from),
      body,
      status: "sent",
      createdAt: sentAt,
      updatedAt: sentAt,
      sentAt,
      deliverAt,
      readAt: read ? deliverAt + 3_600_000 : undefined,
      realHours: travelDays * 24,
      seed: true,
    };
  };

  return [
    sent(
      "maya",
      `Dear Tom,

Porto is all bridges and steep stairs. I found a bookshop that only sells old maps, and I bought one of Toronto from 1962 so I can trace where you walk.

It's strange to write something you won't read for over a week. It makes me choose my words more carefully.

Maya`,
      30,
      9,
      true,
    ),
    sent(
      "tom",
      `Dear Maya,

It finally got cold here. I walked past the café we went to and they've changed the sign again. I'm keeping a list of things to show you when you visit. It's getting long.

Tom`,
      20,
      8,
      true,
    ),
    // Arrived just now and unopened, so Tom's flag is up the moment the demo loads.
    sent(
      "maya",
      `Dear Tom,

The trams were running late again today, so I walked the long way up the hill and thought about the letters piling up between us.

By the time you read this the figs at the market will be gone. I'll save you a description instead: dark purple, split open, sweeter than they look.

Write back soon (slowly).

Maya`,
      9,
      9,
      false,
      60_000,
    ),
  ];
}

export const MAYA_REPLIES = [
  `Dear Tom,

Your letter came this morning. I read it twice on the balcony before work, then once more on the tram.

I like that it took nine days. It felt like it had been somewhere.

Maya`,
  `Tom,

Another one! I'm keeping them in the tin from the bakery downstairs. It's nearly full, which means you owe me a bigger tin.

Maya`,
  `Dear Tom,

It rained all afternoon here, the warm kind. I sat by the window and thought about how this letter is already on its way to you while I'm still writing it, in a way.

See you in nine days.

Maya`,
];
