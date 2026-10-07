import { requireUser } from "@/lib/session";
import { NameForm } from "./NameForm";

// 1.4 Name
export default async function Name() {
  const { me } = await requireUser();
  return <NameForm initial={me?.display_name ?? ""} />;
}
