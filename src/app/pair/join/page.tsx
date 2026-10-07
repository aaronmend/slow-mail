import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getContext } from "@/lib/session";
import { JoinForm } from "./JoinForm";

// 2.3 Enter code (also the landing page for invite links: /pair/join?code=XXXXXX)
export default async function Join({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const ctx = await getContext();
  if (ctx.partner) redirect("/mailbox");
  const { code } = await searchParams;
  const initial = (code ?? (await cookies()).get("sm_join")?.value ?? "").toUpperCase().slice(0, 6);
  return <JoinForm initial={initial} signedIn={!!ctx.userId} />;
}
