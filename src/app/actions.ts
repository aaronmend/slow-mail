"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getContext, nextStep, requireUser } from "@/lib/session";

export type ActionResult = { error?: string; ok?: boolean; id?: string } | undefined;

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

/* ── 1.2 Email: send magic link ───────────────────────────── */
export async function sendMagicLink(_: ActionResult, form: FormData): Promise<ActionResult> {
  const email = String(form.get("email") ?? "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email address." };
  const { supabase } = await getContext();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${await origin()}/auth/confirm` },
  });
  if (error) return { error: error.message };
  (await cookies()).set("sm_email", email, { maxAge: 60 * 60, httpOnly: true, sameSite: "lax", path: "/" });
  redirect("/onboarding/check-inbox");
}

/* ── 1.4 Name ─────────────────────────────────────────────── */
export async function saveName(_: ActionResult, form: FormData): Promise<ActionResult> {
  const name = String(form.get("name") ?? "").trim().slice(0, 40);
  if (!name) return { error: "Add the name you'd like on your envelopes." };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ display_name: name }).eq("id", userId);
  if (error) return { error: error.message };
  redirect("/onboarding/location");
}

/* ── 1.5 / 5.2 Location ───────────────────────────────────── */
export type PlaceInput = { city: string; region: string; country: string; lat: number; lng: number };

export async function saveLocation(target: "me" | "partner", p: PlaceInput): Promise<ActionResult> {
  const ctx = await requireUser();
  const targetId = target === "me" ? ctx.userId : ctx.partner?.id;
  if (!targetId) return { error: "Your partner hasn't joined yet." };
  const { error } = await ctx.supabase.rpc("update_location", {
    p_target: targetId,
    p_city: p.city,
    p_region: p.region,
    p_country: p.country,
    p_lat: p.lat,
    p_lng: p.lng,
  });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** After the onboarding location step, go to pairing (or join, if they came with a code). */
export async function finishLocationStep() {
  const jar = await cookies();
  const joinCode = jar.get("sm_join")?.value;
  const ctx = await getContext();
  if (ctx.couple && ctx.partner) redirect("/mailbox");
  redirect(joinCode ? `/pair/join?code=${encodeURIComponent(joinCode)}` : "/pair/invite");
}

/* ── 2.3 Join with a code ─────────────────────────────────── */
export async function joinWithCode(_: ActionResult, form: FormData): Promise<ActionResult> {
  const code = String(form.get("code") ?? "").replace(/\s/g, "").toUpperCase();
  if (code.length !== 6) return { error: "Codes are 6 characters." };
  const ctx = await getContext();
  if (!ctx.userId) {
    (await cookies()).set("sm_join", code, { maxAge: 60 * 60 * 24, sameSite: "lax", path: "/" });
    redirect("/onboarding/email");
  }
  const step = nextStep(ctx);
  if (step && step !== "/pair/invite") {
    (await cookies()).set("sm_join", code, { maxAge: 60 * 60 * 24, sameSite: "lax", path: "/" });
    redirect(step);
  }
  const { error } = await ctx.supabase.rpc("join_couple", { p_code: code });
  if (error) {
    const msg = /invalid code/.test(error.message)
      ? "That code doesn't match an invite. Check it with your partner."
      : /already been used/.test(error.message)
        ? "That invite has already been used."
        : /already paired/.test(error.message)
          ? "You're already paired with someone."
          : error.message;
    return { error: msg };
  }
  (await cookies()).delete("sm_join");
  revalidatePath("/", "layout");
  redirect("/pair/connected");
}

/* ── 3.x Letters ──────────────────────────────────────────── */
export async function saveDraft(id: string | null, body: string): Promise<ActionResult> {
  const ctx = await requireUser();
  if (!ctx.couple) return { error: "Invite your partner first." };
  if (id) {
    const { error } = await ctx.supabase.from("letters").update({ body }).eq("id", id);
    if (error) return { error: error.message };
    return { ok: true, id };
  }
  const { data, error } = await ctx.supabase
    .from("letters")
    .insert({ couple_id: ctx.couple.id, body })
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/mailbox");
  return { ok: true, id: data.id };
}

export async function deleteDraft(id: string): Promise<ActionResult> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("letters").delete().eq("id", id).eq("status", "draft");
  if (error) return { error: error.message };
  revalidatePath("/mailbox");
  return { ok: true };
}

export async function sendLetter(id: string, _prev?: ActionResult): Promise<ActionResult> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("send_letter", { p_letter: id });
  if (error) return { error: /empty/.test(error.message) ? "Your letter is empty." : error.message };
  revalidatePath("/mailbox");
  redirect(`/write/sent?id=${id}`);
}

export async function markRead(id: string): Promise<ActionResult> {
  const { supabase } = await requireUser();
  await supabase.rpc("mark_read", { p_letter: id });
  revalidatePath("/mailbox");
  return { ok: true };
}

/* ── Test mode (1 day of travel → 1 minute) ───────────────── */
export async function setTestMode(on: boolean): Promise<ActionResult> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("set_test_mode", { p_on: on });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

/* ── 5.x Settings ─────────────────────────────────────────── */
export async function setNotifications(on: boolean): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ notify_email: on }).eq("id", userId);
  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { ok: true };
}

export async function signOut() {
  const { supabase } = await getContext();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function deleteAccount(_: ActionResult, form: FormData): Promise<ActionResult> {
  if (String(form.get("confirm") ?? "").trim() !== "DELETE") return { error: "Type DELETE to confirm." };
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("delete_account");
  if (error) return { error: error.message };
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
