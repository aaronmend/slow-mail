import type { ReactNode } from "react";
import { JourneyMap, type Journey } from "@/components/JourneyMap";
import { PhotoScreen } from "@/components/Screen";
import { ButtonLink } from "@/components/ui";
import j from "@/components/journey.module.css";

// 3.4 On its way — with the journey map (sender only)
export function SentView({
  message,
  backHref,
  journey,
  now,
}: {
  message: ReactNode;
  backHref: string;
  journey?: Journey | null;
  /** Demo clock; the real app uses the device clock. */
  now?: number;
}) {
  return (
    <PhotoScreen src="/photos/on-its-way.jpg" footer={<ButtonLink variant="light" href={backHref}>Back to mailbox</ButtonLink>}>
      <h1 className="type-display-md">Your letter is on its way!</h1>
      <p className="type-body-md">{message}</p>
      {journey && (
        <>
          <JourneyMap journey={journey} now={now} height={220} className={j.onPhoto} />
          <p className={`type-label-meta ${j.photoCaption}`}>Tap it in your mailbox to check on it any time</p>
        </>
      )}
    </PhotoScreen>
  );
}
