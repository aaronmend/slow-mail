# Slow Mail

Slow letters for people far apart. Delivery time depends on the real distance between you.

Design source: Figma file `5jHgHdTlYQiM2ebQzYFYRb` (Hi-fi page).

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000/screens to see every screen, numbered to match Figma.

## Where things live

| What | File | Figma equivalent |
| --- | --- | --- |
| Colours, spacing, radii, text styles | `src/styles/tokens.css` | Variables (Slow Mail colours / semantic / layout) and text styles |
| Fonts | `src/app/fonts/` and `src/app/layout.tsx` | Newsreader, Courier Prime |
| UI components | `src/components/ui.tsx` | Hi-fi component library |
| Illustrations (mailbox, envelope, stamp, waiting) | `src/components/illustrations.tsx` | Illustration components |
| Screen shell, paper grain, photo backdrop | `src/components/Screen.tsx` | Paper background, Photo backdrop |
| Placeholder data | `src/lib/mock.ts` | n/a (replaced by Supabase) |

## Changing things later

- **Colour**: edit the primitive in `tokens.css`. Semantic tokens reference primitives, so every screen updates.
- **Accent mode**: add `theme="accent"` to a `<Screen>` (or `data-theme="accent"` on any element).
- **Font**: drop new `.woff2` files in `src/app/fonts/` and update `layout.tsx`. Keep the `--font-newsreader` and `--font-courier-prime` variable names, or rename them in `tokens.css`.
- **Illustrations and animations**: replace the component bodies in `illustrations.tsx`, or the placeholder CSS animations in `write/seal` and `letters/[id]/open`, with Lottie or Rive. Keep the component names.
- **New screen**: add a folder under `src/app/` with a `page.tsx`.
