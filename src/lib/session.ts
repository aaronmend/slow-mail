import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "./supabase/server";
import type { Couple, Profile } from "./supabase/types";

export type Ctx = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string | null;
  email: string | null;
  me: Profile | null;
  partner: Profile | null;
  couple: Couple | null;
};

/** Everything a screen needs to know about who's signed in. Cached per request. */
export const getContext = cache(async (): Promise<Ctx> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = (data?.claims?.sub as string | undefined) ?? null;
  const email = (data?.claims?.email as string | undefined) ?? null;
  if (!userId) return { supabase, userId, email, me: null, partner: null, couple: null };

  const { data: profiles } = await supabase.from("profiles").select("*");
  const me = profiles?.find((p) => p.id === userId) ?? null;
  const partner = profiles?.find((p) => p.id !== userId) ?? null;
  let couple: Couple | null = null;
  if (me?.couple_id) {
    const { data: c } = await supabase.from("couples").select("*").eq("id", me.couple_id).maybeSingle();
    couple = c;
  }
  return { supabase, userId, email, me, partner, couple };
});

/** Where a user should be, given how far through setup they are. */
export function nextStep(ctx: Ctx): string | null {
  if (!ctx.userId) return "/onboarding/email";
  if (!ctx.me?.display_name) return "/onboarding/name";
  if (ctx.me.lat == null) return "/onboarding/location";
  if (!ctx.couple) return "/pair/invite";
  return null;
}

/** Use at the top of screens that need a finished setup (mailbox, settings…). */
export async function requireSetup() {
  const ctx = await getContext();
  const step = nextStep(ctx);
  if (step) redirect(step);
  return ctx as Ctx & { userId: string; me: Profile; couple: Couple };
}

export async function requireUser() {
  const ctx = await getContext();
  if (!ctx.userId) redirect("/onboarding/email");
  return ctx as Ctx & { userId: string };
}

/** Test mode is offered on preview deployments, locally, or to emails listed in TESTER_EMAILS. */
export function canUseTestMode(email: string | null) {
  if (process.env.VERCEL_ENV !== "production") return true;
  const list = (process.env.TESTER_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim());
  return !!email && list.includes(email.toLowerCase());
}

export const firstName = (p: Profile | null, fallback = "your partner") => p?.display_name ?? fallback;
export const place = (p: Profile | null) => (p?.city ? [p.city, p.region || p.country].filter(Boolean).join(", ") : "Not set");
