import { requireUser } from "@/lib/session";
import { LocationStep } from "./LocationStep";

// 1.5 Location
export default async function Location() {
  await requireUser();
  return <LocationStep />;
}
