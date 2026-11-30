import {
  AlertTriangle,
  Building2,
  ChevronDown,
  ChevronUp,
  Clock,
  Hospital,
  Loader2,
  MapPin,
  Route as RouteIcon,
  ShieldCheck,
} from "lucide-react";
import { formatDuration, safetyTierLabel } from "@/lib/route-safety";
import type { ComputedRoute, HelpPoint, RouteStretch, SafetyTier } from "@/lib/route-types";
import { cn } from "@/lib/utils";

interface RouteCardsListProps {
  routes: ComputedRoute[];
  selectedRouteId: string | null;
  expandedStretchId: string | null;
  helpPointsByStretch: Record<string, HelpPoint[]>;
  loadingHelpStretchId: string | null;
  loadingRoutes: boolean;
  onSelectRoute: (routeId: string) => void;
  onToggleStretch: (stretch: RouteStretch) => void;
}

function tierTextClass(tier: SafetyTier): string {
  if (tier === "safer") return "text-safety-safe";
  if (tier === "caution") return "text-safety-caution";
  return "text-safety-avoid";
}

function tierBgClass(tier: SafetyTier): string {
  if (tier === "safer") return "bg-safety-safe";
  if (tier === "caution") return "bg-safety-caution";
  return "bg-safety-avoid";
}

function tierStrokeVar(tier: SafetyTier): string {
  if (tier === "safer") return "var(--safety-safe)";
  if (tier === "caution") return "var(--safety-caution)";
  return "var(--safety-avoid)";
}

function ScoreRing({ score, tier }: { score: number; tier: SafetyTier }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--border)" strokeWidth="4.5" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke={tierStrokeVar(tier)}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-base font-bold tabular-nums text-foreground">{score}</span>
        <span className="mt-0.5 text-[9px] text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

function MetricBar({ label, value }: { label: string; value: number }) {
  const tier: SafetyTier = value >= 75 ? "safer" : value >= 55 ? "caution" : "avoid";
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums text-foreground">{value}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full transition-all", tierBgClass(tier))}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function HelpPointRow({ point }: { point: HelpPoint }) {
  const Icon =
    point.kind === "police" ? ShieldCheck : point.kind === "hospital" ? Hospital : Building2;
  const kindLabel =
    point.kind === "police" ? "Police" : point.kind === "hospital" ? "Hospital" : "24h Hub";
  return (
    <div className="flex items-start justify-between gap-2 rounded-lg bg-secondary/70 px-2.5 py-2">
      <div className="flex min-w-0 items-start gap-2">
        <Icon
          className={cn(
            "mt-0.5 h-3.5 w-3.5 shrink-0",
            point.kind === "police"
              ? "text-safety-safe"
              : point.kind === "hospital"
                ? "text-primary"
                : "text-safety-caution",
          )}
        />
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-foreground">{point.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {kindLabel} · {point.openNote}
          </p>
        </div>
      </div>
      <span className="shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground">
        {point.distanceKm} km
      </span>
    </div>
  );
}

export function RouteCardsList({
  routes,
  selectedRouteId,
  expandedStretchId,
  helpPointsByStretch,
  loadingHelpStretchId,
  loadingRoutes,
  onSelectRoute,
  onToggleStretch,
}: RouteCardsListProps) {
  return (
    <section className="space-y-3" aria-label="Route options">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-foreground">
          {loadingRoutes ? "Finding routes..." : `${routes.length} ${routes.length === 1 ? "route" : "routes"}`}
        </h2>
        <span className="text-xs text-muted-foreground">Safest first</span>
      </div>

      {loadingRoutes && routes.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Computing road stretches and safety scores across India...
        </div>
      ) : (
        <div className="space-y-2.5">
          {routes.map((route) => {
            const isSelected = route.id === selectedRouteId;
            return (
              <div
                key={route.id}
                className={cn(
                  "rounded-xl border bg-card transition-colors",
                  isSelected ? "border-primary/80 ring-1 ring-primary/30" : "border-border hover:border-ring/50",
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectRoute(route.id)}
                  className="flex w-full items-center gap-3 p-3.5 text-left"
                >
                  <ScoreRing score={route.score} tier={route.tier} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-foreground">{route.label}</h3>
                      <span className={cn("text-xs font-semibold", tierTextClass(route.tier))}>
                        {safetyTierLabel(route.tier)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" />
                        {formatDuration(route.durationMin)}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <RouteIcon className="h-3 w-3" />
                        {route.distanceKm} km
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{route.viaSummary}</p>
                  </div>
                </button>

                {isSelected && (
                  <div className="space-y-4 border-t border-border/70 px-3.5 pb-3.5 pt-3">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                      <MetricBar label="Street lighting" value={route.metrics.lighting} />
                      <MetricBar label="People around" value={route.metrics.crowd} />
                      <MetricBar label="Few incident reports" value={route.metrics.incidents} />
                      <MetricBar label="Road condition" value={route.metrics.road} />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Stretch by stretch
                        </h4>
                        <span className="text-[11px] text-muted-foreground">Tap any stretch</span>
                      </div>

                      <div className="space-y-1.5">
                        {route.stretches.map((stretch) => {
                          const isExpanded = expandedStretchId === stretch.id;
                          const helpPoints = helpPointsByStretch[stretch.id] ?? [];
                          const loadingHelp = loadingHelpStretchId === stretch.id;

                          return (
                            <div
                              key={stretch.id}
                              className={cn(
                                "rounded-lg border transition-colors",
                                isExpanded
                                  ? "border-primary/50 bg-surface-elevated/70"
                                  : "border-transparent bg-secondary/40 hover:bg-secondary/70",
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => onToggleStretch(stretch)}
                                aria-expanded={isExpanded}
                                className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left"
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span
                                    className={cn(
                                      "h-2 w-2 shrink-0 rounded-full",
                                      tierBgClass(stretch.tier),
                                    )}
                                  />
                                  <span className="truncate text-xs font-medium text-foreground">
                                    {stretch.fromLabel} → {stretch.toLabel}
                                  </span>
                                </span>
                                <span className="flex shrink-0 items-center gap-1.5">
                                  <span
                                    className={cn(
                                      "text-xs font-bold tabular-nums",
                                      tierTextClass(stretch.tier),
                                    )}
                                  >
                                    {stretch.score}
                                  </span>
                                  {isExpanded ? (
                                    <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                                  ) : (
                                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                  )}
                                </span>
                              </button>

                              {isExpanded && (
                                <div className="space-y-2.5 border-t border-border/60 px-2.5 pb-2.5 pt-2">
                                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                    <span className="inline-flex items-center gap-1 truncate">
                                      <MapPin className="h-3 w-3 shrink-0 text-primary" />
                                      <span className="truncate">{stretch.roadName}</span>
                                    </span>
                                    <span className="shrink-0 tabular-nums">
                                      {stretch.distanceKm} km · {formatDuration(stretch.durationMin)}
                                    </span>
                                  </div>

                                  <p className="text-xs leading-relaxed text-foreground/90">
                                    {stretch.streetNote}
                                  </p>

                                  {stretch.cautionReason && (
                                    <div className="flex items-start gap-2 rounded-md border border-safety-caution/30 bg-safety-caution/10 px-2.5 py-1.5 text-[11px] text-safety-caution">
                                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                      <span>{stretch.cautionReason}</span>
                                    </div>
                                  )}

                                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-0.5">
                                    <MetricBar label="Lighting" value={stretch.metrics.lighting} />
                                    <MetricBar label="People" value={stretch.metrics.crowd} />
                                    <MetricBar label="Incidents" value={stretch.metrics.incidents} />
                                    <MetricBar label="Road" value={stretch.metrics.road} />
                                  </div>

                                  <div className="space-y-1.5 pt-1">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                      Nearby police, hospitals & 24h hubs
                                    </p>
                                    {loadingHelp ? (
                                      <div className="flex items-center gap-2 py-1.5 text-xs text-muted-foreground">
                                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                                        Checking nearby help points...
                                      </div>
                                    ) : helpPoints.length > 0 ? (
                                      <div className="space-y-1.5">
                                        {helpPoints.map((hp) => (
                                          <HelpPointRow key={hp.id} point={hp} />
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-[11px] text-muted-foreground">
                                        No mapped stations right on this segment — dial 112 for
                                        immediate all-India emergency response.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}