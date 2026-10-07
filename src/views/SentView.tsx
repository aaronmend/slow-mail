import type { ReactNode } from "react";
import { PhotoScreen } from "@/components/Screen";
import { ButtonLink } from "@/components/ui";

// 3.4 On its way
export function SentView({ message, backHref }: { message: ReactNode; backHref: string }) {
  return (
    <PhotoScreen src="/photos/on-its-way.jpg" footer={<ButtonLink variant="light" href={backHref}>Back to mailbox</ButtonLink>}>
      <h1 className="type-display-md">Your letter is on its way!</h1>
      <p className="type-body-md">{message}</p>
    </PhotoScreen>
  );
}
