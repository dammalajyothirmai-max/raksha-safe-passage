import { describe, expect, it } from "vitest";
import { INDIA_CITY_DIRECTORY } from "@/data/india-cities";
import { DEFAULT_DESTINATION, DEFAULT_ORIGIN, FEATURED_PLACES } from "@/data/india-presets";
import {
  formatRouteHelplinesSummary,
  getHelplinesForRoute,
  resolvePlaceHelplineProfile,
} from "@/lib/route-helplines";
import type { PlaceOption } from "@/lib/route-types";

describe("route-aware Indian emergency helplines", () => {
  it("keeps Vijayawada police helplines for the default Vijayawada route", () => {
    const groups = getHelplinesForRoute([DEFAULT_ORIGIN, DEFAULT_DESTINATION], 4.2);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.heading).toBe("Vijayawada police helplines");
    expect(groups[0]?.contacts.map((c) => c.number)).toContain("0866 2576956");
    expect(groups[0]?.contacts.map((c) => c.number)).toContain("79934 85111");
  });

  it("switches to city-specific helplines for Hyderabad, Bengaluru, Mumbai, Delhi, and Kochi", () => {
    const hitech = FEATURED_PLACES.find((p) => p.id === "in-hyd-hitech")!;
    const secunderabad = FEATURED_PLACES.find((p) => p.id === "in-hyd-secunderabad")!;
    const hydGroups = getHelplinesForRoute([hitech, secunderabad], 18);
    expect(hydGroups).toHaveLength(1);
    expect(hydGroups[0]?.heading).toBe("Hyderabad police helplines");
    expect(hydGroups[0]?.contacts.map((c) => c.number)).toContain("94906 16555");

    const mgRoad = FEATURED_PLACES.find((p) => p.id === "in-blr-mg")!;
    const koramangala = FEATURED_PLACES.find((p) => p.id === "in-blr-koramangala")!;
    const blrGroups = getHelplinesForRoute([mgRoad, koramangala], 7);
    expect(blrGroups[0]?.heading).toBe("Bengaluru police helplines");
    expect(blrGroups[0]?.contacts.map((c) => c.number)).toContain("94808 01000");

    const bandra = FEATURED_PLACES.find((p) => p.id === "in-mum-bandra")!;
    const mumGroups = getHelplinesForRoute([bandra], 5);
    expect(mumGroups[0]?.contacts.map((c) => c.number)).toContain("103");

    const cp = FEATURED_PLACES.find((p) => p.id === "in-del-cp")!;
    const delGroups = getHelplinesForRoute([cp], 6);
    expect(delGroups[0]?.contacts.map((c) => c.number)).toContain("011 27491106");

    const kochi = INDIA_CITY_DIRECTORY.find((p) => p.name === "Kochi" && p.state === "Kerala")!;
    const kochiGroups = getHelplinesForRoute([kochi], 10);
    expect(kochiGroups[0]?.contacts.map((c) => c.number)).toContain("1515");
  });

  it("combines origin and destination regions and adds highway 1033 for interstate routes", () => {
    const hyderabad = FEATURED_PLACES.find((p) => p.id === "in-hyd-hitech")!;
    const bengaluru = FEATURED_PLACES.find((p) => p.id === "in-blr-mg")!;
    const groups = getHelplinesForRoute([hyderabad, bengaluru], 570);

    const headings = groups.map((g) => g.heading);
    expect(headings).toContain("Hyderabad police helplines");
    expect(headings).toContain("Bengaluru police helplines");
    expect(headings).toContain("Highway & intercity travel");

    const allNumbers = groups.flatMap((g) => g.contacts.map((c) => c.number.replace(/\s+/g, "")));
    expect(new Set(allNumbers).size).toBe(allNumbers.length);
    expect(allNumbers).toContain("1033");

    const summary = formatRouteHelplinesSummary([hyderabad, bengaluru], 570);
    expect(summary).toContain("040 27852355");
    expect(summary).toContain("94808 01000");
  });

  it("resolves valid helplines for every state and UT across India", () => {
    const seenStates = new Set<string>();
    for (const place of INDIA_CITY_DIRECTORY) {
      if (!place.state || seenStates.has(place.state)) continue;
      seenStates.add(place.state);
      const profile = resolvePlaceHelplineProfile(place);
      expect(profile.contacts.length).toBeGreaterThanOrEqual(2);
      for (const c of profile.contacts) {
        expect(c.href).toMatch(/^(tel:|https:\/\/wa\.me\/)/);
      }
    }
    expect(seenStates.size).toBe(36);
  });

  it("falls back to nearest city or state by coordinates when metadata is missing", () => {
    const rawGeoPoint: PlaceOption = {
      id: "geo-mumbai",
      name: "Current location",
      subtitle: "India",
      lat: 19.076,
      lng: 72.8777,
    };
    const profile = resolvePlaceHelplineProfile(rawGeoPoint);
    expect(profile.key).toBe("city:mumbai");
  });
});