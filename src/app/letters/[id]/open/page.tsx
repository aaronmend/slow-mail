import { redirect } from "next/navigation";
import { TopBar } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";
import { When } from "@/components/When";
import { formatKm } from "@/lib/delivery";
import { getLetter } from "@/lib/letters";
import { requireSetup } from "@/lib/session";
import { SwipeToOpen } from "./SwipeToOpen";

// 4.4 Swipe to open
export default async function OpenLetter({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await requireSetup();
  const { id } = await params;
  const letter = await getLetter(ctx, id);
  if (!letter || letter.recipient_id !== ctx.userId) redirect("/mailbox");
  if (letter.read_at) redirect(`/letters/${id}`);

  const days = letter.sent_at && letter.deliver_at
    ? Math.max(1, Math.round((Date.parse(letter.deliver_at) - Date.parse(letter.sent_at)) / 86400000))
    : null;

  return (
    <Screen>
      <TopBar title="New letter" back="/mailbox" />
      <SwipeToOpen id={id}>
        <h1 className="type-display-md">A letter from {letter.from_city ?? "afar"}</h1>
        <p className={`type-body-md ${layout.muted}`}>
          From {ctx.partner?.display_name ?? "your partner"} · sent <When iso={letter.sent_at!} />
          {letter.distance_km != null && ` · travelled ${formatKm(letter.distance_km)}`}
          {days != null && !ctx.couple.test_mode && ` over ${days} day${days > 1 ? "s" : ""}`}
          {ctx.couple.test_mode && " · test mode"}
        </p>
      </SwipeToOpen>
    </Screen>
  );
}
