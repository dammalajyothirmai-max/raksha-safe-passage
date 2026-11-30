import { useMemo } from "react";
import { MessageCircle, Phone, Share2 } from "lucide-react";
import { NATIONAL_EMERGENCY_CONTACTS } from "@/data/india-presets";
import { getHelplinesForRoute } from "@/lib/route-helplines";
import type { PlaceOption } from "@/lib/route-types";

interface EmergencyContactsSectionProps {
  stops: PlaceOption[];
  routeDistanceKm?: number;
  onShareTrip: () => void;
  canShare: boolean;
}

export function EmergencyContactsSection({
  stops,
  routeDistanceKm = 0,
  onShareTrip,
  canShare,
}: EmergencyContactsSectionProps) {
  const routeHelplineGroups = useMemo(
    () => getHelplinesForRoute(stops, routeDistanceKm),
    [stops, routeDistanceKm],
  );

  return (
    <div className="space-y-5 pt-1">
      <button
        type="button"
        onClick={onShareTrip}
        disabled={!canShare}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95 disabled:opacity-50"
      >
        <Share2 className="h-4 w-4" />
        Share my trip with someone I trust
      </button>

      <section className="space-y-3" aria-label="Emergency contacts">
        <h2 className="text-sm font-bold text-foreground">Emergency contacts</h2>
        <ul className="grid grid-cols-2 gap-2">
          {NATIONAL_EMERGENCY_CONTACTS.map((c) => (
            <li key={c.number}>
              <a
                href={c.href}
                className="flex h-full flex-col justify-between rounded-xl border border-border bg-card p-2.5 transition-colors hover:border-primary/60 hover:bg-surface-elevated"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-bold tabular-nums text-primary">{c.number}</span>
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <div className="mt-1">
                  <p className="text-xs font-semibold text-foreground">{c.title}</p>
                  <p className="text-[11px] leading-snug text-muted-foreground">{c.subtitle}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {routeHelplineGroups.map((group) => (
        <section key={group.key} className="space-y-2.5" aria-label={group.heading}>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {group.heading}
          </h3>
          <ul className="space-y-1.5">
            {group.contacts.map((c) => (
              <li key={`${group.key}-${c.number}`}>
                <a
                  href={c.href}
                  target={c.isWhatsApp ? "_blank" : undefined}
                  rel={c.isWhatsApp ? "noreferrer" : undefined}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-2.5 transition-colors hover:border-primary/60 hover:bg-surface-elevated"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">{c.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{c.subtitle}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold tabular-nums text-primary">
                    {c.isWhatsApp ? (
                      <MessageCircle className="h-3.5 w-3.5 text-safety-safe" />
                    ) : (
                      <Phone className="h-3.5 w-3.5" />
                    )}
                    {c.number}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Road routes and nearby help points come from live OpenStreetMap data across India.
        Lighting, crowd, incident and road-condition scores are illustrative estimates. The
        emergency numbers above are real.
      </p>
    </div>
  );
}