import { NextResponse, type NextRequest } from "next/server";

// City search + reverse lookup. Free services, no API key:
//  - Open-Meteo geocoding for search (https://open-meteo.com/en/docs/geocoding-api)
//  - OpenStreetMap Nominatim for "use my location" (https://operations.osmfoundation.org/policies/nominatim/)
// Swap for Mapbox later if you outgrow them.

export type Place = { id: string; city: string; region: string; country: string; lat: number; lng: number };

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lng = Number(req.nextUrl.searchParams.get("lng"));

  try {
    if (q) {
      if (q.length < 2) return NextResponse.json({ places: [] });
      const r = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`,
        { next: { revalidate: 86400 } },
      );
      const j = (await r.json()) as {
        results?: { id: number; name: string; admin1?: string; country?: string; latitude: number; longitude: number }[];
      };
      const places: Place[] = (j.results ?? []).map((p) => ({
        id: String(p.id),
        city: p.name,
        region: p.admin1 ?? "",
        country: p.country ?? "",
        lat: p.latitude,
        lng: p.longitude,
      }));
      return NextResponse.json({ places });
    }

    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=en&lat=${lat}&lon=${lng}`,
        { headers: { "User-Agent": "SlowMail/0.1 (portfolio project)" } },
      );
      const j = (await r.json()) as {
        address?: { city?: string; town?: string; village?: string; municipality?: string; state?: string; country?: string };
      };
      const a = j.address ?? {};
      const city = a.city ?? a.town ?? a.village ?? a.municipality;
      if (!city) return NextResponse.json({ places: [] });
      // Round to ~1 km so we never store an exact position.
      const place: Place = {
        id: "here",
        city,
        region: a.state ?? "",
        country: a.country ?? "",
        lat: Math.round(lat * 100) / 100,
        lng: Math.round(lng * 100) / 100,
      };
      return NextResponse.json({ places: [place] });
    }
  } catch {
    return NextResponse.json({ places: [], error: "Search is unavailable right now." }, { status: 502 });
  }
  return NextResponse.json({ places: [] });
}
