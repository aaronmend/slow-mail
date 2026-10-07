"use client";

import { useOptimistic, useTransition } from "react";
import { setTestMode } from "@/app/actions";
import { SettingsRow } from "@/components/ui";

export function TestModeRow({ on }: { on: boolean }) {
  const [value, setValue] = useOptimistic(on);
  const [, start] = useTransition();
  return (
    <SettingsRow
      label="Test mode (for both of you)"
      value="Letters take minutes instead of days"
      action={value ? "On" : "Off"}
      onClick={() =>
        start(async () => {
          setValue(!value);
          await setTestMode(!value);
        })
      }
    />
  );
}
