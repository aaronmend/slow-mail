"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Place } from "@/app/api/places/route";
import { saveLocation } from "@/app/actions";
import { CitySearch, placeLabel } from "@/components/CitySearch";
import { Button, FormError, Sheet, TopBar } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

export function EditLocation({
  who,
  name,
  otherName,
  current,
}: {
  who: "me" | "partner";
  name: string;
  otherName: string | null;
  current: string;
}) {
  const router = useRouter();
  const self = who === "me";
  const [selected, setSelected] = useState<Place | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const confirm = () =>
    start(async () => {
      const r = await saveLocation(who, selected!);
      if (r?.error) {
        setError(r.error);
        setConfirming(false);
        return;
      }
      router.push("/settings");
    });

  return (
    <Screen
      footer={
        <Button disabled={!selected} onClick={() => (otherName ? setConfirming(true) : confirm())}>
          Continue
        </Button>
      }
    >
      <TopBar title={self ? "Your location" : `${name}'s location`} back="/settings" />
      <h1 className="type-display-md">{self ? "Where are you writing from now?" : `Where is ${name} writing from now?`}</h1>
      <p className={`type-body-md ${layout.muted}`}>Search for the city {self ? "you live" : "they live"} in.</p>
      <CitySearch selected={selected} onSelect={setSelected} />
      <FormError message={error} />

      {confirming && selected && (
        <Sheet onClose={() => setConfirming(false)} labelledBy="confirm-title">
          <h2 id="confirm-title" className="type-heading-lg">
            Update {self ? "your" : `${name}'s`} location for both of you?
          </h2>
          <p className="type-body-md">
            You&apos;re changing {self ? "your" : `${name}'s`} city from {current} to {placeLabel(selected)}. This is a
            shared setting, so {self ? otherName : name} will see the change too.
          </p>
          <div className={layout.stackSm}>
            <p className={`type-body-sm ${layout.muted}`}>
              New letters will be marked to/from {selected.city} and timed using the new distance. Letters already in
              the mail keep their arrival date.
            </p>
            <p className={`type-body-sm ${layout.muted}`}>If either of you moves again, update your locations here.</p>
          </div>
          <Button onClick={confirm} disabled={pending}>
            {pending ? "Updating…" : "Update for both of us"}
          </Button>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </Sheet>
      )}
    </Screen>
  );
}
