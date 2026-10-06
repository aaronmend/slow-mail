import { redirect } from "next/navigation";
import { getContext } from "@/lib/session";
import { EmailForm } from "./EmailForm";

// 1.2 Email — magic-link sign-in
export default async function Email() {
  const { userId } = await getContext();
  if (userId) redirect("/start");
  return <EmailForm />;
}
