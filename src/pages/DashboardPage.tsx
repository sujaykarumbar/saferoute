import { Trophy, TrendingUp, CheckCircle2, MapPin, Star, Sparkles, Target, Zap, Shield } from "lucide-react";
import { useStore } from "../store";

const LEVELS = [
  { name: "Beginner", min: 0, color: "slate" },
  { name: "Explorer", min: 100, color: "blue" },
  { name: "Safety Volunteer", min: 300, color: "emerald" },
  { name: "Community Hero", min: 600, color: "violet" },
  { name: "City Guardian", min: 1200, color: "amber" },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function DashboardPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const user = useStore((s) => s.user);
  const reports = useStore((s) => s.reports);
  const badges = useStore((s) => s.badges);
  const weeklyCounts = useStore((s) => s.weeklyCounts);

  const points = user?.points ?? 0;
  const currentLevel = LEVELS.slice().reverse().find((l) => points >= l.min) ?? LEVELS[0];
  const nextLevel = LEVELS[LEVELS.indexOf(currentLevel) + 1];
  const progress = nextLevel ? ((points - currentLevel.min) / (nextLevel.min - currentLevel.min)) * 100 : 100;

  const userReports = reports.length;
  const verified = reports.filter((r) => r.verified).length;
  const resolved = reports.filter((r) => r.resolved).length;
  const maxWeek = Math.max(1, ...weeklyCounts);

  // Category breakdown computed from real reports
  const catCount: Record<string, number> = {};
  for (const r of reports) catCount[r.category] = (catCount[r.category] ?? 0) + 1;
  const categories = Object.entries(catCount).sort((a, b) => b[1] - a[1]);
  const total = Math.max(1, reports.length);
  const categoryColors: Record<string, string> = {
    pothole: "#f59e0b",
    accident: "#f43f5e",
    flood: "#0ea5e9",
    "poor-lighting": "#6366f1",
    construction: "#a855f7",
    garbage: "#84cc16",
    "broken-signal": "#ef4444",
    "stray-dogs": "#eab308",
    "road-block": "#f97316",
    "open-drain": "#06b6d4",
    "fallen-tree": "#10b981",
    "unsafe-area": "#ec4899",
  };
  const categoryLabels: Record<string, string> = {
    pothole: "Pothole",
    accident: "Accident",
    flood: "Flood",
    "poor-lighting": "Lighting",
    construction: "Construction",
    garbage: "Garbage",
    "broken-signal": "Signals",
    "stray-dogs": "Animals",
    "road-block": "Road Block",
    "open-drain": "Drains",
    "fallen-tree": "Fallen Tree",
    "unsafe-area": "Unsafe Area",
  };
  const categoryBreakdown = categories.slice(0, 6).map(([cat, count]) => ({
    name: categoryLabels[cat] ?? cat,
    value: Math.round((count / total) * 100),
    color: categoryColors[cat] ?? "#64748b",
  }));

  const initials = user?.name ? user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase() : "U";

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-2xl bg-white p-8 text-center shadow ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <Sparkles className="mx-auto mb-3 h-10 w-10 text-brand-500" />
          <h2 className="text-lg font-bold">Sign in to view your dashboard</h2>
          <p className="mt-1 text-sm text-slate-500">Track your reports, points, and badges.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-800 to-indigo-900 p-6 text-white shadow-xl shadow-brand-500/20">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold backdrop-blur">{initials}</div>
              <span className="absolute -bottom-1 -right-1 rounded-full bg-emerald-500 p-1 ring-2 ring-brand-700">
                <CheckCircle2 className="h-3 w-3 text-white" />
              </span>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-brand-200">{currentLevel.name}</div>
              <h1 className="text-xl font-bold">{user.name}</h1>
              <p className="text-xs text-brand-200">Joined {new Date(user.joinDate).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{points}</div>
              <div className="text-[10px] uppercase tracking-wider text-brand-200">Points</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{userReports}</div>
              <div className="text-[10px] uppercase tracking-wider text-brand-200">Reports</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{verified}</div>
              <div className="text-[10px] uppercase tracking-wider text-brand-200">Verified</div>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span>{currentLevel.name}</span>
            <span className="text-brand-200">{nextLevel ? `${nextLevel.min - points} pts to ${nextLevel.name}` : "Max level reached"}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-400" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-brand-200">
            {LEVELS.map((l) => (
              <span key={l.name} className="flex flex-col items-center gap-0.5">
                <span className="h-2 w-2 rounded-full bg-white/60" />
                <span className="hidden sm:block">{l.name.split(" ")[0]}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Reports submitted", value: userReports, delta: `+${weeklyCounts[weeklyCounts.length - 1] ?? 0} this week`, icon: MapPin, color: "blue" },
          { label: "Verified by AI", value: verified, delta: `${userReports ? Math.round((verified / userReports) * 100) : 0}% accuracy`, icon: CheckCircle2, color: "emerald" },
          { label: "Points earned", value: points, delta: `${points} total`, icon: Sparkles, color: "violet" },
          { label: "Resolved", value: resolved, delta: `of ${userReports}`, icon: Trophy, color: "amber" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{s.label}</div>
                <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{s.value}</div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{s.delta}</div>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                s.color === "blue" ? "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300" :
                s.color === "emerald" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300" :
                s.color === "violet" ? "bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300" :
                "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300"
              }`}>
                <s.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Weekly report activity</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Your reports over the last 7 days</p>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              <TrendingUp className="mr-1 inline h-3 w-3" /> Live
            </span>
          </div>

          <div className="grid grid-cols-7 items-end gap-2 h-48">
            {weeklyCounts.map((v, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className="text-[10px] font-bold text-slate-700 dark:text-slate-200">{v}</div>
                <div className="w-full rounded-t-lg bg-gradient-to-t from-brand-600 to-brand-400 transition hover:from-brand-700 hover:to-brand-500" style={{ height: `${(v / maxWeek) * 100}%`, minHeight: v > 0 ? "8%" : "2%" }} />
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{WEEKDAYS[idx]}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Total</div>
              <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{userReports}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Avg per day</div>
              <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{(userReports / 7).toFixed(1)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Best streak</div>
              <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{user.streak} days</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Category breakdown</h3>
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">What you've been reporting</p>
          {categoryBreakdown.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-sm text-slate-400">No reports yet</div>
          ) : (
            <>
              <div className="flex justify-center">
                <DonutChart data={categoryBreakdown} total={categoryBreakdown.reduce((a, c) => a + c.value, 0)} />
              </div>
              <div className="mt-3 space-y-1.5">
                {categoryBreakdown.map((c) => (
                  <div key={c.name} className="flex items-center gap-2 text-xs">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                    <span className="flex-1 text-slate-700 dark:text-slate-200">{c.name}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{c.value}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Badges</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Earn badges by helping the community</p>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{badges.filter((b) => b.earned).length} / {badges.length} earned</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {badges.map((b) => {
            const Icon = b.id === "b1" ? Star : b.id === "b2" ? CheckCircle2 : b.id === "b3" ? Shield : b.id === "b4" ? Trophy : b.id === "b5" ? Sparkles : Target;
            return (
              <div key={b.id} className={`group relative overflow-hidden rounded-2xl border-2 p-4 text-center transition ${
                b.earned
                  ? "border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 dark:border-amber-700 dark:from-amber-900/20 dark:to-orange-900/20"
                  : "border-dashed border-slate-200 bg-slate-50 opacity-60 dark:border-slate-700 dark:bg-slate-900/30"
              }`}>
                <div className={`mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg ${
                  b.earned ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-200" : "bg-slate-300 dark:bg-slate-700"
                }`}>
                  <Icon className="h-7 w-7" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">{b.name}</div>
                <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">{b.description}</div>
                {b.earned && (
                  <div className="absolute right-2 top-2 rounded-full bg-emerald-500 p-0.5">
                    <CheckCircle2 className="h-3 w-3 text-white" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <button onClick={() => onNavigate("report")} className="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-4 text-white shadow-lg shadow-brand-500/20 hover:shadow-xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-white">
            <Camera />
          </div>
          <div className="flex-1 text-left">
            <div className="text-sm font-bold">Report new issue</div>
            <div className="text-xs text-brand-100">Earn +25 points</div>
          </div>
          <Zap className="h-4 w-4 transition group-hover:translate-x-1" />
        </button>
        <button onClick={() => onNavigate("volunteer")} className="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 p-4 text-white shadow-lg shadow-emerald-500/20 hover:shadow-xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-white">
            <Trophy />
          </div>
          <div className="flex-1 text-left">
            <div className="text-sm font-bold">Join volunteer event</div>
            <div className="text-xs text-emerald-100">Help your city</div>
          </div>
          <Target className="h-4 w-4 transition group-hover:translate-x-1" />
        </button>
        <button onClick={() => onNavigate("community")} className="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 p-4 text-white shadow-lg shadow-violet-500/20 hover:shadow-xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-white">
            <MessageCircle />
          </div>
          <div className="flex-1 text-left">
            <div className="text-sm font-bold">Confirm community reports</div>
            <div className="text-xs text-violet-100">Earn +5 points each</div>
          </div>
          <Star className="h-4 w-4 transition group-hover:translate-x-1" />
        </button>
      </section>
    </div>
  );
}

const Camera = ({ className }: { className?: string }) => (
  <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
);

const MessageCircle = ({ className }: { className?: string }) => (
  <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

function DonutChart({ data, total }: { data: { name: string; value: number; color: string }[]; total: number }) {
  let cumulative = 0;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg viewBox="0 0 160 160" className="h-40 w-40">
      <circle cx="80" cy="80" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="18" className="dark:opacity-30" />
      {data.map((d, idx) => {
        const portion = (d.value / Math.max(1, total)) * circumference;
        const offset = (cumulative / Math.max(1, total)) * circumference;
        cumulative += d.value;
        return (
          <circle
            key={idx}
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={d.color}
            strokeWidth="18"
            strokeDasharray={`${portion} ${circumference}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 80 80)"
            className="transition-all"
          />
        );
      })}
      <text x="80" y="76" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="22" fontWeight="bold">{total}%</text>
      <text x="80" y="94" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize="10">Reported</text>
    </svg>
  );
}