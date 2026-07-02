import { useMemo } from "react";
import { Shield, ShieldCheck, AlertTriangle, Search, MapPin, Sparkles, Camera, Star, Droplets, Wind, Eye, Plus } from "lucide-react";
import Map from "../components/Map";
import { CATEGORY_META } from "../types";
import type { ReportCategory } from "../types";
import { useStore } from "../store";
import { CategoryIcon } from "../icons";
import { computeAreaSafetyScore, geocode, getCurrentLocation } from "../geo";
import { getWeather } from "../weather";

interface HomePageProps {
  onNavigate: (page: string) => void;
  onOpenSearch: () => void;
  onOpenReport: () => void;
}

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function WeatherGlyph({ iconKey, size = 18 }: { iconKey: string; size?: number }) {
  if (iconKey === "rain") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 14a4 4 0 0 0 0-8 6 6 0 0 0-11.4 2A4 4 0 0 0 5 16" />
        <path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2" />
      </svg>
    );
  }
  if (iconKey === "cloud") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.5 19a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.4-1A5 5 0 0 0 6 19z" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export default function HomePage({ onNavigate, onOpenSearch, onOpenReport }: HomePageProps) {
  const reports = useStore((s) => s.reports);
  const user = useStore((s) => s.user);
  const weather = useMemo(() => getWeather(), []);
  const here = user?.homeAddress ? geocode(user.homeAddress) : getCurrentLocation();
  const areaScore = computeAreaSafetyScore(reports, here);
  const recent = useMemo(
    () => [...reports].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4),
    [reports]
  );
  const activeCount = reports.filter((r) => !r.resolved).length;
  const resolvedCount = reports.filter((r) => r.resolved).length;

  const scoreColor = areaScore >= 85 ? "emerald" : areaScore >= 70 ? "amber" : "rose";
  const scoreLabel = areaScore >= 85 ? "Very Safe" : areaScore >= 70 ? "Safe" : areaScore >= 50 ? "Moderate" : "Risky";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:px-6">
      <section className="fade-up grid gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-xl shadow-brand-500/20 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs">
                <Sparkles className="h-3 w-3" /> AI-Powered Safety
              </div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {user ? `Hello, ${user.name.split(" ")[0]}` : "Hello, Citizen"}
              </h1>
              <p className="mt-1 text-sm text-brand-100">
                Your area is currently <span className="font-semibold text-white">{scoreLabel.toLowerCase()}</span>. {activeCount > 0 ? `${activeCount} active hazard${activeCount === 1 ? "" : "s"} nearby.` : "All clear nearby."}
              </p>
            </div>
            <div className="hidden sm:block">
              <Shield className="h-16 w-16 text-white/20" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button onClick={onOpenSearch} className="flex items-center gap-2 rounded-xl bg-white/15 p-3 text-left backdrop-blur transition hover:bg-white/25">
              <Search className="h-4 w-4" />
              <div className="text-xs">
                <div className="font-semibold">Search</div>
                <div className="text-brand-100">Destination</div>
              </div>
            </button>
            <button onClick={() => onNavigate("routes")} className="flex items-center gap-2 rounded-xl bg-white/15 p-3 text-left backdrop-blur transition hover:bg-white/25">
              <MapPin className="h-4 w-4" />
              <div className="text-xs">
                <div className="font-semibold">Use my</div>
                <div className="text-brand-100">location</div>
              </div>
            </button>
            <button onClick={onOpenReport} className="flex items-center gap-2 rounded-xl bg-white/15 p-3 text-left backdrop-blur transition hover:bg-white/25">
              <Camera className="h-4 w-4" />
              <div className="text-xs">
                <div className="font-semibold">Report</div>
                <div className="text-brand-100">Issue</div>
              </div>
            </button>
            <button onClick={() => onNavigate("routes")} className="flex items-center gap-2 rounded-xl bg-white p-3 text-left text-brand-700 shadow-lg transition hover:bg-brand-50">
              <ShieldCheck className="h-4 w-4" />
              <div className="text-xs">
                <div className="font-semibold">Plan</div>
                <div className="text-brand-600/80">safer route</div>
              </div>
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Area Safety Score</div>
              <div className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{areaScore}<span className="text-base font-medium text-slate-400">/100</span></div>
            </div>
            <div className={`relative flex h-16 w-16 items-center justify-center rounded-full bg-${scoreColor}-100 dark:bg-${scoreColor}-900/40`}>
              <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90 transform">
                <path className="text-slate-200 dark:text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                <path className={`text-${scoreColor}-500`} strokeDasharray={`${areaScore}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              <ShieldCheck className={`relative h-7 w-7 text-${scoreColor}-600`} />
            </div>
          </div>
          <div className={`mt-3 inline-flex items-center gap-1.5 rounded-full bg-${scoreColor}-100 px-2.5 py-1 text-xs font-semibold text-${scoreColor}-700 dark:bg-${scoreColor}-900/40 dark:text-${scoreColor}-300`}>
            <span className={`h-1.5 w-1.5 rounded-full bg-${scoreColor}-500`} /> {scoreLabel}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">{activeCount}</div>
              <div className="text-slate-500 dark:text-slate-400">Active</div>
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white">{resolvedCount}</div>
              <div className="text-slate-500 dark:text-slate-400">Resolved</div>
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white">{user?.points ?? 0}</div>
              <div className="text-slate-500 dark:text-slate-400">Points</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="h-[420px] sm:h-[520px]">
            <Map onSelectReport={() => onNavigate("community")} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Weather & Safety</h3>
              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Live</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-sky-50 to-indigo-50 p-3 dark:from-sky-900/30 dark:to-indigo-900/30">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm dark:bg-slate-800">
                <WeatherGlyph iconKey={weather.current.iconKey} size={28} />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{weather.current.temp}&deg;C</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">{weather.current.condition}</div>
              </div>
              <div className="space-y-0.5 text-right text-[11px] text-slate-600 dark:text-slate-300">
                <div className="flex items-center justify-end gap-1"><Wind className="h-3 w-3" /> {weather.current.wind} km/h</div>
                <div className="flex items-center justify-end gap-1"><Droplets className="h-3 w-3" /> {weather.current.humidity}%</div>
                <div className="flex items-center justify-end gap-1"><Eye className="h-3 w-3" /> {weather.current.visibility} km</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1 text-center text-[10px]">
              {weather.forecast.map((f) => (
                <div key={f.day} className="rounded-lg bg-slate-50 p-1.5 dark:bg-slate-700/50">
                  <div className="font-semibold text-slate-700 dark:text-slate-200">{f.day}</div>
                  <div className="flex justify-center py-1 text-sky-500">
                    <WeatherGlyph iconKey={f.iconKey} size={20} />
                  </div>
                  <div className="text-slate-900 dark:text-white">{f.high}&deg;</div>
                  <div className="text-slate-400">{f.low}&deg;</div>
                </div>
              ))}
            </div>
            <div className={`mt-3 flex items-center justify-between rounded-lg px-3 py-2 text-xs ${
              weather.floodRisk === "High" ? "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300" :
              weather.floodRisk === "Moderate" ? "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" :
              "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
            }`}>
              <span className="flex items-center gap-1.5"><AlertTriangle className="h-3.5 w-3.5" /> Flood risk: {weather.floodRisk}</span>
              {weather.heatAlert && <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-bold text-white">Heat alert</span>}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recent nearby</h3>
              <button onClick={() => onNavigate("community")} className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">View all</button>
            </div>
            {recent.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center text-sm text-slate-400">
                <Plus className="mb-2 h-6 w-6" />
                <span>No reports yet</span>
                <span className="mt-1 text-xs">Be the first to report an issue.</span>
                {user ? (
                  <button onClick={onOpenReport} className="mt-3 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">Report now</button>
                ) : (
                  <button onClick={onOpenReport} className="mt-3 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">Sign in to report</button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {recent.map((r) => {
                  const bg = r.severity === "high" ? "bg-rose-500" : r.severity === "medium" ? "bg-amber-500" : "bg-emerald-500";
                  return (
                    <div key={r.id} className="flex items-start gap-3 rounded-xl border border-slate-100 p-2.5 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700/40">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${bg} text-white`}>
                        <CategoryIcon category={r.category} size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <div className="truncate text-sm font-medium text-slate-900 dark:text-white">{r.title}</div>
                          {r.verified && <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="truncate">{r.street}</span>
                          <span>&middot;</span>
                          <span>{timeAgo(r.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Browse by hazard</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Filter reports in your area</p>
          </div>
          <button onClick={() => onNavigate("community")} className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">All categories &rarr;</button>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {(Object.keys(CATEGORY_META) as ReportCategory[]).map((key) => {
            const meta = CATEGORY_META[key];
            const count = reports.filter((r) => r.category === key).length;
            return (
              <button
                key={key}
                onClick={() => onNavigate("community")}
                className="group relative flex flex-col items-center gap-1.5 rounded-xl border border-slate-100 p-3 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md dark:border-slate-700 dark:hover:border-brand-700"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${meta.bg} text-white`}>
                  <CategoryIcon category={key} size={20} />
                </div>
                <div className="text-[11px] font-medium text-slate-700 dark:text-slate-200">{meta.label}</div>
                {count > 0 && <span className="absolute right-1.5 top-1.5 rounded-full bg-slate-200 px-1.5 py-0.5 text-[9px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">{count}</span>}
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4 dark:from-emerald-900/20 dark:to-teal-900/20">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Anonymous reporting</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Privacy first, always encrypted.</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-violet-50 to-fuchsia-50 p-4 dark:from-violet-900/20 dark:to-fuchsia-900/20">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500 text-white shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">AI-verified reports</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Every report checked for accuracy.</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4 dark:from-amber-900/20 dark:to-orange-900/20">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md">
            <Star className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Earn rewards</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Points, badges and city guardian level.</div>
          </div>
        </div>
      </section>
    </div>
  );
}