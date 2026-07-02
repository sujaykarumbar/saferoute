import { useEffect, useMemo, useState } from "react";
import { MapPin, Navigation2, Clock, Shield, TrendingUp, AlertTriangle, ChevronRight, Car, Footprints, Bike, X, ArrowRight, Compass, Volume2, Square, RotateCcw } from "lucide-react";
import Map from "../components/Map";
import { useStore } from "../store";
import { geocode, planRoutes, type RoutePlan } from "../geo";
import { RouteTypeIcon } from "../icons";

interface RoutesPageProps {
  onOpenSearch: () => void;
  pendingDest: { lat: number; lng: number; street: string; city: string; label: string } | null;
}

const TYPE_META = {
  fastest: { label: "Fastest", color: "amber", desc: "Shortest time, less concern for hazards" },
  safest: { label: "Safest", color: "emerald", desc: "Best safety score, well-lit and verified roads" },
  balanced: { label: "Balanced", color: "blue", desc: "Best compromise between time and safety" },
};

type TravelMode = "car" | "bike" | "walk";

const STEP_TEMPLATES: Record<TravelMode, string[]> = {
  car: [
    "Head toward the main road",
    "Continue straight for the next segment",
    "Turn right at the upcoming intersection",
    "Merge onto the recommended route",
    "Stay on this road, watch for reported hazards",
    "Arrive at your destination on the right",
  ],
  bike: [
    "Take the bike-friendly lane",
    "Continue through the residential area",
    "Cross at the marked signal",
    "Follow the dedicated cycle path",
    "Watch for pedestrians",
    "Arrive at your destination",
  ],
  walk: [
    "Head north on the sidewalk",
    "Continue along the pedestrian path",
    "Cross at the next crosswalk",
    "Follow the marked walkway",
    "Stay alert at intersections",
    "Arrive at your destination",
  ],
};

export default function RoutesPage({ onOpenSearch, pendingDest }: RoutesPageProps) {
  const [selectedId, setSelectedId] = useState<string>("rt-balanced");
  const [originLabel, setOriginLabel] = useState("Current location");
  const [destination, setDestination] = useState<{ lat: number; lng: number; street: string; city: string; label: string } | null>(null);
  const [mode, setMode] = useState<TravelMode>("car");
  const [navigating, setNavigating] = useState(false);
  const [navStep, setNavStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const user = useStore((s) => s.user);
  const home = user?.homeAddress ?? "";

  const origin = useMemo(() => {
    if (originLabel === "Home" && home) return { ...geocode(home), label: home };
    return { ...geocode("Current Location"), label: "Current location" };
  }, [originLabel, home]);

  // When user picks a destination via search modal, hydrate from pendingDest
  useEffect(() => {
    if (pendingDest) {
      setDestination(pendingDest);
    }
  }, [pendingDest]);

  // Compute route plans
  const routes: RoutePlan[] = useMemo(() => {
    if (!destination) return [];
    return planRoutes(origin, destination);
  }, [origin, destination]);

  const adjustedRoutes = useMemo(
    () =>
      routes.map((r) => {
        const mult = mode === "walk" ? 4 : mode === "bike" ? 2 : 1;
        return { ...r, durationMin: Math.max(5, Math.round(r.durationMin * mult)) };
      }),
    [routes, mode]
  );

  const selectedRoute = adjustedRoutes.find((r) => r.id === selectedId) ?? adjustedRoutes[0];

  // Navigation simulation: advance steps + progress bar
  useEffect(() => {
    if (!navigating || !selectedRoute) return;
    const stepInterval = setInterval(() => {
      setNavStep((s) => {
        const totalSteps = STEP_TEMPLATES[mode].length;
        if (s >= totalSteps - 1) {
          clearInterval(stepInterval);
          return s;
        }
        return s + 1;
      });
    }, 3500);
    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return p + 1.2;
      });
    }, 350);
    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, [navigating, selectedRoute, mode]);

  const startNavigation = () => {
    if (!selectedRoute) return;
    setNavigating(true);
    setNavStep(0);
    setProgress(0);
  };

  const stopNavigation = () => {
    setNavigating(false);
    setNavStep(0);
    setProgress(0);
  };

  // Trim polyline to show progress during navigation
  const liveRoutes = useMemo(() => {
    if (!navigating || !selectedRoute) return adjustedRoutes;
    const cutoff = (progress / 100) * (selectedRoute.polyline.length - 1);
    const partial: { x: number; y: number }[] = [];
    for (let i = 0; i <= cutoff; i++) {
      const idx = Math.floor(i);
      const t = i - idx;
      const a = selectedRoute.polyline[idx];
      const b = selectedRoute.polyline[Math.min(idx + 1, selectedRoute.polyline.length - 1)];
      if (a && b) {
        partial.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }
    return adjustedRoutes.map((r) =>
      r.id === selectedRoute.id ? { ...r, polyline: partial.length > 1 ? partial : r.polyline.slice(0, 2) } : r
    );
  }, [navigating, selectedRoute, progress, adjustedRoutes]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900/40">
            <span className="h-3 w-3 rounded-full bg-emerald-500" />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">From</div>
              <select value={originLabel} onChange={(e) => setOriginLabel(e.target.value)} className="w-full cursor-pointer bg-transparent text-sm font-medium text-slate-900 outline-none dark:text-white">
                <option>Current location</option>
                <option>Home</option>
              </select>
            </div>
            <Navigation2 className="h-4 w-4 text-slate-400" />
          </div>

          <div className="flex items-center justify-center text-slate-400">
            <div className="hidden h-px w-12 bg-slate-200 dark:bg-slate-700 md:block" />
            <span className="rounded-full bg-slate-100 p-1.5 text-slate-400 dark:bg-slate-700">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
            </span>
          </div>

          <button onClick={onOpenSearch} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left dark:border-slate-700 dark:bg-slate-900/40">
            <span className="h-3 w-3 rounded-full bg-rose-500" />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">To</div>
              <div className="truncate text-sm font-medium text-slate-900 dark:text-white">{destination ? destination.label : "Where are you going?"}</div>
              {destination && <div className="truncate text-[10px] text-slate-500">{destination.street}</div>}
            </div>
            <MapPin className="h-4 w-4 text-slate-400" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-700">
            {([
              { id: "car", icon: Car, label: "Car" },
              { id: "bike", icon: Bike, label: "Bike" },
              { id: "walk", icon: Footprints, label: "Walk" },
            ] as const).map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  mode === m.id ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <m.icon className="h-3.5 w-3.5" /> {m.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">Avoid: tolls, unpaved roads</span>
        </div>
      </div>

      {!destination ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-800">
          <Navigation2 className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Plan your trip</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Click the search to pick a destination.</p>
          <button onClick={onOpenSearch} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow">
            <MapPin className="h-4 w-4" /> Choose destination
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="relative h-[440px] sm:h-[560px]">
              <Map routes={liveRoutes} selectedRouteId={selectedId} centerOn={origin} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{adjustedRoutes.length} routes found</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">AI-ranked by safety</span>
            </div>

            {adjustedRoutes.map((r) => {
              const meta = TYPE_META[r.type];
              const isActive = r.id === selectedId;
              const colorBg = meta.color === "amber" ? "bg-amber-100 dark:bg-amber-900/30" : meta.color === "emerald" ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-blue-100 dark:bg-blue-900/30";
              const colorText = meta.color === "amber" ? "text-amber-700 dark:text-amber-300" : meta.color === "emerald" ? "text-emerald-700 dark:text-emerald-300" : "text-blue-700 dark:text-blue-300";
              const colorBorder = meta.color === "amber" ? "border-amber-300 dark:border-amber-700" : meta.color === "emerald" ? "border-emerald-300 dark:border-emerald-700" : "border-blue-300 dark:border-blue-700";
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`group block w-full overflow-hidden rounded-2xl border-2 bg-white text-left shadow-sm transition hover:shadow-md dark:bg-slate-800 ${isActive ? colorBorder : "border-transparent ring-1 ring-slate-200 dark:ring-slate-700"}`}
                >
                  <div className={`flex items-center justify-between gap-2 ${colorBg} px-4 py-2`}>
                    <div className={`flex items-center gap-2 ${colorText}`}>
                      <RouteTypeIcon type={r.type} size={16} />
                      <span className="text-sm font-bold uppercase tracking-wide">{meta.label}</span>
                    </div>
                    {r.type === "safest" && (
                      <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200">Recommended</span>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{meta.desc}</p>

                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <div>
                        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          <Clock className="h-3 w-3" /> Time
                        </div>
                        <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{r.durationMin} min</div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          <Shield className="h-3 w-3" /> Safety
                        </div>
                        <div className={`mt-0.5 text-lg font-bold ${colorText}`}>{r.safetyScore}%</div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          <TrendingUp className="h-3 w-3" /> Dist.
                        </div>
                        <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{r.distanceKm} km</div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                        <div
                          className={`h-full rounded-full ${r.safetyScore >= 90 ? "bg-emerald-500" : r.safetyScore >= 70 ? "bg-amber-500" : "bg-rose-500"}`}
                          style={{ width: `${r.safetyScore}%` }}
                        />
                      </div>
                    </div>

                    {r.riskSegments > 0 && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 p-2 text-xs text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{r.riskSegments} risk segment{r.riskSegments > 1 ? "s" : ""} along this route</span>
                      </div>
                    )}

                    <ul className="mt-3 space-y-1">
                      {r.highlights.map((h, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <span className="mt-1 inline-block h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                          {h}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                      <span className={colorText}>View details</span>
                      <ChevronRight className={`h-4 w-4 ${colorText}`} />
                    </div>
                  </div>
                </button>
              );
            })}

            <button
              onClick={startNavigation}
              disabled={navigating || !selectedRoute}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Navigation2 className="h-4 w-4" />
              {navigating ? "Navigating..." : "Start navigation"}
            </button>
          </div>
        </div>
      )}

      {/* Navigation overlay */}
      {navigating && selectedRoute && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-900 text-white"
          style={{ height: "100dvh" }}
        >
          {/* Top bar */}
          <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-brand-700 to-brand-900 px-4 py-3 shadow-lg">
            <div className="flex items-center gap-3">
              <button onClick={stopNavigation} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25">
                <X className="h-5 w-5" />
              </button>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-brand-100">Navigating</div>
                <div className="text-sm font-bold">{selectedRoute.durationMin} min &middot; {selectedRoute.distanceKm} km &middot; {selectedRoute.safetyScore}% safe</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { setNavStep(0); setProgress(0); }} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25" title="Restart">
                <RotateCcw className="h-4 w-4" />
              </button>
              <button onClick={() => {}} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25" title="Voice">
                <Volume2 className="h-4 w-4" />
              </button>
              <button onClick={stopNavigation} className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 hover:bg-rose-700" title="Stop">
                <Square className="h-4 w-4 fill-current" />
              </button>
            </div>
          </div>

          {/* Live map - takes remaining space with explicit height */}
          <div className="relative w-full flex-1 overflow-hidden p-3 sm:p-4">
            <Map routes={liveRoutes} selectedRouteId={selectedRoute.id} centerOn={origin} />
            {/* Instruction overlay */}
            <div className="pointer-events-none absolute left-3 right-3 top-3 sm:left-4 sm:right-4 sm:top-4">
              <div className="rounded-2xl bg-white/95 px-4 py-3 text-slate-900 shadow-2xl backdrop-blur sm:px-5 sm:py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white sm:h-12 sm:w-12">
                    <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Step {Math.min(navStep + 1, STEP_TEMPLATES[mode].length)} of {STEP_TEMPLATES[mode].length}
                    </div>
                    <div className="truncate text-sm font-bold sm:text-base">{STEP_TEMPLATES[mode][Math.min(navStep, STEP_TEMPLATES[mode].length - 1)]}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats footer */}
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4">
              <div className="rounded-2xl bg-white/95 px-4 py-3 text-slate-900 shadow-2xl backdrop-blur">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-600">
                    <Compass className="h-3.5 w-3.5" /> {Math.round(progress)}% complete
                  </div>
                  <div className="text-slate-500">
                    ETA {selectedRoute.durationMin} min
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
                {progress >= 100 && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-100 p-2 text-xs font-semibold text-emerald-700">
                    <CheckIcon /> You've arrived at your destination.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);