export type TimeOfDay = "day" | "evening" | "late_night";
export type TravelMode = "cab" | "walking";
export type SafetyTier = "safer" | "caution" | "avoid";
export type HelpPointKind = "police" | "hospital" | "hub";

export interface PlaceOption {
  id: string;
  name: string;
  subtitle: string;
  city?: string;
  state?: string;
  lat: number;
  lng: number;
  group?: "Vijayawada" | "Greater Vijayawada" | "Major Indian Cities" | "Search results";
}

export interface SafetyMetrics {
  lighting: number;
  crowd: number;
  incidents: number;
  road: number;
}

export interface HelpPoint {
  id: string;
  name: string;
  kind: HelpPointKind;
  address: string;
  lat: number;
  lng: number;
  distanceKm: number;
  openNote: string;
}

export interface RouteStretch {
  id: string;
  index: number;
  fromLabel: string;
  toLabel: string;
  roadName: string;
  distanceKm: number;
  durationMin: number;
  score: number;
  tier: SafetyTier;
  metrics: SafetyMetrics;
  streetNote: string;
  cautionReason?: string;
  coordinates: [number, number][]; // [lat, lng]
  midpoint: [number, number]; // [lat, lng]
}

export interface ComputedRoute {
  id: string;
  label: "Safest" | "Alternative" | "Fastest";
  score: number;
  tier: SafetyTier;
  durationMin: number;
  distanceKm: number;
  viaSummary: string;
  metrics: SafetyMetrics;
  stretches: RouteStretch[];
  coordinates: [number, number][]; // full [lat, lng] path
  isFallback?: boolean;
}

export interface EmergencyContact {
  number: string;
  title: string;
  subtitle: string;
  href: string;
  isWhatsApp?: boolean;
}