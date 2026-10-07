import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui";
import { PhotoScreen } from "@/components/Screen";
import { distanceKm, formatKm, formatRange } from "@/lib/delivery";
import { requireSetup } from "@/lib/session";

// 2.4 Connected
export default async function Connected() {
  const { me, partner } = await requireSetup();
  if (!partner) redirect("/pair/waiting");
  const km = me.lat != null && partner.lat != null ? distanceKm({ lat: me.lat, lng: me.lng! }, { lat: partner.lat, lng: partner.lng! }) : null;

  return (
    <PhotoScreen src="/photos/connected.jpg" footer={<ButtonLink variant="light" href="/mailbox">Go to your mailbox</ButtonLink>}>
      <h1 className="type-display-md">You&apos;re connected!</h1>
      <p className="type-heading-sm">
        {me.city} &amp; {partner.city ?? "…"}
        {km != null && ` · ${formatKm(km)}`}
      </p>
      <p className="type-body-md">
        {km != null
          ? `A letter between you takes about ${formatRange(km)} to arrive.`
          : `Once ${partner.display_name ?? "your partner"} sets their city, we'll work out how long letters take.`}
      </p>
    </PhotoScreen>
  );
}
