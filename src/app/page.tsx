import { redirect } from "next/navigation";
import { ButtonLink, TextButton } from "@/components/ui";
import { PhotoScreen } from "@/components/Screen";
import { getContext } from "@/lib/session";

// 1.1 Welcome
export default async function Welcome() {
  const { userId } = await getContext();
  if (userId) redirect("/start");

  return (
    <PhotoScreen
      src="/photos/welcome.jpg"
      footer={
        <>
          <ButtonLink variant="light" href="/onboarding/email">
            Get started
          </ButtonLink>
          <ButtonLink variant="ghostLight" href="/pair/join">
            I have an invite code
          </ButtonLink>
          <TextButton href="/onboarding/email?returning=1">
            <span style={{ color: "var(--text-on-inverse)" }}>Already have an account? Sign in</span>
          </TextButton>
        </>
      }
    >
      <p className="type-label-section">Slow Mail</p>
      <h1 className="type-display-lg">Slow mail for people far apart.</h1>
      <p className="type-body-lg">Letters that deliver in real time based on your location.</p>
    </PhotoScreen>
  );
}
