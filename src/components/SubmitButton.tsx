"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { Button } from "./ui";
import s from "./ui.module.css";

/** Primary button that shows a pending state while its form submits. */
export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  disabled,
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "secondary" | "destructive";
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={disabled || pending} aria-busy={pending}>
      {pending ? (pendingLabel ?? "One moment…") : children}
    </Button>
  );
}

/** Round → button (Figma: Next button) as a form submit. */
export function NextSubmit({ label = "Next" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={s.nextButton} aria-label={label} disabled={pending} aria-busy={pending}>
      {pending ? "…" : "→"}
    </button>
  );
}
