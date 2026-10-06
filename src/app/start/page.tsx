import { redirect } from "next/navigation";
import { getContext, nextStep } from "@/lib/session";

// Router: sends a signed-in user to the right step of setup, or to their mailbox.
export default async function Start() {
  const ctx = await getContext();
  const step = nextStep(ctx);
  if (step) redirect(step);
  redirect(ctx.partner ? "/mailbox" : "/pair/waiting");
}
