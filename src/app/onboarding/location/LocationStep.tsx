"use client";

import { useState, useTransition } from "react";
import type { Place } from "@/app/api/places/route";
import { finishLocationStep, saveLocation } from "@/app/actions";
import { CitySearch, locateMe, placeLabel } from "@/components/CitySearch";
import { Button, FormError, StepHeader } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

// Explain the "why" before the OS permission prompt; manual city search is always available.
export function LocationStep() {
  const [selected, setSelected] = useState<Place | null>(null);
  const [error, setError] = useState<string>();
  const [locating, setLocating] = useState(false);
  const [pending, start] = useTransition();

  const save = (p: Place) =>
    start(async () => {
      const r = await saveLocation("me", p);
      if (r?.error) return setError(r.error);
      await finishLocationStep();
    });

  const useMine = async () => {
    setError(undefined);
    setLocating(true);
    const p = await locateMe();
    setLocating(false);
    if (p) setSelected(p);
    else setError("We couldn't get your location. Search for your city instead.");
  };

  return (
    <Screen
      footer={
        selected ? (
          <Button onClick={() => save(selected)} disabled={pending}>
            {pending ? "Saving…" : `Continue with ${selected.city}`}
          </Button>
        ) : (
          <Button onClick={useMine} disabled={locating}>
            {locating ? "Finding you…" : "Use my location"}
          </Button>
        )
      }
    >
      <StepHeader glyph="⌖" step={4} />
      <h1 className="type-display-md">Where do you live?</h1>
      <p className={`type-body-md ${layout.muted}`}>
        Your city postmarks your letters and sets delivery time. We never share your exact location.
      </p>
      <CitySearch selected={selected} onSelect={setSelected} />
      {selected && <p className="type-body-sm">Selected: {placeLabel(selected)}</p>}
      <FormError message={error} />
    </Screen>
  );
}
