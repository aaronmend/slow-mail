import { ButtonLink } from "@/components/ui";
import { PhotoScreen } from "@/components/Screen";
import { distanceKm, me, partner } from "@/lib/mock";

// 2.4 Connected
export default function Connected() {
  return (
    <PhotoScreen src="/photos/connected.jpg" footer={<ButtonLink variant="light" href="/mailbox">Go to your mailbox</ButtonLink>}>
      <h1 className="type-display-md">You&apos;re connected!</h1>
      <p className="type-heading-sm">
        {me.city} &amp; {partner.city} · {distanceKm.toLocaleString("en-CA")} km
      </p>
      <p className="type-body-md">A letter between you takes about 7–10 days to arrive.</p>
    </PhotoScreen>
  );
}
