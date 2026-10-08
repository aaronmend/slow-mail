# Slow Mail

Slow letters for people far apart. Delivery time depends on the real distance between you.

Design source: Figma file `5jHgHdTlYQiM2ebQzYFYRb` (Hi-fi page).

## Run it

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` first. Each screen's file starts with a comment naming its Figma frame (e.g. `// 4.5 Reading`).

## Where things live

| What | File | Figma equivalent |
| --- | --- | --- |
| Colours, spacing, radii, text styles | `src/styles/tokens.css` | Variables (Slow Mail colours / semantic / layout) and text styles |
| Fonts | `src/app/fonts/` and `src/app/layout.tsx` | Newsreader, Courier Prime |
| UI components | `src/components/ui.tsx` | Hi-fi component library |
| Illustrations (mailbox, envelope, stamp, waiting) | `src/components/illustrations.tsx` | Illustration components |
| Screen shell, paper grain, photo backdrop | `src/components/Screen.tsx` | Paper background, Photo backdrop |
| Who's signed in, setup steps | `src/lib/session.ts` | n/a |
| Everything that changes data (sign in, send, pair…) | `src/app/actions.ts` | n/a |
| Delivery speed maths | `src/lib/delivery.ts` and `public.delivery_hours` in the database | n/a |
| Database setup | `supabase/migrations/` (run in order in Supabase's SQL Editor) | n/a |
| Journey map (3.4 + tap a letter in transit) | `src/components/JourneyMap.tsx`, `JourneyPopup.tsx`, `journey.module.css` | n/a |
| Notification emails (wording, colours) | `src/emails/emails.config.ts`, preview at `/emails` | n/a |
| Portfolio demo | `src/demo/` + `/demo` (uses the same `src/views/` screens) | n/a |

## Changing things later

- **Colour**: edit the primitive in `tokens.css`. Semantic tokens reference primitives, so every screen updates.
- **Accent / Ink mode**: Accent (red buttons, labels, links) is the default, matching Figma. Add `theme="ink"` to a `<Screen>` (or `data-theme="ink"` on any element) for the black version.
- **Font**: drop new `.woff2` files in `src/app/fonts/` and update `layout.tsx`. Keep the `--font-newsreader` and `--font-courier-prime` variable names, or rename them in `tokens.css`.
- **Illustrations and animations**: replace the component bodies in `illustrations.tsx`, or the placeholder CSS animations in `write/seal` and `letters/[id]/open`, with Lottie or Rive. Keep the component names.
- **New screen**: add a folder under `src/app/` with a `page.tsx`.

## How delivery time works

Speed is **25.65 km/h in a straight line**: the average of Canada Post's Tracked Packet – International delivery standards from Toronto (41 destinations, business days converted to calendar days). Each letter gets that time plus or minus up to 24 hours (whole hours), with a minimum of 24 hours. The database decides the arrival time when a letter is sent, so it can't be changed from the browser. Letters stay invisible to the recipient until they arrive.

## Journey map

Senders see their letter travel: on 3.4 "On its way" and by tapping a letter in transit (recipients never see letters before they arrive). The map is drawn as SVG from a free world outline (Natural Earth via `world-atlas`) with `d3-geo`. No map service or API key is involved. It crops to the two cities, draws the straight-line route, and places the envelope by how much of the travel time has passed. Each letter saves its start and end coordinates when sent (`supabase/migrations/0007_letter_route.sql`), so moving later doesn't redraw old routes. Colours are in `journey.module.css`; to use an illustrated map later, replace the land layers in `JourneyMap.tsx`.

## Notification emails

Every 5 minutes Supabase (pg_cron) calls `/api/cron/notify`, which emails "a letter has arrived" and "your partner joined" through Resend. Edit wording and colours in `src/emails/emails.config.ts` and check them at `/emails`. Vercel needs `CRON_SECRET` (same value as the `cron_secret` in Supabase Vault), `RESEND_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.
