import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, ChevronDown, Loader2, MapPin, Search } from "lucide-react";
import { INDIA_PRESET_PLACES } from "@/data/india-presets";
import { searchIndiaPlaces } from "@/lib/routing.functions";
import type { PlaceOption } from "@/lib/route-types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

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
  const [remoteResults, setRemoteResults] = useState<PlaceOption[]>([]);
  const [loading, setLoading] = useState(false);
  const searchPlacesFn = useServerFn(searchIndiaPlaces);

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDIA_PRESET_PLACES;
    return INDIA_PRESET_PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        (p.city?.toLowerCase().includes(q) ?? false),
    );
  }, [query]);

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
    for (const p of filteredPresets) {
      const key = p.group ?? "Vijayawada";
      if (!groups[key]) groups[key] = [];
      groups[key]!.push(p);
    }
    return Object.entries(groups);
  }, [filteredPresets]);

  const handlePick = (place: PlaceOption) => {
    onChange(place);
    setOpen(false);
    setQuery("");
  };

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
          className="w-[var(--radix-popover-trigger-width)] min-w-[260px] p-0 border-border bg-popover"
        >
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type any city, area, station or street in India..."
              autoFocus
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />}
          </div>
          <div className="max-h-72 overflow-y-auto p-1.5" role="listbox">
            {query.trim().length >= 2 && (
              <div className="mb-1.5">
                <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  All-India Search
                </p>
                {loading && remoteResults.length === 0 ? (
                  <p className="px-2 py-2 text-xs text-muted-foreground">Searching places across India...</p>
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
                    No extra map matches — try a city or landmark name.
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
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}