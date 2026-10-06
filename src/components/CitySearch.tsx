"use client";

import { useEffect, useState } from "react";
import type { Place } from "@/app/api/places/route";
import { Input, SettingsRow } from "./ui";

export const placeLabel = (p: Pick<Place, "city" | "region" | "country">) =>
  [p.city, p.region || null, p.country].filter(Boolean).join(", ");

/** Figma: Input + Settings rows as search results (5.2). */
export function CitySearch({
  selected,
  onSelect,
  initialQuery = "",
}: {
  selected: Place | null;
  onSelect: (p: Place) => void;
  initialQuery?: string;
}) {
  const [q, setQ] = useState(initialQuery);
  const [results, setResults] = useState<Place[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    if (q.trim().length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setStatus("loading");
      try {
        const r = await fetch(`/api/places?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        const j = await r.json();
        setResults(j.places ?? []);
        setStatus(j.error ? "error" : "idle");
      } catch {
        if (!ctrl.signal.aborted) setStatus("error");
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const shown = q.trim().length < 2 ? [] : results.slice(0, 4);

  return (
    <div>
      <label htmlFor="city" className="visually-hidden">
        Search for a city
      </label>
      <Input
        id="city"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for a city"
        autoComplete="off"
        aria-describedby="city-status"
      />
      <p id="city-status" className="visually-hidden" aria-live="polite">
        {status === "loading" ? "Searching" : `${shown.length} results`}
      </p>
      <div role="listbox" aria-label="Cities" style={{ marginTop: 4 }}>
        {shown.map((p) => (
          <SettingsRow
            key={p.id}
            value={placeLabel(p)}
            action={selected && selected.id === p.id ? "Selected" : undefined}
            onClick={() => onSelect(p)}
          />
        ))}
        {status === "error" && <p className="type-body-sm">City search isn&apos;t responding. Try again in a moment.</p>}
      </div>
    </div>
  );
}

/** Browser location → nearest city (rounded to ~1 km; exact position is never stored). */
export async function locateMe(): Promise<Place | null> {
  if (!("geolocation" in navigator)) return null;
  const pos = await new Promise<GeolocationPosition | null>((resolve) =>
    navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), { maximumAge: 600000, timeout: 10000 }),
  );
  if (!pos) return null;
  const r = await fetch(`/api/places?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`);
  const j = await r.json();
  return j.places?.[0] ?? null;
}
