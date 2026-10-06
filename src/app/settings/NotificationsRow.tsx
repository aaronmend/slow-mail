"use client";

import { useOptimistic, useTransition } from "react";
import { setNotifications } from "@/app/actions";
import { SettingsRow } from "@/components/ui";

export function NotificationsRow({ on }: { on: boolean }) {
  const [value, setValue] = useOptimistic(on);
  const [, start] = useTransition();
  return (
    <SettingsRow
      label="Notifications"
      value="Email me when a letter arrives"
      action={value ? "On" : "Off"}
      onClick={() =>
        start(async () => {
          setValue(!value);
          await setNotifications(!value);
        })
      }
    />
  );
}
