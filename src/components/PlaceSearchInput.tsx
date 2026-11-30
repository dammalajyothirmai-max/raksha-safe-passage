import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, ChevronDown, Loader2, MapPin, Search } from "lucide-react";
import {
  INDIA_CITY_DIRECTORY_COUNT,
  INDIA_STATE_COUNT,
} from "@/data/india-cities";
import { FEATURED_PLACES, INDIA_PRESET_PLACES } from "@/data/india-presets";
import { searchIndiaPlaces } from "@/lib/routing.functions";
import type { PlaceOption } from "@/lib/route-types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const MAX_LOCAL_RESULTS = 120;

interface PlaceSearchInputProps {
  label: string;
  value: PlaceOption | null;
  onChange: (place: PlaceOption) => void;
  placeholder?: string;
  id?: string;
}

export function PlaceSearchInput({
  label,
  value,
  onChange,
  placeholder = "Search any place in India...",
  id,
}: PlaceSearchInputProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [remoteResults, setRemoteResults] = useState<PlaceOption[]>([]);
  const [loading, setLoading] = useState(false);
  const searchPlacesFn = useServerFn(searchIndiaPlaces);

  const filteredPresets = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return FEATURED_PLACES;
    return INDIA_PRESET_PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        (p.city?.toLowerCase().includes(q) ?? false) ||
        (p.state?.toLowerCase().includes(q) ?? false),
    );
  }, [deferredQuery]);

  const visiblePresets = useMemo(
    () => filteredPresets.slice(0, MAX_LOCAL_RESULTS),
    [filteredPresets],
  );

  useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.length < 2) {
      setRemoteResults([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchPlacesFn({ data: { query: trimmed } });
        if (!cancelled) setRemoteResults(results);
      } catch {
        if (!cancelled) setRemoteResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 260);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, searchPlacesFn]);

  const groupedPresets = useMemo(() => {
    const groups: Record<string, PlaceOption[]> = {};
    for (const p of visiblePresets) {
      const key = p.group ?? "Vijayawada";
      if (!groups[key]) groups[key] = [];
      groups[key]!.push(p);
    }
    return Object.entries(groups);
  }, [visiblePresets]);

  const handlePick = (place: PlaceOption) => {
    onChange(place);
    setOpen(false);
    setQuery("");
  };

  const hasQuery = query.trim().length >= 2;

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-label={label}
            className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 text-left text-sm text-foreground transition-colors hover:border-ring/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate font-medium">
              {value ? value.name : <span className="text-muted-foreground">{placeholder}</span>}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={6}
          className="w-[var(--radix-popover-trigger-width)] min-w-[260px] border-border bg-popover p-0"
        >
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="City, town, state, station or landmark..."
              aria-label={`${label} search`}
              autoFocus
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />}
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/45 px-3 py-1.5 text-[10px] text-muted-foreground">
            <span>
              {deferredQuery.trim()
                ? `${filteredPresets.length.toLocaleString("en-IN")} directory matches`
                : `${INDIA_CITY_DIRECTORY_COUNT.toLocaleString("en-IN")} cities & towns`}
            </span>
            <span>{INDIA_STATE_COUNT} states & UTs</span>
          </div>

          <div className="max-h-72 overflow-y-auto p-1.5" role="listbox">
            {hasQuery && (
              <div className="mb-1.5">
                <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Live map search
                </p>
                {loading && remoteResults.length === 0 ? (
                  <p className="px-2 py-2 text-xs text-muted-foreground">Searching more places across India...</p>
                ) : remoteResults.length > 0 ? (
                  remoteResults.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      role="option"
                      aria-selected={value?.id === place.id}
                      onClick={() => handlePick(place)}
                      className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent"
                    >
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-foreground">{place.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{place.subtitle}</span>
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-2 py-1.5 text-xs text-muted-foreground">
                    No extra landmark matches — directory results are below.
                  </p>
                )}
              </div>
            )}

            {groupedPresets.map(([groupName, items]) => (
              <div key={groupName} className="mb-1">
                <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {groupName}
                </p>
                {items.map((place) => {
                  const selected = value?.id === place.id;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handlePick(place)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent",
                        selected && "bg-accent/70",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-foreground">{place.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{place.subtitle}</span>
                      </span>
                      {selected && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
                    </button>
                  );
                })}
              </div>
            ))}

            {filteredPresets.length > MAX_LOCAL_RESULTS && (
              <p className="px-2 py-2 text-center text-xs text-muted-foreground">
                Showing the first {MAX_LOCAL_RESULTS} matches — keep typing to narrow it down.
              </p>
            )}

            {hasQuery && !loading && filteredPresets.length === 0 && remoteResults.length === 0 && (
              <p className="px-2 py-4 text-center text-xs text-muted-foreground">
                No places found. Try a nearby city, district, or landmark.
              </p>
            )}
          </div>

          <div className="border-t border-border px-3 py-1.5 text-center text-[10px] text-muted-foreground">
            Instant local directory ·{" "}
            <a
              href="https://github.com/dr5hn/countries-states-cities-database"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              City data: CSC / ODbL
            </a>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
