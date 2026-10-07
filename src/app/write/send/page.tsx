import { redirect } from "next/navigation";
import { distanceKm, formatKm, formatRange } from "@/lib/delivery";
import { getLetter } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import { SendView } from "@/views/SendView";

// 3.3 Ready to send — view shared with /demo
export default async function Send({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const ctx = await requireSetup();
  const { id } = await searchParams;
  const letter = id ? await getLetter(ctx, id) : null;
  if (!letter || letter.status !== "draft") redirect("/mailbox");

  const { me, partner } = ctx;
  const km =
    partner?.lat != null && me.lat != null ? distanceKm({ lat: me.lat, lng: me.lng! }, { lat: partner.lat, lng: partner.lng! }) : null;

  return km != null ? (
    <SendView id={letter.id} heading={`Arrives in ${formatRange(km)}`} sub={`${me.city} → ${partner!.city} · ${formatKm(km)}`} />
  ) : (
    <SendView
      id={letter.id}
      heading="Waiting at the post office"
      sub={`Your letter will start its journey as soon as ${partner?.display_name ?? "your partner"} joins.`}
    />
  );
}
