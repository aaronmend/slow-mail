import { redirect } from "next/navigation";
import { getContext } from "@/lib/session";
import { EmailForm } from "./EmailForm";

// 1.2 Email — magic-link sign-in
export default async function Email({ searchParams }: { searchParams: Promise<{ returning?: string }> }) {
  const { userId } = await getContext();
  if (userId) redirect("/start");
  const returning = (await searchParams).returning === "1";
  return <EmailForm returning={returning} />;
}
