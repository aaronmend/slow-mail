import "server-only";
import type { Ctx } from "./session";
import type { Letter } from "./supabase/types";
import type { Journey } from "@/components/JourneyMap";

export async function getMailbox(ctx: Ctx & { userId: string }) {
  const { data } = await ctx.supabase.from("letters").select("*").order("updated_at", { ascending: false });
  const all = (data ?? []) as Letter[];
  const now = Date.now();
  const arrivedFor = (l: Letter) => l.recipient_id === ctx.userId && l.deliver_at && Date.parse(l.deliver_at) <= now;

  const drafts = all.filter((l) => l.sender_id === ctx.userId && l.status === "draft");
  const inTransit = all
    .filter((l) => l.sender_id === ctx.userId && l.status === "sent" && (!l.deliver_at || Date.parse(l.deliver_at) > now))
    .sort((a, b) => Date.parse(a.deliver_at ?? "9999") - Date.parse(b.deliver_at ?? "9999"));
  const arrived = all
    .filter(arrivedFor)
    .sort((a, b) => Date.parse(b.deliver_at!) - Date.parse(a.deliver_at!));
  const unread = arrived.filter((l) => !l.read_at);
  return { drafts, inTransit, arrived, unread };
}

export async function getLetter(ctx: Ctx, id: string) {
  const { data } = await ctx.supabase.from("letters").select("*").eq("id", id).maybeSingle();
  return data as Letter | null;
}

/** Route for the journey map. Uses the coordinates saved when the letter was sent,
 *  falling back to current locations for anything older. */
export function journeyOf(l: Letter, ctx: Ctx): Journey | null {
  if (!l.sent_at || !l.deliver_at) return null;
  const fromLat = l.from_lat ?? ctx.me?.lat;
  const fromLng = l.from_lng ?? ctx.me?.lng;
  const toLat = l.to_lat ?? ctx.partner?.lat;
  const toLng = l.to_lng ?? ctx.partner?.lng;
  if (fromLat == null || fromLng == null || toLat == null || toLng == null) return null;
  return {
    from: { city: l.from_city ?? ctx.me?.city ?? "", lat: fromLat, lng: fromLng },
    to: { city: l.to_city ?? ctx.partner?.city ?? "", lat: toLat, lng: toLng },
    sentAt: Date.parse(l.sent_at),
    deliverAt: Date.parse(l.deliver_at),
  };
}

export { preview } from "./text";
