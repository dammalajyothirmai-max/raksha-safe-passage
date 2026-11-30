import { describe, expect, it } from "vitest";
import {
  INDIA_CITY_DIRECTORY,
  INDIA_CITY_DIRECTORY_COUNT,
  INDIA_STATE_COUNT,
} from "@/data/india-cities";
import { FEATURED_PLACES, INDIA_PRESET_PLACES } from "@/data/india-presets";

describe("all-India city and town directory", () => {
  it("includes 4,328 deduplicated places across all 36 states and union territories", () => {
    expect(INDIA_CITY_DIRECTORY).toHaveLength(INDIA_CITY_DIRECTORY_COUNT);
    expect(INDIA_CITY_DIRECTORY_COUNT).toBe(4328);
    expect(INDIA_STATE_COUNT).toBe(36);
    expect(new Set(INDIA_CITY_DIRECTORY.map((place) => place.state)).size).toBe(36);
    expect(
      new Set(INDIA_CITY_DIRECTORY.map((place) => `${place.state}:${place.name.toLowerCase()}`)).size,
    ).toBe(INDIA_CITY_DIRECTORY_COUNT);
  });

  it("keeps every directory place selectable for routing within India", () => {
    for (const place of INDIA_CITY_DIRECTORY) {
      expect(place.id).toMatch(/^in-city-\d+$/);
      expect(place.lat).toBeGreaterThanOrEqual(6);
      expect(place.lat).toBeLessThanOrEqual(38);
      expect(place.lng).toBeGreaterThanOrEqual(67);
      expect(place.lng).toBeLessThanOrEqual(98);
      expect(place.group).toBe(place.state);
    }
    expect(INDIA_PRESET_PLACES).toHaveLength(FEATURED_PLACES.length + INDIA_CITY_DIRECTORY_COUNT);
  });
});
