import { describe, expect, it } from "vitest";
import { DEFAULT_DESTINATION, DEFAULT_ORIGIN, INDIA_PRESET_PLACES } from "@/data/india-presets";
import {
  buildFallbackRoutes,
  classifySafetyTier,
  formatTripShareText,
  haversineKm,
  scoreStretch,
} from "@/lib/route-safety";

describe("Raksha Route India safety engine", () => {
  it("classifies safety tiers at 75 and 55 boundaries", () => {
    expect(classifySafetyTier(75)).toBe("safer");
    expect(classifySafetyTier(74)).toBe("caution");
    expect(classifySafetyTier(55)).toBe("caution");
    expect(classifySafetyTier(54)).toBe("avoid");
  });

  it("lowers stretch safety scores late at night compared to daytime", () => {
    const day = scoreStretch("MG Road", [16.506, 80.642], 2.1, "day", "cab", 0);
    const lateNight = scoreStretch("MG Road", [16.506, 80.642], 2.1, "late_night", "cab", 0);
    expect(lateNight.score).toBeLessThan(day.score);
    expect(lateNight.metrics.lighting).toBeLessThan(day.metrics.lighting);
  });

  it("builds ranked routes with stretches across any two Indian cities", () => {
    const hyderabad = INDIA_PRESET_PLACES.find((p) => p.id === "in-hyd-hitech")!;
    const bengaluru = INDIA_PRESET_PLACES.find((p) => p.id === "in-blr-mg")!;
    const routes = buildFallbackRoutes([hyderabad, bengaluru], "evening", "cab");

    expect(routes).toHaveLength(3);
    expect(routes[0]?.label).toBe("Safest");
    expect(new Set(routes.map((r) => r.label)).size).toBe(3);
    expect(routes[0]!.score).toBeGreaterThanOrEqual(routes[1]!.score);
    expect(routes[0]!.stretches.length).toBeGreaterThanOrEqual(2);
    expect(haversineKm(hyderabad.lat, hyderabad.lng, bengaluru.lat, bengaluru.lng)).toBeGreaterThan(
      450,
    );
  });

  it("stitches multi-stop routes and formats shareable trip text with stops", () => {
    const gannavaram = INDIA_PRESET_PLACES.find((p) => p.id === "gvja-gannavaram")!;
    const stops = [DEFAULT_ORIGIN, DEFAULT_DESTINATION, gannavaram];
    const routes = buildFallbackRoutes(stops, "late_night", "cab");
    const safest = routes[0]!;

    expect(safest.viaSummary).toContain("Benz Circle");
    expect(safest.stretches.length).toBeGreaterThanOrEqual(4);

    const shareText = formatTripShareText(stops, safest, "late_night", "cab");
    expect(shareText).toContain("Machavaram → Benz Circle → Vijayawada Airport (Gannavaram)");
    expect(shareText).toContain("112");
  });
});