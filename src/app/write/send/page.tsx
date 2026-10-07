import { redirect } from "next/navigation";
import { ButtonLink, TopBar } from "@/components/ui";
import { Envelope } from "@/components/illustrations";
import { SendButton } from "./SendForm";
import { Screen, layout } from "@/components/Screen";
import { distanceKm, formatKm, formatRange, formatRangeTest } from "@/lib/delivery";
import { getLetter } from "@/lib/letters";
import { requireSetup } from "@/lib/session";

// 3.3 Ready to send
export default async function Send({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const ctx = await requireSetup();
  const { id } = await searchParams;
  const letter = id ? await getLetter(ctx, id) : null;
  if (!letter || letter.status !== "draft") redirect("/mailbox");

  const { me, partner } = ctx;
  const km =
    partner?.lat != null && me.lat != null ? distanceKm({ lat: me.lat, lng: me.lng! }, { lat: partner.lat, lng: partner.lng! }) : null;

  return (
    <Screen
        footer={
          <>
            <SendButton id={letter.id} />
            <ButtonLink variant="secondary" href={`/write?id=${letter.id}`}>
              Keep editing
            </ButtonLink>
          </>
        }
      >
        <TopBar title="Ready to send?" back={`/write?id=${letter.id}`} />
        <div className={layout.center}>
          <Envelope width={240} />
        </div>
        <div className={layout.stackSm}>
          {km != null ? (
            <>
              <h1 className="type-heading-md">
                Arrives in {ctx.couple.test_mode ? `${formatRangeTest(km)} (test mode)` : formatRange(km)}
              </h1>
              <p className={`type-body-sm ${layout.muted}`}>
                {me.city} → {partner!.city} · {formatKm(km)}
              </p>
            </>
          ) : (
            <>
              <h1 className="type-heading-md">Waiting at the post office</h1>
              <p className={`type-body-sm ${layout.muted}`}>
                Your letter will start its journey as soon as {partner?.display_name ?? "your partner"} joins.
              </p>
            </>
          )}
        </div>
        <p className="type-body-md">Once it&apos;s in the mail, it can&apos;t be cancelled.</p>
    </Screen>
  );
}
