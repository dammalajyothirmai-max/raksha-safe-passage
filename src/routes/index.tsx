import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { List, Map as MapIcon } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_DESTINATION, DEFAULT_ORIGIN } from "@/data/india-presets";
import { EmergencyContactsSection } from "@/components/EmergencyContactsSection";
import { RouteCardsList } from "@/components/RouteCardsList";
import { RoutePlannerControls } from "@/components/RoutePlannerControls";
import { formatRouteHelplinesSummary } from "@/lib/route-helplines";
import { formatTripShareText } from "@/lib/route-safety";
import {
  getStretchHelpPoints,
  planIndiaRoutes,
  reverseGeocodeIndia,
} from "@/lib/routing.functions";
import type {
  ComputedRoute,
  HelpPoint,
  PlaceOption,
  RouteStretch,
  TimeOfDay,
  TravelMode,
} from "@/lib/route-types";
import { cn } from "@/lib/utils";

const SafeRouteMap = lazy(() => import("@/components/SafeRouteMap"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Raksha Route — Safer ways across India" },
      {
        name: "description",
        content:
          "Plan safer routes anywhere in India with stretch-by-stretch safety scores, nearby police stations, hospitals, 24-hour hubs, and instant emergency helplines.",
      },
      { property: "og:title", content: "Raksha Route — Safer ways across India" },
      {
        property: "og:description",
        content:
          "Compare safer routes anywhere in India with multi-stop planning, clickable stretch details, and nearby help points.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [origin, setOrigin] = useState<PlaceOption>(DEFAULT_ORIGIN);
  const [destination, setDestination] = useState<PlaceOption>(DEFAULT_DESTINATION);
  const [viaStops, setViaStops] = useState<Array<PlaceOption | null>>([]);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("day");
  const [travelMode, setTravelMode] = useState<TravelMode>("cab");
  const [routes, setRoutes] = useState<ComputedRoute[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [expandedStretchId, setExpandedStretchId] = useState<string | null>(null);
  const [helpPointsByStretch, setHelpPointsByStretch] = useState<Record<string, HelpPoint[]>>({});
  const [loadingHelpStretchId, setLoadingHelpStretchId] = useState<string | null>(null);
  const [loadingRoutes, setLoadingRoutes] = useState<boolean>(true);
  const [locating, setLocating] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<"routes" | "map">("routes");

  const planRoutesFn = useServerFn(planIndiaRoutes);
  const reverseGeocodeFn = useServerFn(reverseGeocodeIndia);
  const getHelpPointsFn = useServerFn(getStretchHelpPoints);

  const activeStops = useMemo<PlaceOption[]>(() => {
    const validStops = viaStops.filter((s): s is PlaceOption => s !== null);
    return [origin, ...validStops, destination];
  }, [origin, viaStops, destination]);

  useEffect(() => {
    if (origin.id === destination.id && viaStops.filter(Boolean).length === 0) {
      toast.error("Choose a different start and destination.");
      return;
    }

    let cancelled = false;
    setLoadingRoutes(true);
    setExpandedStretchId(null);

    planRoutesFn({
      data: {
        stops: activeStops,
        timeOfDay,
        travelMode,
      },
    })
      .then((computed) => {
        if (cancelled) return;
        setRoutes(computed);
        setSelectedRouteId(computed[0]?.id ?? null);
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Could not load routes right now. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRoutes(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeStops, timeOfDay, travelMode, origin.id, destination.id, viaStops, planRoutesFn]);

  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) ?? routes[0] ?? null,
    [routes, selectedRouteId],
  );

  const activeHelpPoints = useMemo(
    () => (expandedStretchId ? (helpPointsByStretch[expandedStretchId] ?? []) : []),
    [expandedStretchId, helpPointsByStretch],
  );

  const handleToggleStretch = useCallback(
    async (stretch: RouteStretch) => {
      if (expandedStretchId === stretch.id) {
        setExpandedStretchId(null);
        return;
      }
      setExpandedStretchId(stretch.id);
      if (helpPointsByStretch[stretch.id]) return;

      setLoadingHelpStretchId(stretch.id);
      try {
        const pts = await getHelpPointsFn({
          data: {
            lat: stretch.midpoint[0],
            lng: stretch.midpoint[1],
            stretchDistanceKm: stretch.distanceKm,
          },
        });
        setHelpPointsByStretch((prev) => ({ ...prev, [stretch.id]: pts }));
      } catch {
        setHelpPointsByStretch((prev) => ({ ...prev, [stretch.id]: [] }));
      } finally {
        setLoadingHelpStretchId((cur) => (cur === stretch.id ? null : cur));
      }
    },
    [expandedStretchId, helpPointsByStretch, getHelpPointsFn],
  );

  const handleLocateMe = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast.error("Location access is unavailable in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        if (latitude < 6 || latitude > 38 || longitude < 67 || longitude > 98) {
          toast.error("Your current location appears outside India. Pick any place in India.");
          setLocating(false);
          return;
        }
        try {
          const place = await reverseGeocodeFn({ data: { lat: latitude, lng: longitude } });
          setOrigin(place);
          toast.success(`Starting from ${place.name}`);
        } catch {
          toast.error("Could not identify your area. Try searching your locality.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        toast.error("Location permission denied. Search any starting point in India.");
        setLocating(false);
      },
      { timeout: 8000 },
    );
  };

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
    setViaStops((prev) => [...prev].reverse());
  };

  const handleAddStop = () => {
    setViaStops((prev) => (prev.length < 3 ? [...prev, null] : prev));
  };

  const handleStopChange = (index: number, place: PlaceOption) => {
    setViaStops((prev) => prev.map((item, i) => (i === index ? place : item)));
  };

  const handleRemoveStop = (index: number) => {
    setViaStops((prev) => prev.filter((_, i) => i !== index));
  };

  const handleShareTrip = async () => {
    if (!selectedRoute) return;
    const emergencyLine = formatRouteHelplinesSummary(activeStops, selectedRoute.distanceKm);
    const text = formatTripShareText(activeStops, selectedRoute, timeOfDay, travelMode, emergencyLine);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Raksha Route Trip", text });
        return;
      } catch {
        // Fall through to clipboard copy if user dismisses native share
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Trip details copied. Paste them to someone you trust.");
    } catch {
      toast.error("Could not copy automatically. Please try again.");
    }
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground lg:flex-row">
      <aside
        className={cn(
          "flex h-full w-full flex-col overflow-y-auto border-b border-border bg-sidebar lg:w-[400px] lg:shrink-0 lg:border-b-0 lg:border-r",
          mobileTab === "map" ? "hidden lg:flex" : "flex",
        )}
      >
        <div className="space-y-5 p-4 pb-20 lg:pb-6">
          <RoutePlannerControls
            origin={origin}
            destination={destination}
            viaStops={viaStops}
            timeOfDay={timeOfDay}
            travelMode={travelMode}
            locating={locating}
            onOriginChange={setOrigin}
            onDestinationChange={setDestination}
            onSwap={handleSwap}
            onAddStop={handleAddStop}
            onStopChange={handleStopChange}
            onRemoveStop={handleRemoveStop}
            onLocateMe={handleLocateMe}
            onTimeChange={setTimeOfDay}
            onModeChange={setTravelMode}
          />

          <RouteCardsList
            routes={routes}
            selectedRouteId={selectedRouteId}
            expandedStretchId={expandedStretchId}
            helpPointsByStretch={helpPointsByStretch}
            loadingHelpStretchId={loadingHelpStretchId}
            loadingRoutes={loadingRoutes}
            onSelectRoute={(id) => {
              setSelectedRouteId(id);
              setExpandedStretchId(null);
            }}
            onToggleStretch={handleToggleStretch}
          />

          <EmergencyContactsSection
            stops={activeStops}
            routeDistanceKm={selectedRoute?.distanceKm ?? 0}
            onShareTrip={handleShareTrip}
            canShare={selectedRoute !== null}
          />
        </div>
      </aside>

      <main
        className={cn(
          "relative flex-1 bg-background",
          mobileTab === "routes" ? "hidden lg:block" : "block h-full",
        )}
      >
        <ClientOnly
          fallback={
            <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
              Loading India route map...
            </div>
          }
        >
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                Loading India route map...
              </div>
            }
          >
            <SafeRouteMap
              stops={activeStops}
              routes={routes}
              selectedRouteId={selectedRouteId}
              expandedStretchId={expandedStretchId}
              activeHelpPoints={activeHelpPoints}
              onSelectRoute={(id) => {
                setSelectedRouteId(id);
                setExpandedStretchId(null);
              }}
              onSelectStretch={handleToggleStretch}
            />
          </Suspense>
        </ClientOnly>
      </main>

      <nav
        aria-label="Mobile view switcher"
        className="fixed inset-x-0 bottom-0 z-[500] grid grid-cols-2 border-t border-border bg-card/95 backdrop-blur-md lg:hidden"
      >
        <button
          type="button"
          onClick={() => setMobileTab("routes")}
          className={cn(
            "flex items-center justify-center gap-2 py-3 text-xs font-semibold",
            mobileTab === "routes" ? "text-primary" : "text-muted-foreground",
          )}
        >
          <List className="h-4 w-4" />
          Routes & details
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("map")}
          className={cn(
            "flex items-center justify-center gap-2 py-3 text-xs font-semibold",
            mobileTab === "map" ? "text-primary" : "text-muted-foreground",
          )}
        >
          <MapIcon className="h-4 w-4" />
          Map view
        </button>
      </nav>
    </div>
  );
}
