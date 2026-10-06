import { requireSetup } from "@/lib/session";
import { DeleteForm } from "./DeleteForm";

// 5.4 Delete account
export default async function DeleteAccount() {
  const { partner } = await requireSetup();
  return <DeleteForm partner={partner?.display_name ?? null} />;
}
