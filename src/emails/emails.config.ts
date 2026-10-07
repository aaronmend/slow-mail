// ─────────────────────────────────────────────────────────────
// SLOW MAIL EMAILS — edit wording and design here.
// See every email with sample data at /emails (nothing is sent).
//
// • Wording lives inside backticks. `${d.fromName}` slots in the partner's name,
//   `${d.fromCity}` their city, and so on — change the words around them freely.
// • Colours match tokens.css. Email apps can't use CSS variables, so they're
//   written out as hex here.
// • Avoid quoting the letter itself: the surprise is opening it in the app.
// ─────────────────────────────────────────────────────────────

export const brand = {
  /** Who emails come from. Must be on your verified Resend domain. */
  from: "Slow Mail <letters@slowmail.astra-studio.net>",
  /** Where buttons link to. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://slow-mail-rho.vercel.app",

  colors: {
    outside: "#e1d0bb", // background/pale-oak — area around the card
    paper: "#f5ece0", // background/linen — the card
    ink: "#120402", // text/primary
    muted: "#2b2e2d", // text/secondary
    accent: "#cf2815", // accent/default — label + button
    buttonText: "#f5ece0", // text/on-inverse
    rule: "#e1d0bb",
  },
  fonts: {
    // Email apps only reliably show system fonts, so these are close stand-ins
    // for Newsreader and Courier Prime.
    serif: "Georgia, 'Times New Roman', serif",
    mono: "'Courier New', Courier, monospace",
  },
  /** Small print under every email. */
  footer: "You're getting this because you use Slow Mail. Turn these off in Settings → Notifications.",
};

/** One email = these pieces. The shared layout (layout.ts) arranges them. */
export type EmailContent = {
  subject: string;
  /** Preview line shown next to the subject in most inboxes. */
  preheader: string;
  label: string;
  heading: string;
  paragraphs: string[];
  button: { label: string; href: string };
  /** Optional line below the button. */
  note?: string;
};

// ── 1. A letter has arrived ───────────────────────────────────
export type LetterArrivedData = {
  toName: string;
  fromName: string;
  fromCity: string;
  km: number;
  days: number;
};

export function letterArrived(d: LetterArrivedData): EmailContent {
  return {
    subject: `A letter from ${d.fromName} has arrived`,
    preheader: `It travelled ${d.km.toLocaleString("en-CA")} km from ${d.fromCity} to reach you.`,
    label: "New mail",
    heading: `${d.fromName} wrote to you from ${d.fromCity}`,
    paragraphs: [
      `Dear ${d.toName},`,
      `Your letter spent ${d.days} day${d.days === 1 ? "" : "s"} crossing ${d.km.toLocaleString("en-CA")} km. It's waiting in your mailbox, sealed until you open it.`,
    ],
    button: { label: "Open your mailbox", href: `${brand.siteUrl}/mailbox` },
  };
}

// ── 2. Your partner joined ────────────────────────────────────
export type PartnerJoinedData = {
  toName: string;
  partnerName: string;
  partnerCity: string;
  km: number | null;
  daysEstimate: string | null;
};

export function partnerJoined(d: PartnerJoinedData): EmailContent {
  return {
    subject: `${d.partnerName} joined you on Slow Mail`,
    preheader: d.km ? `${d.km.toLocaleString("en-CA")} km apart. Your first letter is ready to send.` : "You're connected.",
    label: "Connected",
    heading: `${d.partnerName} is here`,
    paragraphs: [
      `Dear ${d.toName},`,
      d.km
        ? `${d.partnerName} joined from ${d.partnerCity}, ${d.km.toLocaleString("en-CA")} km away. A letter between you will take about ${d.daysEstimate}.`
        : `${d.partnerName} just accepted your invite.`,
      `Any letters you wrote while waiting are on their way now.`,
    ],
    button: { label: "Write a letter", href: `${brand.siteUrl}/write` },
  };
}

/** Sample data for the /emails preview page. */
export const samples = {
  letterArrived: letterArrived({ toName: "Tom", fromName: "Maya", fromCity: "Lisbon", km: 5726, days: 9 }),
  partnerJoined: partnerJoined({ toName: "Tom", partnerName: "Maya", partnerCity: "Lisbon", km: 5726, daysEstimate: "8–10 days" }),
};
