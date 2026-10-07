import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ButtonLink, FormError, StepHeader, TextButton } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";
import { getContext } from "@/lib/session";

// 1.3 Check inbox
export default async function CheckInbox({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { userId } = await getContext();
  if (userId) redirect("/start");
  const { error } = await searchParams;
  const email = (await cookies()).get("sm_email")?.value;

  return (
    <Screen
      footer={
        <>
          <ButtonLink variant="secondary" href="mailto:">
            Open email app
          </ButtonLink>
          <TextButton href="/onboarding/email">Didn&apos;t get it? Resend link</TextButton>
        </>
      }
    >
      <StepHeader glyph="✉" step={2} />
      <h1 className="type-display-md">Check your inbox</h1>
      <p className={`type-body-md ${layout.muted}`}>
        We sent a link to {email ?? "your email"}. Open it on this device to continue.
      </p>
      {error && <FormError message="That link has expired or was already used. Send yourself a new one." />}
    </Screen>
  );
}
