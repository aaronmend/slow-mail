import { ButtonLink, TopBar } from "@/components/ui";
import { Envelope } from "@/components/illustrations";
import { Screen, layout } from "@/components/Screen";
import { distanceKm, me, partner } from "@/lib/mock";

// 3.3 Ready to send
export default function Send() {
  return (
    <Screen
      footer={
        <>
          <ButtonLink href="/write/sent">Send it</ButtonLink>
          <ButtonLink variant="secondary" href="/write">
            Keep editing
          </ButtonLink>
        </>
      }
    >
      <TopBar title="Ready to send?" back="/write" />
      <div className={layout.center}>
        <Envelope width={240} />
      </div>
      <div className={layout.stackSm}>
        <h1 className="type-heading-md">Arrives in 7–9 days</h1>
        <p className={`type-body-sm ${layout.muted}`}>
          {me.city} → {partner.city} · {distanceKm.toLocaleString("en-CA")} km · around Fri, Oct 9
        </p>
      </div>
      <p className="type-body-md">Once it&apos;s in the mail, it can&apos;t be cancelled.</p>
    </Screen>
  );
}
