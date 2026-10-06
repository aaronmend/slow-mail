// Placeholder data until Supabase is wired up (step 3).
// Shapes mirror the planned tables: profiles, couples, letters (with deliver_at).

export type Person = { name: string; city: string; region: string };

export const me: Person = { name: "Tom", city: "Toronto", region: "Ontario" };
export const partner: Person = { name: "Maya", city: "Lisbon", region: "Portugal" };

export const distanceKm = 5710;

export type LetterStatus = "draft" | "in_transit" | "arrived";

export type Letter = {
  id: string;
  status: LetterStatus;
  from: string;
  to: string;
  fromCity: string;
  toCity: string;
  preview: string;
  body: string;
  meta: string;
  unread?: boolean;
};

const mayaBody = `Dear Tom,

The trams were running late again today, so I walked the long way up the hill and thought about the letters piling up between us. It's strange to know this one won't reach you for another week. By the time you read it the figs at the market will be gone.

I found a bookshop that only sells old maps. I bought one of Toronto from 1962 so I can trace where you walk.

Write back soon (slowly).

Maya`;

export const letters: Letter[] = [
  {
    id: "d1",
    status: "draft",
    from: "Tom",
    to: "Maya",
    fromCity: "Toronto",
    toCity: "Lisbon",
    preview: "Dear Maya, It finally got cold here. I walked past that café",
    body: "Dear Maya,\n\nIt finally got cold here. I walked past that café we went to and they've changed the sign again...",
    meta: "Edited today · not sent",
  },
  {
    id: "d2",
    status: "draft",
    from: "Tom",
    to: "Maya",
    fromCity: "Toronto",
    toCity: "Lisbon",
    preview: "Quick one before bed: I booked the train for the 14th, so",
    body: "Quick one before bed: I booked the train for the 14th, so...",
    meta: "Edited Sep 29 · not sent",
  },
  {
    id: "t1",
    status: "in_transit",
    from: "Tom",
    to: "Maya",
    fromCity: "Toronto",
    toCity: "Lisbon",
    preview: "Toronto → Lisbon",
    body: "",
    meta: "Arrives around Fri, Oct 9",
  },
  {
    id: "a1",
    status: "arrived",
    from: "Maya",
    to: "Tom",
    fromCity: "Lisbon",
    toCity: "Toronto",
    preview: "The trams were running late again today, so I walked the lon",
    body: mayaBody,
    meta: "Arrived Sep 22 · Lisbon",
  },
  {
    id: "a2",
    status: "arrived",
    from: "Maya",
    to: "Tom",
    fromCity: "Porto",
    toCity: "Toronto",
    preview: "Porto is all bridges and steep stairs. I found a bookshop th",
    body: mayaBody,
    meta: "Arrived Sep 8 · Porto",
  },
];

export const newLetters = [
  { id: "n1", sent: "Sent Sep 20 · Lisbon" },
  { id: "n2", sent: "Sent Sep 24 · Lisbon" },
  { id: "n3", sent: "Sent Sep 27 · Lisbon" },
];

export const mayaLetter = mayaBody;
