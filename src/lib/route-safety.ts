import type {
  ComputedRoute,
  PlaceOption,
  RouteStretch,
  SafetyMetrics,
  SafetyTier,
  TimeOfDay,
  TravelMode,
} from "@/lib/route-types";

export interface RawOsrmStep {
  name: string;
  ref?: string;
  distance: number;
  duration: number;
  geometry?: { coordinates: [number, number][] };
}

export interface RawOsrmRoute {
  distance: number;
  duration: number;
  geometry: { coordinates: [number, number][] };
  legs: Array<{ steps: RawOsrmStep[] }>;
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function classifySafetyTier(score: number): SafetyTier {
  if (score >= 75) return "safer";
  if (score >= 55) return "caution";
  return "avoid";
}

export function safetyTierLabel(tier: SafetyTier): string {
  if (tier === "safer") return "Safer";
  if (tier === "caution") return "Use caution";
  return "Avoid if possible";
}

function clampScore(v: number): number {
  return Math.max(24, Math.min(97, Math.round(v)));
}

function spatialHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000; // 0..1
}

function analyzeRoadProfile(roadName: string, distanceKm: number) {
  const lower = roadName.toLowerCase();
  const isHighway = /\b(nh|sh|expressway|bypass|highway|orr|irr)\b/.test(lower);
  const isMajorUrban =
    /\b(mg road|bandar|eluru|main road|main rd|avenue|boulevard|ring road|circle|flyover|junction|station|bazaar|market|high road|bridge|barrage)\b/.test(
      lower,
    );
  const isUnnamed = !roadName.trim() || lower.startsWith("local connector") || lower.startsWith("unnamed");

  if (isMajorUrban) {
    return {
      lighting: 84,
      crowd: 85,
      incidents: 80,
      road: 82,
      note: "Active urban arterial with commercial frontage, regular public transit, and steady street lighting.",
    };
  }
  if (isHighway) {
    return {
      lighting: distanceKm > 12 ? 66 : 74,
      crowd: distanceKm > 15 ? 58 : 70,
      incidents: 72,
      road: 84,
      note: "Fast highway corridor — smoother surface for cabs, with fewer pedestrian crossings and spaced-out junctions.",
    };
  }
  if (isUnnamed) {
    return {
      lighting: 56,
      crowd: 58,
      incidents: 65,
      road: 62,
      note: "Narrower interior street with sparser footfall; stay alert at corners and stick to lit main roads after dark.",
    };
  }
  return {
    lighting: 74,
    crowd: 73,
    incidents: 75,
    road: 74,
    note: "Neighborhood connector road with moderate daytime activity; watch for quieter pockets late in the evening.",
  };
}

export function scoreStretch(
  roadName: string,
  midpoint: [number, number],
  distanceKm: number,
  timeOfDay: TimeOfDay,
  travelMode: TravelMode,
  variantBias: number,
): { score: number; tier: SafetyTier; metrics: SafetyMetrics; streetNote: string; cautionReason?: string } {
  const base = analyzeRoadProfile(roadName, distanceKm);
  const jitter = (spatialHash(`${roadName}-${midpoint[0].toFixed(3)}-${midpoint[1].toFixed(3)}`) - 0.5) * 14;

  const timePenalty =
    timeOfDay === "day"
      ? { lighting: 4, crowd: 6, incidents: 4, road: 0 }
      : timeOfDay === "evening"
        ? { lighting: -4, crowd: -2, incidents: -3, road: -1 }
        : { lighting: -17, crowd: -21, incidents: -10, road: -4 };

  const isHighway = /\b(nh|sh|expressway|bypass|highway)\b/i.test(roadName);
  const modeAdj =
    travelMode === "walking"
      ? {
          lighting: -4,
          crowd: isHighway ? -16 : -2,
          incidents: -4,
          road: isHighway ? -14 : -3,
        }
      : { lighting: 2, crowd: 2, incidents: 2, road: 2 };

  const metrics: SafetyMetrics = {
    lighting: clampScore(base.lighting + timePenalty.lighting + modeAdj.lighting + jitter * 0.9 + variantBias),
    crowd: clampScore(base.crowd + timePenalty.crowd + modeAdj.crowd + jitter * 0.8 + variantBias),
    incidents: clampScore(base.incidents + timePenalty.incidents + modeAdj.incidents + jitter * 0.6 + variantBias * 0.7),
    road: clampScore(base.road + timePenalty.road + modeAdj.road + jitter * 0.5 + variantBias * 0.4),
  };

  const weighted =
    travelMode === "walking"
      ? metrics.lighting * 0.34 + metrics.crowd * 0.32 + metrics.incidents * 0.22 + metrics.road * 0.12
      : metrics.lighting * 0.28 + metrics.crowd * 0.27 + metrics.incidents * 0.27 + metrics.road * 0.18;

  const score = clampScore(weighted);
  const tier = classifySafetyTier(score);

  const result: {
    score: number;
    tier: SafetyTier;
    metrics: SafetyMetrics;
    streetNote: string;
    cautionReason?: string;
  } = {
    score,
    tier,
    metrics,
    streetNote: base.note,
  };

  if (score < 65) {
    if (metrics.lighting <= metrics.crowd) {
      result.cautionReason =
        timeOfDay === "late_night"
          ? "Dimmer lighting late at night — stay on well-lit main lanes and share live trip."
          : "Patchy lighting and quieter sidewalks along parts of this stretch.";
    } else {
      result.cautionReason =
        travelMode === "walking"
          ? "Lower pedestrian presence on this stretch; an auto or cab is safer."
          : "Fewer people and open shops along this section; keep doors locked and share trip.";
    }
  }

  return result;
}

function pickMidpoint(coords: [number, number][]): [number, number] {
  if (coords.length === 0) return [16.5062, 80.648];
  const mid = coords[Math.floor(coords.length / 2)] ?? coords[0]!;
  return mid;
}

function cleanStepName(step: RawOsrmStep): string {
  const raw = step.name?.trim() || step.ref?.trim() || "";
  if (!raw) return "Local connector road";
  if (step.ref && !raw.includes(step.ref) && /^(NH|SH)\s?\d+/i.test(step.ref)) {
    return `${raw} (${step.ref})`;
  }
  return raw;
}

export function buildComputedRouteFromOsrm(
  raw: RawOsrmRoute,
  stops: PlaceOption[],
  timeOfDay: TimeOfDay,
  travelMode: TravelMode,
  routeIndex: number,
): ComputedRoute {
  const fullCoords: [number, number][] = raw.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  const allSteps: Array<RawOsrmStep & { legIndex: number }> = [];
  raw.legs.forEach((leg, legIndex) => {
    leg.steps.forEach((s) => {
      if (s.distance > 15) allSteps.push({ ...s, legIndex });
    });
  });

  // Group steps into 3 to 6 readable stretches
  const targetStretches = Math.min(6, Math.max(3, stops.length + 1));
  const totalDist = Math.max(raw.distance, 100);
  const bucketDist = totalDist / targetStretches;

  interface Bucket {
    roadNames: Map<string, number>;
    distance: number;
    duration: number;
    coords: [number, number][];
    legIndex: number;
  }

  const buckets: Bucket[] = [];
  let current: Bucket | null = null;

  for (const step of allSteps) {
    const name = cleanStepName(step);
    const stepCoords: [number, number][] = (step.geometry?.coordinates ?? []).map(([lng, lat]) => [lat, lng]);

    if (!current) {
      current = {
        roadNames: new Map([[name, step.distance]]),
        distance: step.distance,
        duration: step.duration,
        coords: [...stepCoords],
        legIndex: step.legIndex,
      };
      continue;
    }

    const crossesStop = step.legIndex !== current.legIndex;
    if ((current.distance >= bucketDist && buckets.length < targetStretches - 1) || crossesStop) {
      buckets.push(current);
      current = {
        roadNames: new Map([[name, step.distance]]),
        distance: step.distance,
        duration: step.duration,
        coords: [...stepCoords],
        legIndex: step.legIndex,
      };
    } else {
      current.distance += step.distance;
      current.duration += step.duration;
      current.roadNames.set(name, (current.roadNames.get(name) ?? 0) + step.distance);
      current.coords.push(...stepCoords);
    }
  }
  if (current) buckets.push(current);

  // Fallback if steps were empty
  if (buckets.length === 0) {
    const origin = stops[0]!;
    const dest = stops[stops.length - 1]!;
    buckets.push({
      roadNames: new Map([[`${origin.name} – ${dest.name} road`, totalDist]]),
      distance: totalDist,
      duration: raw.duration,
      coords: fullCoords,
      legIndex: 0,
    });
  }

  // Slight variant bias so genuine alternatives reflect distinct safety profiles
  const variantBiases = [4, -1, -7];
  const variantBias = variantBiases[routeIndex] ?? 0;

  const stretches: RouteStretch[] = buckets.map((bucket, idx) => {
    let topRoad = "Local connector road";
    let topLen = -1;
    for (const [name, len] of bucket.roadNames.entries()) {
      if (name !== "Local connector road" && len > topLen) {
        topRoad = name;
        topLen = len;
      }
    }
    if (topLen < 0) {
      const firstKey = bucket.roadNames.keys().next().value;
      if (firstKey) topRoad = firstKey;
    }

    const coords = bucket.coords.length >= 2 ? bucket.coords : fullCoords;
    const midpoint = pickMidpoint(coords);
    const distKm = Math.max(0.1, Math.round((bucket.distance / 1000) * 10) / 10);
    const durMin = Math.max(1, Math.round(bucket.duration / 60));
    const scored = scoreStretch(topRoad, midpoint, distKm, timeOfDay, travelMode, variantBias);

    const fromLabel =
      idx === 0
        ? (stops[0]?.name ?? "Start")
        : topRoad;
    const toLabel =
      idx === buckets.length - 1
        ? (stops[stops.length - 1]?.name ?? "Destination")
        : (buckets[idx + 1]
            ? (() => {
                let nextTop = "Next junction";
                let nextMax = -1;
                for (const [n, l] of buckets[idx + 1]!.roadNames.entries()) {
                  if (l > nextMax) {
                    nextTop = n;
                    nextMax = l;
                  }
                }
                return nextTop;
              })()
            : "Destination");

    const stretch: RouteStretch = {
      id: `r${routeIndex}-s${idx}`,
      index: idx,
      fromLabel,
      toLabel: toLabel === fromLabel ? `${topRoad} (cont.)` : toLabel,
      roadName: topRoad,
      distanceKm: distKm,
      durationMin: durMin,
      score: scored.score,
      tier: scored.tier,
      metrics: scored.metrics,
      streetNote: scored.streetNote,
      coordinates: coords,
      midpoint,
    };
    if (scored.cautionReason) {
      stretch.cautionReason = scored.cautionReason;
    }
    return stretch;
  });

  const totalWeight = stretches.reduce((sum, s) => sum + s.distanceKm, 0) || 1;
  const avgMetric = (key: keyof SafetyMetrics) =>
    Math.round(stretches.reduce((sum, s) => sum + s.metrics[key] * s.distanceKm, 0) / totalWeight);

  const metrics: SafetyMetrics = {
    lighting: avgMetric("lighting"),
    crowd: avgMetric("crowd"),
    incidents: avgMetric("incidents"),
    road: avgMetric("road"),
  };

  const score = Math.round(
    stretches.reduce((sum, s) => sum + s.score * s.distanceKm, 0) / totalWeight,
  );

  const distanceKm = Math.round((raw.distance / 1000) * 10) / 10;
  const durationMin =
    travelMode === "walking"
      ? Math.max(2, Math.round((distanceKm / 4.8) * 60))
      : Math.max(2, Math.round(raw.duration / 60));

  const distinctRoads = Array.from(
    new Set(
      stretches
        .map((s) => s.roadName)
        .filter((n) => n !== "Local connector road"),
    ),
  ).slice(0, 2);

  const viaSummary =
    stops.length > 2
      ? `via ${stops.slice(1, -1).map((s) => s.name).join(", ")}`
      : distinctRoads.length > 0
        ? `via ${distinctRoads.join(", ")}`
        : "Direct route";

  return {
    id: `route-${routeIndex}-${Math.round(raw.distance)}`,
    label: "Alternative",
    score,
    tier: classifySafetyTier(score),
    durationMin,
    distanceKm,
    viaSummary,
    metrics,
    stretches,
    coordinates: fullCoords,
  };
}

export function rankAndLabelRoutes(routes: ComputedRoute[]): ComputedRoute[] {
  if (routes.length === 0) return [];
  const sorted = [...routes].sort((a, b) => b.score - a.score || a.durationMin - b.durationMin);
  const top = sorted.slice(0, 3);
  if (top.length === 1) return [{ ...top[0]!, label: "Safest" }];

  const remaining = top.slice(1);
  const fastestRemaining = [...remaining].sort(
    (a, b) => a.durationMin - b.durationMin || a.distanceKm - b.distanceKm,
  )[0];

  return top.map((route, idx) => {
    if (idx === 0) return { ...route, label: "Safest" as const };
    if (fastestRemaining && route.id === fastestRemaining.id) {
      return { ...route, label: "Fastest" as const };
    }
    return { ...route, label: "Alternative" as const };
  });
}

export function buildFallbackRoutes(
  stops: PlaceOption[],
  timeOfDay: TimeOfDay,
  travelMode: TravelMode,
): ComputedRoute[] {
  const origin = stops[0]!;
  const destination = stops[stops.length - 1]!;
  const directDist = Math.max(0.8, haversineKm(origin.lat, origin.lng, destination.lat, destination.lng) * 1.24);

  const variants = [
    { offset: 0.0045, factor: 1.12, road: "Main Arterial Road", bias: 5 },
    { offset: -0.003, factor: 1.05, road: "Town Connector Road", bias: -1 },
    { offset: 0, factor: 1.0, road: "Direct Bypass Link", bias: -7 },
  ];

  const computed = variants.map((v, rIdx) => {
    const coords: [number, number][] = [];
    const stretches: RouteStretch[] = [];

    for (let leg = 0; leg < stops.length - 1; leg++) {
      const a = stops[leg]!;
      const b = stops[leg + 1]!;
      const legDist = Math.max(0.5, haversineKm(a.lat, a.lng, b.lat, b.lng) * 1.2 * v.factor);
      const dLat = b.lat - a.lat;
      const dLng = b.lng - a.lng;
      const mid1: [number, number] = [a.lat + dLat * 0.35 + v.offset, a.lng + dLng * 0.35 - v.offset];
      const mid2: [number, number] = [a.lat + dLat * 0.7 + v.offset * 0.6, a.lng + dLng * 0.7 - v.offset * 0.6];
      const legPoints: [number, number][] = [[a.lat, a.lng], mid1, mid2, [b.lat, b.lng]];
      coords.push(...legPoints);

      const half1: [number, number][] = [[a.lat, a.lng], mid1, mid2];
      const half2: [number, number][] = [mid2, [b.lat, b.lng]];
      const segs = [
        { from: a.name, to: `${v.road} Junction`, road: v.road, pts: half1, km: Math.round(legDist * 5.5) / 10 },
        { from: `${v.road} Junction`, to: b.name, road: `${b.name} Main Rd`, pts: half2, km: Math.round(legDist * 4.5) / 10 },
      ];

      segs.forEach((seg) => {
        const mid = pickMidpoint(seg.pts);
        const scored = scoreStretch(seg.road, mid, seg.km, timeOfDay, travelMode, v.bias);
        const speedKmh = travelMode === "walking" ? 4.8 : legDist > 30 ? 48 : 24;
        const stretch: RouteStretch = {
          id: `fb-${rIdx}-${stretches.length}`,
          index: stretches.length,
          fromLabel: seg.from,
          toLabel: seg.to,
          roadName: seg.road,
          distanceKm: Math.max(0.2, seg.km),
          durationMin: Math.max(2, Math.round((seg.km / speedKmh) * 60)),
          score: scored.score,
          tier: scored.tier,
          metrics: scored.metrics,
          streetNote: scored.streetNote,
          coordinates: seg.pts,
          midpoint: mid,
        };
        if (scored.cautionReason) stretch.cautionReason = scored.cautionReason;
        stretches.push(stretch);
      });
    }

    const totalKm = Math.round(directDist * v.factor * 10) / 10;
    const speedKmh = travelMode === "walking" ? 4.8 : totalKm > 35 ? 48 : 24;
    const avg = (k: keyof SafetyMetrics) =>
      Math.round(stretches.reduce((acc, s) => acc + s.metrics[k], 0) / Math.max(1, stretches.length));
    const score = Math.round(
      stretches.reduce((acc, s) => acc + s.score, 0) / Math.max(1, stretches.length),
    );

    return {
      id: `fallback-${rIdx}`,
      label: "Alternative" as const,
      score,
      tier: classifySafetyTier(score),
      durationMin: Math.max(3, Math.round((totalKm / speedKmh) * 60)),
      distanceKm: totalKm,
      viaSummary: stops.length > 2 ? `via ${stops.slice(1, -1).map((s) => s.name).join(", ")}` : `via ${v.road}`,
      metrics: {
        lighting: avg("lighting"),
        crowd: avg("crowd"),
        incidents: avg("incidents"),
        road: avg("road"),
      },
      stretches,
      coordinates: coords,
      isFallback: true,
    };
  });

  return rankAndLabelRoutes(computed);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

export function formatTripShareText(
  stops: PlaceOption[],
  route: ComputedRoute,
  timeOfDay: TimeOfDay,
  travelMode: TravelMode,
  emergencySummary?: string,
): string {
  const pathNames = stops.map((s) => s.name).join(" → ");
  const timeLabel = timeOfDay === "day" ? "Day" : timeOfDay === "evening" ? "Evening" : "Late night";
  const modeLabel = travelMode === "cab" ? "Auto or cab" : "Walking";
  const stretchLines = route.stretches
    .map((s, i) => `  ${i + 1}. ${s.fromLabel} → ${s.toLabel} (${s.distanceKm} km, score ${s.score}/100)`)
    .join("\n");

  return [
    `Raksha Route Trip Share`,
    `Trip: ${pathNames}`,
    `Selected: ${route.label} route (${route.score}/100 — ${safetyTierLabel(route.tier)})`,
    `ETA: ${formatDuration(route.durationMin)} · ${route.distanceKm} km (${modeLabel}, ${timeLabel})`,
    `Stretches:`,
    stretchLines,
    `Emergency: ${emergencySummary ?? "112 (All-India) | 1091 / 181 (Women Helpline)"}`,
  ].join("\n");
}