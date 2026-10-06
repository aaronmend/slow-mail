// The project URL and publishable key are designed to be public (they ship to every
// browser), so they're kept here as a fallback in case the Vercel environment
// variables are missing or named differently. Data is protected by row level security.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://gpjokhudtjydemydyrro.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_GRMPFpycQlVYu81DdWPHRg_-NRfBxH4";
