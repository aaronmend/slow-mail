// Delivery maths shared by the UI. The real delivery time is decided in the
// database (public.delivery_hours) so it can't be tampered with — keep these in sync.
//
// Speed: 25.65 km/h straight-line = pooled average of Canada Post
// Tracked Packet – International delivery standards from Toronto
// (41 destinations, business days × 7/5 → calendar days).
export const KM_PER_HOUR = 25.65;
export const JITTER_HOURS = 24;
export const MIN_HOURS = 24;

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Range shown before sending, e.g. "Arrives in 8–10 days". */
export function estimateRange(km: number) {
  const mid = km / KM_PER_HOUR;
  const lo = Math.max(MIN_HOURS, mid - JITTER_HOURS);
  const hi = Math.max(MIN_HOURS, mid + JITTER_HOURS);
  return { minDays: Math.max(1, Math.round(lo / 24)), maxDays: Math.max(1, Math.round(hi / 24)), midHours: mid };
}

export function formatRange(km: number) {
  const { minDays, maxDays } = estimateRange(km);
  return minDays === maxDays ? `${minDays} day${minDays === 1 ? "" : "s"}` : `${minDays}–${maxDays} days`;
}

/** Test mode compresses travel: 1 day → 1 minute. */
export function formatRangeTest(km: number) {
  const { minDays, maxDays } = estimateRange(km);
  return minDays === maxDays ? `~${minDays} min` : `${minDays}–${maxDays} min`;
}

export const formatKm = (km: number) => `${Math.round(km).toLocaleString("en-CA")} km`;
