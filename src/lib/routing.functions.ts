import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  getStretchHelpPointsServer,
  planIndiaRoutesServer,
  reverseGeocodeIndiaServer,
  searchIndiaPlacesServer,
} from "@/lib/routing.server";

const placeSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  subtitle: z.string(),
  city: z.string().optional(),
  state: z.string().optional(),
  lat: z.number().min(6).max(38),
  lng: z.number().min(67).max(98),
  group: z
    .enum(["Vijayawada", "Greater Vijayawada", "Major Indian Cities", "Search results"])
    .optional(),
});

export const searchIndiaPlaces = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ query: z.string() }).parse(data))
  .handler(async ({ data }) => {
    return searchIndiaPlacesServer(data.query);
  });

export const reverseGeocodeIndia = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) =>
    z.object({ lat: z.number().min(6).max(38), lng: z.number().min(67).max(98) }).parse(data),
  )
  .handler(async ({ data }) => {
    return reverseGeocodeIndiaServer(data.lat, data.lng);
  });

export const planIndiaRoutes = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        stops: z.array(placeSchema).min(2).max(5),
        timeOfDay: z.enum(["day", "evening", "late_night"]),
        travelMode: z.enum(["cab", "walking"]),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const cleanStops = data.stops.map((s) => {
      const place: {
        id: string;
        name: string;
        subtitle: string;
        lat: number;
        lng: number;
        city?: string;
        state?: string;
        group?: "Vijayawada" | "Greater Vijayawada" | "Major Indian Cities" | "Search results";
      } = {
        id: s.id,
        name: s.name,
        subtitle: s.subtitle,
        lat: s.lat,
        lng: s.lng,
      };
      if (s.city) place.city = s.city;
      if (s.state) place.state = s.state;
      if (s.group) place.group = s.group;
      return place;
    });
    return planIndiaRoutesServer(cleanStops, data.timeOfDay, data.travelMode);
  });

export const getStretchHelpPoints = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) =>
    z
      .object({
        lat: z.number().min(6).max(38),
        lng: z.number().min(67).max(98),
        stretchDistanceKm: z.number().min(0).max(3000),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    return getStretchHelpPointsServer(data.lat, data.lng, data.stretchDistanceKm);
  });