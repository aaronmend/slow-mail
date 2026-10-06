"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, ButtonLink, Input, SettingsRow, Sheet, TopBar } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";
import { me, partner } from "@/lib/mock";

// Placeholder results until geocoding (Mapbox / OSM) is wired up
const CITIES = ["Porto, Portugal", "Porto Alegre, Brazil", "Portland, Oregon, USA", "Lisbon, Portugal", "Toronto, Ontario", "Montréal, Québec"];

// 5.2 Edit partner's location  (+ 5.3 Confirm change for both)
function EditLocation() {
  const self = useSearchParams().get("self") === "1";
  const who = self ? me : partner;
  const [query, setQuery] = useState("Porto");
  const [selected, setSelected] = useState<string | null>("Porto, Portugal");
  const [confirming, setConfirming] = useState(false);

  const results = CITIES.filter((c) => c.toLowerCase().startsWith(query.trim().toLowerCase())).slice(0, 3);
  const current = `${who.city}, ${who.region}`;

  return (
    <Screen
      footer={
        <Button disabled={!selected} onClick={() => setConfirming(true)}>
          Continue
        </Button>
      }
    >
      <TopBar title={self ? "Your location" : `${who.name}'s location`} back="/settings" />
      <h1 className="type-display-md">{self ? "Where are you writing from now?" : `Where is ${who.name} writing from now?`}</h1>
      <p className={`type-body-md ${layout.muted}`}>Search for the city {self ? "you live" : "they live"} in.</p>
      <label htmlFor="city" className="visually-hidden">
        City
      </label>
      <Input id="city" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
      <div role="listbox" aria-label="Cities">
        {results.map((c) => (
          <SettingsRow key={c} value={c} action={selected === c ? "Selected" : undefined} onClick={() => setSelected(c)} />
        ))}
      </div>

      {confirming && selected && (
        <Sheet onClose={() => setConfirming(false)} labelledBy="confirm-title">
          <h2 id="confirm-title" className="type-heading-lg">
            Update {self ? "your" : `${who.name}'s`} location for both of you?
          </h2>
          <p className="type-body-md">
            You&apos;re changing {self ? "your" : `${who.name}'s`} city from {current} to {selected}. This is a shared
            setting, so {self ? partner.name : who.name} will see the change too.
          </p>
          <div className={layout.stackSm}>
            <p className={`type-body-sm ${layout.muted}`}>
              New letters will be marked to/from {selected.split(",")[0]} and timed using the new distance.
            </p>
            <p className={`type-body-sm ${layout.muted}`}>If either of you moves again, update your locations here.</p>
          </div>
          <ButtonLink href="/settings">Update for both of us</ButtonLink>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </Sheet>
      )}
    </Screen>
  );
}

export default function Page() {
  return (
    <Suspense>
      <EditLocation />
    </Suspense>
  );
}
