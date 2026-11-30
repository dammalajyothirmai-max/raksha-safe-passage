import { CURATED_HELP_POINTS } from "@/data/india-presets";
import {
  buildComputedRouteFromOsrm,
  buildFallbackRoutes,
  haversineKm,
  rankAndLabelRoutes,
  type RawOsrmRoute,
} from "@/lib/route-safety";
import type {
  ComputedRoute,
  HelpPoint,
  HelpPointKind,
  PlaceOption,
  TimeOfDay,
  TravelMode,
} from "@/lib/route-types";

const INDIA_BBOX = "68.1,6.5,97.4,37.1";

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id?: number;
    name?: string;
    street?: string;
    district?: string;
    city?: string;
    county?: string;
    state?: string;
    countrycode?: string;
    osm_value?: string;
  };
}

async function safeFetchJson<T>(url: string, timeoutMs: number): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "manual",
      headers: {
        Accept: "application/json",
        "User-Agent": "RakshaRouteIndia/1.0 (safety-route-planner)",
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function searchIndiaPlacesServer(query: string): Promise<PlaceOption[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&limit=10&lang=en&bbox=${INDIA_BBOX}`;
  const data = await safeFetchJson<{ features?: PhotonFeature[] }>(url, 5500);
  if (!data?.features) return [];

  const seen = new Set<string>();
  const results: PlaceOption[] = [];

  for (const f of data.features) {
    const props = f.properties;
    if (props.countrycode && props.countrycode.toUpperCase() !== "IN") continue;
    const [lng, lat] = f.geometry.coordinates;
    const name = props.name || props.street || props.district || props.city;
    if (!name) continue;

    const parts = [props.district, props.city || props.county, props.state]
      .filter((v): v is string => Boolean(v && v !== name));
    const uniqueParts = Array.from(new Set(parts));
    const subtitle = uniqueParts.length > 0 ? uniqueParts.join(", ") : "India";
    const key = `${name.toLowerCase()}-${subtitle.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const option: PlaceOption = {
      id: `osm-${props.osm_id ?? results.length}-${lat.toFixed(4)}-${lng.toFixed(4)}`,
      name,
      subtitle,
      lat,
      lng,
      group: "Search results",
    };
    if (props.city) option.city = props.city;
    if (props.state) option.state = props.state;
    results.push(option);
    if (results.length >= 8) break;
  }

  return results;
}

export async function reverseGeocodeIndiaServer(lat: number, lng: number): Promise<PlaceOption> {
  const url = `https://photon.komoot.io/reverse?lat=${lat.toFixed(5)}&lon=${lng.toFixed(5)}&limit=1`;
  const data = await safeFetchJson<{ features?: PhotonFeature[] }>(url, 4500);
  const first = data?.features?.[0];
  if (first) {
    const p = first.properties;
    const name = p.name || p.district || p.street || p.city || "My location";
    const subtitle = [p.city || p.county, p.state].filter(Boolean).join(", ") || "India";
    return {
      id: `geo-${lat.toFixed(4)}-${lng.toFixed(4)}`,
      name,
      subtitle,
      lat,
      lng,
      group: "Search results",
    };
  }

  return {
    id: `geo-${lat.toFixed(4)}-${lng.toFixed(4)}`,
    name: "My current location",
    subtitle: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    lat,
    lng,
    group: "Search results",
  };
}

async function fetchOsrmRoutes(
  coords: Array<{ lat: number; lng: number }>,
  profile: "driving" | "foot",
  alternatives: boolean,
): Promise<RawOsrmRoute[]> {
  const coordStr = coords.map((c) => `${c.lng.toFixed(5)},${c.lat.toFixed(5)}`).join(";");
  const altParam = alternatives ? "alternatives=3" : "alternatives=false";
  const url = `https://router.project-osrm.org/route/v1/${profile}/${coordStr}?${altParam}&steps=true&overview=full&geometries=geojson`;
  const data = await safeFetchJson<{ code?: string; routes?: RawOsrmRoute[] }>(url, 7000);
  if (!data || data.code !== "Ok" || !data.routes?.length) return [];
  return data.routes;
}

export async function planIndiaRoutesServer(
  stops: PlaceOption[],
  timeOfDay: TimeOfDay,
  travelMode: TravelMode,
): Promise<ComputedRoute[]> {
  const profile = travelMode === "walking" ? "foot" : "driving";
  const rawRoutes = await fetchOsrmRoutes(stops, profile, stops.length === 2);

  // If a 2-stop trip returns fewer than 3 distinct routes, request a subtle corridor alternative
  if (rawRoutes.length > 0 && rawRoutes.length < 3 && stops.length === 2) {
    const a = stops[0]!;
    const b = stops[1]!;
    const distKm = haversineKm(a.lat, a.lng, b.lat, b.lng);
    const offsetDeg = Math.min(0.08, Math.max(0.006, distKm * 0.0016));
    const dLat = b.lat - a.lat;
    const dLng = b.lng - a.lng;
    const norm = Math.hypot(dLat, dLng) || 1;
    const perpLat = (-dLng / norm) * offsetDeg;
    const perpLng = (dLat / norm) * offsetDeg;
    const midLat = (a.lat + b.lat) / 2;
    const midLng = (a.lng + b.lng) / 2;

    const detour = await fetchOsrmRoutes(
      [a, { lat: midLat + perpLat, lng: midLng + perpLng }, b],
      profile,
      false,
    );
    if (detour[0]) {
      const isDuplicate = rawRoutes.some(
        (r) => Math.abs(r.distance - detour[0]!.distance) < 120 && Math.abs(r.duration - detour[0]!.duration) < 25,
      );
      if (!isDuplicate) rawRoutes.push(detour[0]);
    }
  }

  if (rawRoutes.length === 0) {
    return buildFallbackRoutes(stops, timeOfDay, travelMode);
  }

  const built = rawRoutes
    .slice(0, 3)
    .map((raw, idx) => buildComputedRouteFromOsrm(raw, stops, timeOfDay, travelMode, idx));

  return rankAndLabelRoutes(built);
}

async function searchNearbyPhotonKind(
  lat: number,
  lng: number,
  kind: HelpPointKind,
  maxRadiusKm: number,
): Promise<HelpPoint[]> {
  const queryConfig: Record<HelpPointKind, { q: string; tag: string; openNote: string }> = {
    police: { q: "police", tag: "amenity:police", openNote: "Police station / outpost" },
    hospital: { q: "hospital", tag: "amenity:hospital", openNote: "Hospital / medical care" },
    hub: { q: "station", tag: "amenity:bus_station", openNote: "Public transit / busy hub" },
  };
  const cfg = queryConfig[kind];
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(cfg.q)}&osm_tag=${encodeURIComponent(cfg.tag)}&lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}&limit=6`;
  const data = await safeFetchJson<{ features?: PhotonFeature[] }>(url, 4500);
  if (!data?.features) return [];

  const points: HelpPoint[] = [];
  for (const f of data.features) {
    const p = f.properties;
    if (p.countrycode && p.countrycode.toUpperCase() !== "IN") continue;
    const [pLng, pLat] = f.geometry.coordinates;
    const dist = haversineKm(lat, lng, pLat, pLng);
    if (dist > maxRadiusKm) continue;

    const rawName = (p.name || "").trim();
    if (!rawName || /parking|vehicle|quarter|area$/i.test(rawName)) continue;
    const displayName =
      rawName.toLowerCase() === kind
        ? `${p.district || p.city || "Local"} ${kind === "police" ? "Police Station" : kind === "hospital" ? "Hospital" : "Bus Stand"}`
        : rawName;

    points.push({
      id: `live-${kind}-${p.osm_id ?? points.length}-${pLat.toFixed(4)}`,
      name: displayName,
      kind,
      address: [p.street, p.district, p.city || p.state].filter(Boolean).join(", ") || "Near route stretch",
      lat: pLat,
      lng: pLng,
      distanceKm: Math.round(dist * 10) / 10,
      openNote: cfg.openNote,
    });
  }
  return points;
}

export async function getStretchHelpPointsServer(
  lat: number,
  lng: number,
  stretchDistanceKm: number,
): Promise<HelpPoint[]> {
  const maxRadiusKm = stretchDistanceKm > 25 ? 25 : 8;

  // Start with curated local points within radius
  const curated: HelpPoint[] = CURATED_HELP_POINTS.map((hp) => ({
    ...hp,
    distanceKm: Math.round(haversineKm(lat, lng, hp.lat, hp.lng) * 10) / 10,
  })).filter((hp) => hp.distanceKm <= maxRadiusKm);

  // Query live Photon POIs across all 3 categories in parallel
  const [police, hospitals, hubs] = await Promise.all([
    searchNearbyPhotonKind(lat, lng, "police", maxRadiusKm),
    searchNearbyPhotonKind(lat, lng, "hospital", maxRadiusKm),
    searchNearbyPhotonKind(lat, lng, "hub", maxRadiusKm),
  ]);

  const merged = [...curated, ...police, ...hospitals, ...hubs].sort(
    (a, b) => a.distanceKm - b.distanceKm,
  );

  // Deduplicate by normalized name and pick up to 2 per category (max 6)
  const seenNames = new Set<string>();
  const counts: Record<HelpPointKind, number> = { police: 0, hospital: 0, hub: 0 };
  const picked: HelpPoint[] = [];

  for (const hp of merged) {
    const key = hp.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (seenNames.has(key) || counts[hp.kind] >= 2) continue;
    seenNames.add(key);
    counts[hp.kind] += 1;
    picked.push(hp);
    if (picked.length >= 6) break;
  }

  return picked.sort((a, b) => a.distanceKm - b.distanceKm);
}