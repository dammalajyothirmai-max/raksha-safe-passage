import {
  ArrowUpDown,
  CarTaxiFront,
  Footprints,
  LocateFixed,
  Loader2,
  PhoneCall,
  Plus,
  Shield,
  X,
} from "lucide-react";
import { PlaceSearchInput } from "@/components/PlaceSearchInput";
import type { PlaceOption, TimeOfDay, TravelMode } from "@/lib/route-types";
import { cn } from "@/lib/utils";

interface RoutePlannerControlsProps {
  origin: PlaceOption;
  destination: PlaceOption;
  viaStops: Array<PlaceOption | null>;
  timeOfDay: TimeOfDay;
  travelMode: TravelMode;
  locating: boolean;
  onOriginChange: (place: PlaceOption) => void;
  onDestinationChange: (place: PlaceOption) => void;
  onSwap: () => void;
  onAddStop: () => void;
  onStopChange: (index: number, place: PlaceOption) => void;
  onRemoveStop: (index: number) => void;
  onLocateMe: () => void;
  onTimeChange: (t: TimeOfDay) => void;
  onModeChange: (m: TravelMode) => void;
}

const TIME_OPTIONS: Array<{ value: TimeOfDay; label: string }> = [
  { value: "day", label: "Day" },
  { value: "evening", label: "Evening" },
  { value: "late_night", label: "Late night" },
];

export function RoutePlannerControls({
  origin,
  destination,
  viaStops,
  timeOfDay,
  travelMode,
  locating,
  onOriginChange,
  onDestinationChange,
  onSwap,
  onAddStop,
  onStopChange,
  onRemoveStop,
  onLocateMe,
  onTimeChange,
  onModeChange,
}: RoutePlannerControlsProps) {
  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Shield className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-foreground">
              Raksha Route
            </h1>
            <p className="truncate text-xs text-muted-foreground">Safer ways across India</p>
          </div>
        </div>
        <a
          href="tel:112"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emergency px-3.5 py-2 text-xs font-semibold text-emergency-foreground transition-opacity hover:opacity-90"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          Call 112
        </a>
      </header>

      <div className="space-y-2.5">
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1 space-y-2.5">
            <PlaceSearchInput
              id="route-from"
              label="From"
              value={origin}
              onChange={onOriginChange}
            />

            {viaStops.map((stop, idx) => (
              <div key={idx} className="flex items-end gap-1.5">
                <div className="min-w-0 flex-1">
                  <PlaceSearchInput
                    id={`route-stop-${idx}`}
                    label={`Stop ${idx + 1}`}
                    value={stop}
                    onChange={(p) => onStopChange(idx, p)}
                    placeholder="Add a stop anywhere in India..."
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveStop(idx)}
                  aria-label={`Remove stop ${idx + 1}`}
                  className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}

            <PlaceSearchInput
              id="route-to"
              label="To"
              value={destination}
              onChange={onDestinationChange}
            />
          </div>

          <button
            type="button"
            onClick={onSwap}
            aria-label="Swap start and destination"
            title="Swap From and To"
            className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-foreground transition-colors hover:bg-accent"
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onLocateMe}
            disabled={locating}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent disabled:opacity-60"
          >
            {locating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LocateFixed className="h-3.5 w-3.5" />
            )}
            Start from my location
          </button>

          <button
            type="button"
            onClick={onAddStop}
            disabled={viaStops.length >= 3}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-45"
          >
            <Plus className="h-3.5 w-3.5 text-primary" />
            {viaStops.length >= 3 ? "Max 3 stops" : "Add stop"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 rounded-full bg-secondary p-1" role="group" aria-label="Time of day">
        {TIME_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onTimeChange(opt.value)}
            aria-pressed={timeOfDay === opt.value}
            className={cn(
              "rounded-full py-1.5 text-xs font-semibold transition-colors",
              timeOfDay === opt.value
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 rounded-full bg-secondary p-1" role="group" aria-label="Travel mode">
        <button
          type="button"
          onClick={() => onModeChange("cab")}
          aria-pressed={travelMode === "cab"}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-colors",
            travelMode === "cab"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <CarTaxiFront className="h-3.5 w-3.5" />
          Auto or cab
        </button>
        <button
          type="button"
          onClick={() => onModeChange("walking")}
          aria-pressed={travelMode === "walking"}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-colors",
            travelMode === "walking"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Footprints className="h-3.5 w-3.5" />
          Walking
        </button>
      </div>
    </div>
  );
}