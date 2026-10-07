import "server-only";
import type { Ctx } from "./session";
import type { Letter } from "./supabase/types";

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

/** First line of a letter for card previews. */
export const preview = (body: string, n = 70) => {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length > n ? `${flat.slice(0, n)}…` : flat || "Empty letter";
};
