import { useEffect, useRef } from "react";
import L from "leaflet";
import { Maximize2 } from "lucide-react";
import { safetyTierLabel } from "@/lib/route-safety";
import type { ComputedRoute, HelpPoint, PlaceOption, RouteStretch, SafetyTier } from "@/lib/route-types";

interface SafeRouteMapProps {
  stops: PlaceOption[];
  routes: ComputedRoute[];
  selectedRouteId: string | null;
  expandedStretchId: string | null;
  activeHelpPoints: HelpPoint[];
  onSelectRoute: (routeId: string) => void;
  onSelectStretch: (stretch: RouteStretch) => void;
}

function resolveCssColor(varName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return val || fallback;
}

function tierColor(tier: SafetyTier): string {
  if (tier === "safer") return resolveCssColor("--safety-safe", "#34d399");
  if (tier === "caution") return resolveCssColor("--safety-caution", "#f59e0b");
  return resolveCssColor("--safety-avoid", "#f87171");
}

function makeStopIcon(kind: "start" | "stop" | "end", label: string): L.DivIcon {
  const primary = resolveCssColor("--primary", "#ec4899");
  const fg = resolveCssColor("--primary-foreground", "#ffffff");
  const bg = kind === "stop" ? resolveCssColor("--card", "#1e1e30") : primary;
  const border = kind === "stop" ? primary : fg;
  const size = kind === "stop" ? 22 : 18;
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid ${border};box-shadow:0 2px 10px rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;color:${fg};font-size:10px;font-weight:700;">${kind === "stop" ? label : ""}</div>`,
  });
}

function makeCautionIcon(score: number): L.DivIcon {
  const color = score < 55 ? tierColor("avoid") : tierColor("caution");
  return L.divIcon({
    className: "",
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `<div style="width:22px;height:22px;border-radius:9999px;background:${color};border:2px solid #0d0e1a;box-shadow:0 2px 10px rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;color:#0d0e1a;font-size:12px;font-weight:800;">!</div>`,
  });
}

function makeHelpPointIcon(kind: HelpPoint["kind"]): L.DivIcon {
  const color =
    kind === "police"
      ? tierColor("safer")
      : kind === "hospital"
        ? resolveCssColor("--primary", "#ec4899")
        : tierColor("caution");
  const glyph = kind === "police" ? "P" : kind === "hospital" ? "+" : "H";
  return L.divIcon({
    className: "",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    html: `<div style="width:24px;height:24px;border-radius:7px;background:${color};border:2px solid #0d0e1a;box-shadow:0 3px 10px rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;color:#0d0e1a;font-size:11px;font-weight:800;">${glyph}</div>`,
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function SafeRouteMap({
  stops,
  routes,
  selectedRouteId,
  expandedStretchId,
  activeHelpPoints,
  onSelectRoute,
  onSelectStretch,
}: SafeRouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const lastFitRouteKeyRef = useRef<string>("");

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [16.512, 80.642],
      zoom: 13,
      zoomControl: false,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  const activeRoute = routes.find((r) => r.id === selectedRouteId) ?? routes[0] ?? null;

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();

    // 1. Draw unselected alternative routes subtly underneath
    for (const route of routes) {
      if (activeRoute && route.id === activeRoute.id) continue;
      if (route.coordinates.length < 2) continue;
      const altLine = L.polyline(route.coordinates, {
        color: tierColor(route.tier),
        weight: 4,
        opacity: 0.28,
        dashArray: "6 6",
      });
      altLine.on("click", () => onSelectRoute(route.id));
      altLine.bindTooltip(`${route.label} · ${route.score}/100 (${route.distanceKm} km)`, {
        sticky: true,
      });
      altLine.addTo(group);
    }

    // 2. Draw active route stretch by stretch
    let expandedCoords: [number, number][] | null = null;
    if (activeRoute) {
      for (const stretch of activeRoute.stretches) {
        if (stretch.coordinates.length < 2) continue;
        const isExpanded = stretch.id === expandedStretchId;
        const color = tierColor(stretch.tier);

        if (isExpanded) {
          expandedCoords = stretch.coordinates;
          L.polyline(stretch.coordinates, {
            color,
            weight: 14,
            opacity: 0.26,
            lineCap: "round",
          }).addTo(group);
        }

        const line = L.polyline(stretch.coordinates, {
          color,
          weight: isExpanded ? 7 : 5.5,
          opacity: expandedStretchId && !isExpanded ? 0.52 : 0.96,
          lineCap: "round",
          lineJoin: "round",
        });
        line.on("click", () => onSelectStretch(stretch));
        line.bindTooltip(
          `${escapeHtml(stretch.fromLabel)} → ${escapeHtml(stretch.toLabel)} · ${stretch.score}/100`,
          { sticky: true },
        );
        line.addTo(group);

        if (stretch.score < 65) {
          const warn = L.marker(stretch.midpoint, { icon: makeCautionIcon(stretch.score) });
          warn.bindPopup(
            `<div style="min-width:170px">
              <div style="font-weight:700;font-size:12px;margin-bottom:3px">${escapeHtml(stretch.roadName)}</div>
              <div style="font-size:11px;opacity:0.85;margin-bottom:4px">Safety score: <strong>${stretch.score}/100</strong> (${safetyTierLabel(stretch.tier)})</div>
              <div style="font-size:11px;opacity:0.9">${escapeHtml(stretch.cautionReason ?? stretch.streetNote)}</div>
            </div>`,
          );
          warn.addTo(group);
        }
      }
    }

    // 3. Draw nearby help points for the expanded stretch
    for (const hp of activeHelpPoints) {
      const marker = L.marker([hp.lat, hp.lng], { icon: makeHelpPointIcon(hp.kind) });
      const kindTitle =
        hp.kind === "police" ? "Police station" : hp.kind === "hospital" ? "Hospital" : "24h Hub";
      marker.bindPopup(
        `<div style="min-width:170px">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.7">${kindTitle} · ${hp.distanceKm} km</div>
          <div style="font-weight:700;font-size:12px;margin:2px 0">${escapeHtml(hp.name)}</div>
          <div style="font-size:11px;opacity:0.85">${escapeHtml(hp.address)}</div>
          <div style="font-size:11px;opacity:0.75;margin-top:2px">${escapeHtml(hp.openNote)}</div>
        </div>`,
      );
      marker.addTo(group);
    }

    // 4. Draw start, intermediate stops, and destination pins
    stops.forEach((stop, idx) => {
      const kind = idx === 0 ? "start" : idx === stops.length - 1 ? "end" : "stop";
      const marker = L.marker([stop.lat, stop.lng], {
        icon: makeStopIcon(kind, String(idx)),
        zIndexOffset: 500,
      });
      const roleLabel =
        kind === "start" ? "Start" : kind === "end" ? "Destination" : `Stop ${idx}`;
      marker.bindPopup(
        `<div><div style="font-size:10px;opacity:0.7;text-transform:uppercase">${roleLabel}</div><div style="font-weight:700;font-size:12px">${escapeHtml(stop.name)}</div><div style="font-size:11px;opacity:0.8">${escapeHtml(stop.subtitle)}</div></div>`,
      );
      marker.addTo(group);
    });

    // 5. Fit bounds nicely to expanded stretch or full route
    if (expandedCoords && expandedCoords.length >= 2) {
      const bounds = L.latLngBounds(expandedCoords);
      activeHelpPoints.forEach((hp) => bounds.extend([hp.lat, hp.lng]));
      map.fitBounds(bounds, { padding: [56, 56], maxZoom: 15, animate: true });
    } else if (activeRoute && activeRoute.coordinates.length >= 2) {
      const routeKey = `${stops.map((s) => s.id).join("|")}-${activeRoute.id}`;
      if (lastFitRouteKeyRef.current !== routeKey) {
        lastFitRouteKeyRef.current = routeKey;
        map.fitBounds(L.latLngBounds(activeRoute.coordinates), {
          padding: [48, 48],
          maxZoom: 15,
          animate: true,
        });
      }
    } else if (stops.length >= 2) {
      map.fitBounds(
        L.latLngBounds(stops.map((s) => [s.lat, s.lng] as [number, number])),
        { padding: [56, 56], maxZoom: 14 },
      );
    }
  }, [stops, routes, activeRoute, expandedStretchId, activeHelpPoints, onSelectRoute, onSelectStretch]);

  const handleFitRoute = () => {
    const map = mapRef.current;
    if (!map) return;
    if (activeRoute && activeRoute.coordinates.length >= 2) {
      map.fitBounds(L.latLngBounds(activeRoute.coordinates), { padding: [48, 48], animate: true });
    } else if (stops.length >= 2) {
      map.fitBounds(
        L.latLngBounds(stops.map((s) => [s.lat, s.lng] as [number, number])),
        { padding: [56, 56], animate: true },
      );
    }
  };

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" aria-label="Interactive India safe route map" />

      <button
        type="button"
        onClick={handleFitRoute}
        aria-label="Fit full route in view"
        className="absolute right-3 top-3 z-[400] inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/90 px-3 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur-sm transition-colors hover:bg-accent"
      >
        <Maximize2 className="h-3.5 w-3.5 text-primary" />
        Fit route
      </button>

      <div className="absolute bottom-16 left-3 z-[400] rounded-xl border border-border bg-card/92 px-3 py-2.5 text-xs shadow-lg backdrop-blur-sm lg:bottom-5">
        <ul className="space-y-1.5">
          <li className="flex items-center gap-2 text-foreground">
            <span className="h-1 w-3.5 rounded-full bg-safety-safe" />
            Safer
          </li>
          <li className="flex items-center gap-2 text-foreground">
            <span className="h-1 w-3.5 rounded-full bg-safety-caution" />
            Use caution
          </li>
          <li className="flex items-center gap-2 text-foreground">
            <span className="h-1 w-3.5 rounded-full bg-safety-avoid" />
            Avoid if possible
          </li>
        </ul>
        {activeHelpPoints.length > 0 && (
          <div className="mt-2 border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
            <span className="font-semibold text-safety-safe">P</span> Police ·{" "}
            <span className="font-semibold text-primary">+</span> Hospital ·{" "}
            <span className="font-semibold text-safety-caution">H</span> 24h Hub
          </div>
        )}
      </div>
    </div>
  );
}