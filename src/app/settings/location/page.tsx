import { redirect } from "next/navigation";
import { place, requireSetup } from "@/lib/session";
import { EditLocation } from "./EditLocation";

// 5.2 Edit location (+ 5.3 Confirm change for both)
export default async function Page({ searchParams }: { searchParams: Promise<{ who?: string }> }) {
  const { me, partner } = await requireSetup();
  const who = (await searchParams).who === "partner" ? "partner" : "me";
  if (who === "partner" && !partner) redirect("/settings");
  const target = who === "me" ? me : partner!;
  return (
    <EditLocation
      who={who}
      name={target.display_name ?? "your partner"}
      otherName={(who === "me" ? partner?.display_name : me.display_name) ?? null}
      current={place(target)}
    />
  );
}
