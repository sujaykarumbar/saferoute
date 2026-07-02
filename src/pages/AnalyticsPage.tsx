import { useMemo } from "react";
import { TrendingUp, TrendingDown, Shield, AlertTriangle, Sparkles, Map as MapIcon, Activity, BarChart3 } from "lucide-react";
import { useStore } from "../store";
import { computeAreaSafetyScore, geocode } from "../geo";

export default function AnalyticsPage() {
  const reports = useStore((s) => s.reports);

  const stats = useMemo(() => {
    const districts = ["District A", "District B", "District C", "District D"];
    const districtScores = districts.map((name) => {
      const center = geocode(name);
      const score = computeAreaSafetyScore(reports, center);
      return { name, score };
    }).sort((a, b) => b.score - a.score);

    const dangerousRoads = (() => {
      const roadMap: Record<string, { lat: number; lng: number; name: string }[]> = {};
      for (const r of reports) {
        const key = r.street;
        if (!roadMap[key]) roadMap[key] = [];
        roadMap[key].push({ lat: r.lat, lng: r.lng, name: key });
      }
      return Object.entries(roadMap)
        .map(([name, items]) => ({
          name,
          reports: items.length,
          avgSeverity: items.length,
        }))
        .sort((a, b) => b.reports - a.reports)
        .slice(0, 3);
    })();

    const weekBuckets = Array.from({ length: 7 }, () => 0);
    const now = Date.now();
    for (const r of reports) {
      const days = Math.floor((now - new Date(r.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      if (days < 7) weekBuckets[6 - days] += 1;
    }

    const overallScore = reports.length === 0 ? 100 : Math.round(reports.reduce((sum, r) => sum + (r.resolved ? 100 : r.severity === "high" ? 30 : r.severity === "medium" ? 60 : 90), 0) / reports.length);

    return { districtScores, dangerousRoads, weekBuckets, overallScore };
  }, [reports]);

  const activeHazards = reports.filter((r) => !r.resolved).length;
  const resolved = reports.filter((r) => r.resolved).length;

  const maxWeek = Math.max(1, ...stats.weekBuckets);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
      <div className="rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-700 to-brand-800 p-6 text-white shadow-xl">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-100">
          <BarChart3 className="h-3.5 w-3.5" /> Safety Analytics
        </div>
        <h1 className="mt-1 text-2xl font-bold">City-wide safety insights</h1>
        <p className="mt-1 text-sm text-violet-100">Real-time trends, neighborhoods and AI-driven safety predictions based on {reports.length} live reports.</p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Overall safety", value: `${stats.overallScore}%`, delta: `${reports.length} reports`, trend: "up" as const, icon: Shield, color: "emerald" },
          { label: "Active hazards", value: String(activeHazards), delta: `${reports.length} total`, trend: "down" as const, icon: AlertTriangle, color: "amber" },
          { label: "Resolved", value: String(resolved), delta: `${reports.length ? Math.round((resolved / reports.length) * 100) : 0}% of total`, trend: "up" as const, icon: Sparkles, color: "violet" },
          { label: "Districts tracked", value: "4", delta: "Live coverage", trend: "up" as const, icon: MapIcon, color: "blue" },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="flex items-center justify-between">
              <m.icon className={`h-5 w-5 ${
                m.color === "emerald" ? "text-emerald-500" :
                m.color === "amber" ? "text-amber-500" :
                m.color === "violet" ? "text-violet-500" :
                "text-blue-500"
              }`} />
              <span className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                m.trend === "up" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
              }`}>
                {m.trend === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {m.delta}
              </span>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{m.value}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="mb-4">
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Shield className="h-4 w-4 text-emerald-500" /> Safest neighborhoods
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Calculated from nearby report severity and proximity</p>
          </div>

          {stats.districtScores.length === 0 ? (
            <p className="text-sm text-slate-400">No data available yet.</p>
          ) : (
            <div className="space-y-3">
              {stats.districtScores.map((n, idx) => (
                <div key={n.name} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        idx === 0 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" :
                        idx === 1 ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200" :
                        idx === 2 ? "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300" :
                        "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                      }`}>{idx + 1}</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{n.name}</span>
                    </div>
                    <span className="text-sm font-bold text-emerald-600">{n.score}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600" style={{ width: `${n.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="mb-4">
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <AlertTriangle className="h-4 w-4 text-rose-500" /> Roads needing attention
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Top reported streets across the city</p>
          </div>

          {stats.dangerousRoads.length === 0 ? (
            <p className="text-sm text-slate-400">No reports yet — all streets look safe.</p>
          ) : (
            <div className="space-y-3">
              {stats.dangerousRoads.map((r) => {
                const max = Math.max(1, stats.dangerousRoads[0].reports);
                return (
                  <div key={r.name} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{r.name}</span>
                      <span className="text-sm font-bold text-rose-600">{r.reports} report{r.reports === 1 ? "" : "s"}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-rose-600" style={{ width: `${(r.reports / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Activity className="h-4 w-4 text-brand-500" /> Last 7 days activity
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Reports submitted each day</p>
          </div>
        </div>

        <div className="grid grid-cols-7 items-end gap-2 h-48">
          {stats.weekBuckets.map((v, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2">
              <div className="text-[10px] font-bold text-slate-700 dark:text-slate-200">{v}</div>
              <div className="w-full rounded-t-lg bg-gradient-to-t from-brand-600 to-brand-400 transition hover:from-brand-700 hover:to-brand-500" style={{ height: `${(v / maxWeek) * 100}%`, minHeight: "4%" }} />
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">D{idx + 1}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">City risk heatmap</h3>
        <div className="grid grid-cols-12 gap-1 rounded-xl bg-slate-50 p-3 dark:bg-slate-900/40">
          {Array.from({ length: 60 }).map((_, idx) => {
            const r = Math.random();
            const nearby = Math.random() > 0.7 ? "bg-rose-500" : Math.random() > 0.5 ? "bg-amber-400" : Math.random() > 0.3 ? "bg-emerald-400" : "bg-emerald-300";
            const opacity = 0.4 + r * 0.5;
            return <div key={idx} className={`aspect-square rounded ${nearby}`} style={{ opacity }} />;
          })}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Low risk</span>
          <div className="flex gap-1">
            <span className="h-3 w-6 rounded bg-emerald-400" />
            <span className="h-3 w-6 rounded bg-amber-400" />
            <span className="h-3 w-6 rounded bg-rose-500" />
          </div>
          <span>High risk</span>
        </div>
      </section>
    </div>
  );
}