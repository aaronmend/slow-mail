import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { brand, letterArrived, partnerJoined } from "@/emails/emails.config";
import { renderEmail } from "@/emails/layout";
import { distanceKm, formatRange } from "@/lib/delivery";
import { SUPABASE_URL } from "@/lib/supabase/env";

// Called every few minutes by Supabase (pg_cron). Sends:
//   1. "A letter has arrived" to recipients whose letter just landed (if they have emails on)
//   2. "Your partner joined" to whoever made the invite
// Needs these Vercel environment variables:
//   CRON_SECRET                — shared with the Supabase schedule
//   RESEND_API_KEY             — a Resend API key with sending access
//   SUPABASE_SERVICE_ROLE_KEY  — Supabase secret key (server only, never in the browser)

export const dynamic = "force-dynamic";

async function send(to: string, email: ReturnType<typeof renderEmail>) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: brand.from, to, subject: email.subject, html: email.html, text: email.text }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!serviceKey || !process.env.RESEND_API_KEY) {
    return NextResponse.json({ ok: false, error: "missing SUPABASE_SERVICE_ROLE_KEY or RESEND_API_KEY" }, { status: 500 });
  }

  const db = createClient(SUPABASE_URL, serviceKey, { auth: { persistSession: false } });
  const emailOf = async (id: string) => (await db.auth.admin.getUserById(id)).data.user?.email ?? null;
  const profileOf = async (id: string) =>
    (await db.from("profiles").select("display_name, city, lat, lng, notify_email").eq("id", id).maybeSingle()).data as {
      display_name: string | null;
      city: string | null;
      lat: number | null;
      lng: number | null;
      notify_email: boolean;
    } | null;

  const sent = { arrivals: 0, joins: 0, skipped: 0, errors: [] as string[] };

  // 1. Letters that have arrived
  const { data: arrivals, error: e1 } = await db.rpc("claim_arrival_notifications", { p_limit: 50 });
  if (e1) sent.errors.push(e1.message);
  for (const a of (arrivals ?? []) as {
    recipient_id: string;
    sender_id: string;
    from_city: string | null;
    distance_km: number | null;
    sent_at: string;
    deliver_at: string;
  }[]) {
    try {
      const [to, from] = await Promise.all([profileOf(a.recipient_id), profileOf(a.sender_id)]);
      const address = to?.notify_email ? await emailOf(a.recipient_id) : null;
      if (!address) {
        sent.skipped++;
        continue;
      }
      const days = Math.max(1, Math.round((Date.parse(a.deliver_at) - Date.parse(a.sent_at)) / 86_400_000));
      await send(
        address,
        renderEmail(
          letterArrived({
            toName: to?.display_name ?? "there",
            fromName: from?.display_name ?? "Your partner",
            fromCity: a.from_city ?? from?.city ?? "far away",
            km: a.distance_km ?? 0,
            days,
          }),
        ),
      );
      sent.arrivals++;
    } catch (err) {
      sent.errors.push(String(err));
    }
  }

  // 2. Partners who just joined
  const { data: joins, error: e2 } = await db.rpc("claim_join_notifications", { p_limit: 50 });
  if (e2) sent.errors.push(e2.message);
  for (const j of (joins ?? []) as { inviter_id: string; joiner_id: string | null }[]) {
    try {
      if (!j.joiner_id) continue;
      const [me, partner] = await Promise.all([profileOf(j.inviter_id), profileOf(j.joiner_id)]);
      const address = me?.notify_email ? await emailOf(j.inviter_id) : null;
      if (!address) {
        sent.skipped++;
        continue;
      }
      const km =
        me?.lat != null && partner?.lat != null
          ? Math.round(distanceKm({ lat: me.lat, lng: me.lng! }, { lat: partner.lat, lng: partner.lng! }))
          : null;
      await send(
        address,
        renderEmail(
          partnerJoined({
            toName: me?.display_name ?? "there",
            partnerName: partner?.display_name ?? "Your partner",
            partnerCity: partner?.city ?? "",
            km,
            daysEstimate: km ? formatRange(km) : null,
          }),
        ),
      );
      sent.joins++;
    } catch (err) {
      sent.errors.push(String(err));
    }
  }

  return NextResponse.json({ ok: sent.errors.length === 0, ...sent });
}
