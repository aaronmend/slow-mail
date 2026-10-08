"use client";

// Journey map: the two cities, the straight-line route between them, and the letter
// part-way along it. Drawn as SVG from a free world outline (Natural Earth via
// world-atlas) using d3-geo — no map service, no API key.
//
// To restyle: colours live in journey.module.css (design tokens). To swap in an
// illustrated map later, replace the <path className={s.land}> layers and keep the
// route/letter layers, which only need the `projection`.
import { useEffect, useMemo, useState } from "react";
import { geoInterpolate, geoMercator, geoPath, type GeoProjection } from "d3-geo";
import type { Feature, FeatureCollection, MultiLineString } from "geojson";
import { distanceKm } from "@/lib/delivery";
import s from "./journey.module.css";

export type Place = { city: string; lat: number; lng: number };
export type Journey = { from: Place; to: Place; sentAt: number; deliverAt: number };

/** 0 when the letter leaves, 1 when it arrives. */
export function journeyProgress(j: Journey, now: number) {
  const total = j.deliverAt - j.sentAt;
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, (now - j.sentAt) / total));
}

/** Ticks once a minute unless the caller supplies its own clock (the demo does). */
export function useNow(external?: number, everyMs = 60_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (external !== undefined) return;
    const t = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(t);
  }, [external, everyMs]);
  return external ?? now;
}

// ── World outline, loaded once and only when a map is on screen ──
type World = { land: FeatureCollection; borders: MultiLineString };
let worldPromise: Promise<World> | null = null;
function loadWorld() {
  worldPromise ??= Promise.all([import("topojson-client"), import("world-atlas/countries-110m.json")]).then(
    ([topo, data]) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = (data as any).default ?? data;
      return {
        land: topo.feature(t, t.objects.countries) as unknown as FeatureCollection,
        borders: topo.mesh(t, t.objects.countries, (a, b) => a !== b) as MultiLineString,
      };
    },
  );
  return worldPromise;
}

const W = 342; // Figma content width
const PAD_X = 48;
const PAD_Y = 44;
/** Never zoom in further than this, so two nearby cities still show some geography. */
const MAX_SCALE = 2600;

export function JourneyMap({
  journey,
  now: externalNow,
  height = 240,
  className,
}: {
  journey: Journey;
  now?: number;
  height?: number;
  className?: string;
}) {
  const now = useNow(externalNow);
  const [world, setWorld] = useState<World | null>(null);
  useEffect(() => {
    let alive = true;
    loadWorld().then((w) => alive && setWorld(w));
    return () => {
      alive = false;
    };
  }, []);

  const { from, to } = journey;
  const H = height;

  const projection: GeoProjection = useMemo(() => {
    const midLng = geoInterpolate([from.lng, from.lat], [to.lng, to.lat])(0.5)[0];
    const route: Feature = {
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: [[from.lng, from.lat], [to.lng, to.lat]] },
    };
    const p = geoMercator()
      .rotate([-midLng, 0])
      .fitExtent([[PAD_X, PAD_Y], [W - PAD_X, H - PAD_Y]], route);
    if (p.scale() > MAX_SCALE || !Number.isFinite(p.scale())) {
      // Very short (or zero-length) routes: centre on the midpoint at a sensible zoom.
      const mid = geoInterpolate([from.lng, from.lat], [to.lng, to.lat])(0.5);
      p.scale(MAX_SCALE).translate([W / 2, H / 2]);
      const [x, y] = p(mid)!;
      const [tx, ty] = p.translate();
      p.translate([tx + W / 2 - x, ty + H / 2 - y]);
    }
    return p;
  }, [from.lat, from.lng, to.lat, to.lng, H]);

  const path = geoPath(projection);
  const interp = geoInterpolate([from.lng, from.lat], [to.lng, to.lat]);
  const progress = journeyProgress(journey, now);
  const here = interp(progress);
  const routeD = path({ type: "LineString", coordinates: [[from.lng, from.lat], [to.lng, to.lat]] }) ?? "";
  const doneD = progress > 0 ? (path({ type: "LineString", coordinates: [[from.lng, from.lat], here] }) ?? "") : "";

  const pt = (lng: number, lat: number) => projection([lng, lat]) ?? [0, 0];
  const [ax, ay] = pt(from.lng, from.lat);
  const [bx, by] = pt(to.lng, to.lat);
  const [lx, ly] = pt(here[0], here[1]);

  // Point the envelope along the route, but keep it upright.
  const look = interp(Math.min(1, progress + 0.02));
  const back = interp(Math.max(0, progress - 0.02));
  const [fx, fy] = pt(look[0], look[1]);
  const [bx2, by2] = pt(back[0], back[1]);
  let angle = (Math.atan2(fy - by2, fx - bx2) * 180) / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;

  const label = (x: number, y: number, text: string, other: number) => {
    const anchor = x < 70 ? "start" : x > W - 70 ? "end" : "middle";
    const dx = anchor === "start" ? -6 : anchor === "end" ? 6 : 0;
    // Put the label on the side away from the other city, so the two never collide.
    const below = y >= other ? y + 20 : y - 11;
    const yy = below > H - 6 ? y - 11 : below < 14 ? y + 20 : below;
    return (
      <text x={x + dx} y={yy} textAnchor={anchor} className={s.cityLabel}>
        {text}
      </text>
    );
  };

  const km = Math.round(distanceKm(from, to));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={[s.map, className].filter(Boolean).join(" ")}
      role="img"
      aria-label={`Map: letter travelling ${km.toLocaleString("en-CA")} km from ${from.city} to ${to.city}, ${Math.round(progress * 100)}% of the way`}
    >
      <rect width={W} height={H} className={s.sea} />
      {world && (
        <g className={s.world}>
          <path d={path(world.land) ?? ""} className={s.land} />
          <path d={path(world.borders) ?? ""} className={s.borders} />
        </g>
      )}

      <path d={routeD} className={s.route} />
      {doneD && <path d={doneD} className={s.routeDone} />}

      <circle cx={ax} cy={ay} r={4} className={s.cityFrom} />
      <circle cx={bx} cy={by} r={5} className={s.cityTo} />
      {label(ax, ay, from.city, by)}
      {label(bx, by, to.city, ay)}

      <g style={{ transform: `translate(${lx}px, ${ly}px) rotate(${angle}deg)` }} className={s.letter}>
        <rect x={-11} y={-7.5} width={22} height={15} rx={1.5} className={s.envelope} />
        <path d="M-11 -7 L0 1 L11 -7" className={s.flap} />
      </g>
    </svg>
  );
}
