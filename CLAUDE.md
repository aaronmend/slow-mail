@AGENTS.md

# Slow Mail project rules

- A portfolio demo lives at `/demo` (both phones side by side, no sign-in, simulated fast delivery, data only in the browser). It must be built from the same components and screens as the real app. **Whenever the real app changes (screens, copy, styles, animations, delivery maths), update `/demo` in the same change** so the two never drift apart.
- Design tokens in `src/styles/tokens.css` mirror the Figma variables (file `5jHgHdTlYQiM2ebQzYFYRb`). Accent mode is the default.
- Database changes go in `supabase/migrations/` as numbered SQL files.
