import { useState } from "react";
import { Users, Calendar, MapPin, Clock, Award, Sparkles, CheckCircle2, Heart } from "lucide-react";
import { actions, useStore } from "../store";
import { geocode } from "../geo";
import AuthGate from "../components/AuthGate";

interface VolunteerEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  spots: number;
}

function nextDate(daysFromNow: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

const SEED_EVENTS: VolunteerEvent[] = [
  { id: "v1", title: "Community Clean-up Drive", date: nextDate(3), time: "7:00 AM", spots: 24 },
  { id: "v2", title: "Road Safety Awareness Walk", date: nextDate(5), time: "10:00 AM", spots: 50 },
  { id: "v3", title: "Pothole Mapping Workshop", date: nextDate(9), time: "2:00 PM", spots: 30 },
];

export default function VolunteerPage() {
  const [locked, setLocked] = useState<string | null>(null);
  const joined = useStore((s) => s.volunteerJoined);
  const confirmed = useStore((s) => s.confirmed);
  const reports = useStore((s) => s.reports);
  const user = useStore((s) => s.user);

  const requireAuth = (feature: string) => {
    if (user) return true;
    setLocked(feature);
    return false;
  };
  const gatedJoin = (id: string) => requireAuth("join volunteer events") && actions.toggleVolunteer(id);

  const joinedCount = joined.length;
  const myConfirms = Object.values(confirmed).filter(Boolean).length;
  const verified = reports.filter((r) => r.verified).length;

  // Compute top contributors dynamically from the actual reports
  const contributors = (() => {
    const counts: Record<string, number> = {};
    for (const r of reports) counts[r.reporter] = (counts[r.reporter] ?? 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }));
  })();

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 p-6 text-white shadow-xl">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-100">
          <Heart className="h-3.5 w-3.5" /> Volunteer Program
        </div>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Be the change your city needs</h1>
        <p className="mt-1 max-w-xl text-sm text-emerald-100">
          Join clean-ups, road-safety drives and pothole mapping workshops. Make your neighborhood safer, earn recognition and unlock exclusive badges.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { v: user ? "You + others" : "Open to all", l: "Active volunteers" },
            { v: String(SEED_EVENTS.length), l: "Events available" },
            { v: String(joinedCount), l: "Your joined" },
            { v: "4.9", l: "Community rating" },
          ].map((s) => (
            <div key={s.l} className="rounded-xl bg-white/15 p-3 backdrop-blur">
              <div className="text-xl font-bold">{s.v}</div>
              <div className="text-xs text-emerald-100">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { title: "Join clean-ups", desc: "Help keep your neighborhood pristine.", color: "from-emerald-400 to-teal-500", icon: Users },
          { title: "Verify reports", desc: "Confirm hazards flagged by neighbors.", color: "from-violet-400 to-fuchsia-500", icon: CheckCircle2 },
          { title: "Update conditions", desc: "Help keep road data fresh for everyone.", color: "from-amber-400 to-orange-500", icon: MapPin },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${c.color} text-white shadow-lg`}>
              <c.icon className="h-5 w-5" />
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{c.title}</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.desc}</div>
          </div>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Upcoming events</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Sign up to make a difference</p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">{joinedCount} joined</span>
        </div>

        <div className="space-y-3">
          {SEED_EVENTS.map((e) => {
            const isJoined = joined.includes(e.id);
            return (
              <div key={e.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-brand-300 hover:shadow-sm dark:border-slate-700 dark:hover:border-brand-700">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 to-brand-200 text-brand-700 dark:from-brand-900/40 dark:to-brand-800/40 dark:text-brand-200">
                  <Calendar className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{e.title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {e.date}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {e.time}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {e.spots} spots</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {geocode(e.title).city}</span>
                  </div>
                </div>
                <button
                  onClick={() => gatedJoin(e.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    isJoined
                      ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:ring-emerald-700"
                      : "bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow hover:shadow-md"
                  }`}
                >
                  {isJoined ? <><CheckCircle2 className="mr-1 inline h-3.5 w-3.5" /> Joined</> : "Join event"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Top contributors</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">From {reports.length} report{reports.length === 1 ? "" : "s"}</span>
          </div>

          {contributors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
              No reports submitted yet. Submit one to appear here.
            </div>
          ) : (
            <div className="space-y-2">
              {contributors.map((u, idx) => {
                const colors = ["from-amber-400 to-yellow-500", "from-slate-300 to-slate-400", "from-orange-400 to-amber-600", "from-violet-400 to-violet-600", "from-blue-400 to-blue-600"];
                return (
                  <div key={u.name} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700/40">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${colors[idx] ?? colors[colors.length - 1]} text-base font-bold text-white shadow`}>
                      #{idx + 1}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{u.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.count} report{u.count === 1 ? "" : "s"} submitted</div>
                    </div>
                    <button className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">View</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-white shadow-xl">
            <Award className="mb-2 h-7 w-7" />
            <div className="text-sm font-semibold">Volunteer of the month</div>
            <div className="mt-1 text-xl font-bold">Nominate someone</div>
            <p className="mt-1 text-xs text-amber-50">Recognize neighbors making a difference.</p>
            <button className="mt-3 w-full rounded-xl bg-white px-3 py-2 text-xs font-bold text-amber-700 shadow hover:bg-amber-50">
              Nominate now
            </button>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Your impact</h3>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-2 dark:bg-emerald-900/30">
                <span className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300"><Clock className="h-3.5 w-3.5" /> Events joined</span>
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{joinedCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-blue-50 p-2 dark:bg-blue-900/30">
                <span className="flex items-center gap-1.5 text-xs text-blue-700 dark:text-blue-300"><Sparkles className="h-3.5 w-3.5" /> Confirms given</span>
                <span className="text-sm font-bold text-blue-700 dark:text-blue-300">{myConfirms}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-violet-50 p-2 dark:bg-violet-900/30">
                <span className="flex items-center gap-1.5 text-xs text-violet-700 dark:text-violet-300"><Award className="h-3.5 w-3.5" /> Verified reports</span>
                <span className="text-sm font-bold text-violet-700 dark:text-violet-300">{verified}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AuthGate
        open={!!locked}
        onClose={() => setLocked(null)}
        feature={locked ?? "join volunteer events"}
        description="Sign in to RSVP for community events and track your volunteer impact."
        benefits={["RSVP for clean-ups, drives, and workshops", "Track hours volunteered and impact", "Get recognized on the leaderboard", "Earn safety points for participation", "Meet neighbors who care about safer streets"]}
      />
    </div>
  );
}