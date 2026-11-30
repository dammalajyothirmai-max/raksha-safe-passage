import { INDIA_CITY_DIRECTORY } from "@/data/india-cities";
import {
  CITY_HELPLINE_PROFILES,
  HIGHWAY_INTERCITY_HELPLINES,
  STATE_HELPLINE_PROFILES,
  type HelplineProfile,
} from "@/data/india-helplines";
import { haversineKm } from "@/lib/route-safety";
import type { EmergencyContact, PlaceOption } from "@/lib/route-types";

export interface RouteHelplineGroup {
  key: string;
  heading: string;
  contacts: EmergencyContact[];
}

const CITY_ALIASES: Record<string, string> = {
  vijayawada: "vijayawada",
  gannavaram: "vijayawada",
  poranki: "vijayawada",
  penamaluru: "vijayawada",
  gollapudi: "vijayawada",
  tadepalli: "vijayawada",
  mangalagiri: "vijayawada",
  amaravati: "vijayawada",
  visakhapatnam: "visakhapatnam",
  vizag: "visakhapatnam",
  hyderabad: "hyderabad",
  secunderabad: "hyderabad",
  cyberabad: "hyderabad",
  bengaluru: "bengaluru",
  bangalore: "bengaluru",
  mumbai: "mumbai",
  bombay: "mumbai",
  "navi mumbai": "mumbai",
  thane: "mumbai",
  pune: "pune",
  pimpri: "pune",
  chinchwad: "pune",
  "pimpri-chinchwad": "pune",
  chennai: "chennai",
  madras: "chennai",
  delhi: "delhi",
  "new delhi": "delhi",
  kolkata: "kolkata",
  calcutta: "kolkata",
  howrah: "kolkata",
  bidhannagar: "kolkata",
  kochi: "kochi",
  cochin: "kochi",
  ernakulam: "kochi",
  ahmedabad: "ahmedabad",
  surat: "surat",
  vadodara: "vadodara",
  baroda: "vadodara",
  rajkot: "rajkot",
  gurugram: "gurugram",
  gurgaon: "gurugram",
  chandigarh: "chandigarh",
  bhopal: "bhopal",
};

const STATE_ALIASES: Record<string, string> = {
  "andaman and nicobar islands": "Andaman and Nicobar Islands",
  "andaman & nicobar islands": "Andaman and Nicobar Islands",
  "andaman and nicobar": "Andaman and Nicobar Islands",
  "andhra pradesh": "Andhra Pradesh",
  ap: "Andhra Pradesh",
  "arunachal pradesh": "Arunachal Pradesh",
  assam: "Assam",
  bihar: "Bihar",
  chandigarh: "Chandigarh",
  chhattisgarh: "Chhattisgarh",
  "dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
  "dadra and nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
  "daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
  delhi: "Delhi",
  "nct of delhi": "Delhi",
  "national capital territory of delhi": "Delhi",
  "new delhi": "Delhi",
  goa: "Goa",
  gujarat: "Gujarat",
  haryana: "Haryana",
  "himachal pradesh": "Himachal Pradesh",
  "jammu and kashmir": "Jammu and Kashmir",
  "jammu & kashmir": "Jammu and Kashmir",
  jharkhand: "Jharkhand",
  karnataka: "Karnataka",
  kerala: "Kerala",
  ladakh: "Ladakh",
  lakshadweep: "Lakshadweep",
  "madhya pradesh": "Madhya Pradesh",
  maharashtra: "Maharashtra",
  manipur: "Manipur",
  meghalaya: "Meghalaya",
  mizoram: "Mizoram",
  nagaland: "Nagaland",
  odisha: "Odisha",
  orissa: "Odisha",
  puducherry: "Puducherry",
  pondicherry: "Puducherry",
  punjab: "Punjab",
  rajasthan: "Rajasthan",
  sikkim: "Sikkim",
  "tamil nadu": "Tamil Nadu",
  telangana: "Telangana",
  tripura: "Tripura",
  "uttar pradesh": "Uttar Pradesh",
  uttarakhand: "Uttarakhand",
  "west bengal": "West Bengal",
};

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function matchCityProfile(candidates: string[]): HelplineProfile | null {
  for (const raw of candidates) {
    const token = normalizeToken(raw);
    if (!token) continue;
    const direct = CITY_ALIASES[token];
    if (direct && CITY_HELPLINE_PROFILES[direct]) {
      return CITY_HELPLINE_PROFILES[direct]!;
    }
    for (const [alias, canonical] of Object.entries(CITY_ALIASES)) {
      const pattern = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
      if (pattern.test(token) && CITY_HELPLINE_PROFILES[canonical]) {
        return CITY_HELPLINE_PROFILES[canonical]!;
      }
    }
  }
  return null;
}

function matchStateName(candidates: string[]): string | null {
  for (const raw of candidates) {
    const token = normalizeToken(raw);
    if (!token) continue;
    if (STATE_ALIASES[token]) return STATE_ALIASES[token]!;
    for (const part of token.split(",")) {
      const trimmed = part.trim();
      if (STATE_ALIASES[trimmed]) return STATE_ALIASES[trimmed]!;
    }
  }
  return null;
}

function nearestDirectoryPlace(lat: number, lng: number): PlaceOption | null {
  let best: PlaceOption | null = null;
  let bestDist = Infinity;
  for (const place of INDIA_CITY_DIRECTORY) {
    const d = haversineKm(lat, lng, place.lat, place.lng);
    if (d < bestDist) {
      bestDist = d;
      best = place;
    }
  }
  return bestDist <= 180 ? best : null;
}

function buildGenericStateProfile(state: string): HelplineProfile {
  return {
    key: `state:${state}`,
    label: `${state} police helplines`,
    state,
    contacts: [
      { number: "112", title: `${state} Police ERSS`, subtitle: "24×7 state police, fire & ambulance", href: "tel:112" },
      { number: "1091", title: `${state} Women Police Helpline`, subtitle: "Routed to state police women's cell", href: "tel:1091" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
      { number: "1512", title: "Railway Police Helpline", subtitle: "Government Railway Police (GRP)", href: "tel:1512" },
    ],
  };
}

export function resolvePlaceHelplineProfile(place: PlaceOption): HelplineProfile {
  const subtitleParts = place.subtitle.split(",").map((s) => s.trim());
  const cityCandidates = [place.city ?? "", place.name, ...subtitleParts, place.group ?? ""];
  const cityMatch = matchCityProfile(cityCandidates);
  if (cityMatch) return cityMatch;

  const stateCandidates = [place.state ?? "", ...subtitleParts, place.group ?? ""];
  const stateMatch = matchStateName(stateCandidates);
  if (stateMatch) {
    return STATE_HELPLINE_PROFILES[stateMatch] ?? buildGenericStateProfile(stateMatch);
  }

  const nearest = nearestDirectoryPlace(place.lat, place.lng);
  if (nearest) {
    const nearCity = matchCityProfile([nearest.city ?? "", nearest.name]);
    if (nearCity && haversineKm(place.lat, place.lng, nearest.lat, nearest.lng) <= 35) {
      return nearCity;
    }
    const nearState = nearest.state ? matchStateName([nearest.state]) : null;
    if (nearState) {
      return STATE_HELPLINE_PROFILES[nearState] ?? buildGenericStateProfile(nearState);
    }
  }

  return buildGenericStateProfile("India");
}

function estimateRouteSpanKm(stops: PlaceOption[]): number {
  if (stops.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]!;
    const b = stops[i + 1]!;
    total += haversineKm(a.lat, a.lng, b.lat, b.lng);
  }
  return total;
}

export function getHelplinesForRoute(
  stops: PlaceOption[],
  routeDistanceKm?: number,
): RouteHelplineGroup[] {
  if (stops.length === 0) return [];

  const resolvedProfiles = stops.map(resolvePlaceHelplineProfile);
  const uniqueByKey = new Map<string, HelplineProfile>();
  for (const profile of resolvedProfiles) {
    if (!uniqueByKey.has(profile.key)) {
      uniqueByKey.set(profile.key, profile);
    }
  }

  // Deduplicate contact numbers across groups so overlapping city+state rows never repeat
  const seenNumbers = new Set<string>();
  const groups: RouteHelplineGroup[] = [];

  for (const profile of uniqueByKey.values()) {
    const freshContacts = profile.contacts.filter((c) => {
      const norm = c.number.replace(/\s+/g, "");
      if (seenNumbers.has(norm)) return false;
      seenNumbers.add(norm);
      return true;
    });
    if (freshContacts.length > 0) {
      groups.push({
        key: profile.key,
        heading: profile.label,
        contacts: freshContacts,
      });
    }
  }

  const spanKm = routeDistanceKm && routeDistanceKm > 0 ? routeDistanceKm : estimateRouteSpanKm(stops);
  const statesCovered = new Set(resolvedProfiles.map((p) => p.state));
  if (spanKm >= 30 || statesCovered.size > 1) {
    groups.push({
      key: "highway:intercity",
      heading: "Highway & intercity travel",
      contacts: HIGHWAY_INTERCITY_HELPLINES,
    });
  }

  return groups;
}

export function formatRouteHelplinesSummary(
  stops: PlaceOption[],
  routeDistanceKm?: number,
): string {
  const groups = getHelplinesForRoute(stops, routeDistanceKm);
  const picks: string[] = [];
  for (const group of groups) {
    const first = group.contacts[0];
    if (first) {
      picks.push(`${first.number} (${first.title})`);
    }
    if (picks.length >= 2) break;
  }
  const base = "112 (All-India) | 1091 / 181 (Women Helpline)";
  return picks.length > 0 ? `${base} | ${picks.join(" | ")}` : base;
}