import { useMemo, useState } from "react";
import { Heart, MessageCircle, CheckCircle2, ShieldCheck, Filter, Search, ThumbsUp, Send } from "lucide-react";
import Map from "../components/Map";
import { SEVERITY_META } from "../types";
import type { ReportCategory, Severity } from "../types";
import { actions, useStore } from "../store";
import { CategoryIcon } from "../icons";
import AuthGate from "../components/AuthGate";

const FILTERS: { key: "all" | ReportCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pothole", label: "Pothole" },
  { key: "accident", label: "Accident" },
  { key: "flood", label: "Flood" },
  { key: "poor-lighting", label: "Lighting" },
  { key: "construction", label: "Construction" },
  { key: "garbage", label: "Garbage" },
  { key: "stray-dogs", label: "Animals" },
];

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

export default function CommunityPage() {
  const [filter, setFilter] = useState<"all" | ReportCategory>("all");
  const [sort, setSort] = useState<"recent" | "trending" | "severity">("recent");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lockedFeature, setLockedFeature] = useState<string | null>(null);

  const reports = useStore((s) => s.reports);
  const liked = useStore((s) => s.liked);
  const confirmed = useStore((s) => s.confirmed);
  const commentInputs = useStore((s) => s.commentInputs);
  const comments = useStore((s) => s.comments);
  const user = useStore((s) => s.user);

  const requireAuth = (feature: string) => {
    if (user) return true;
    setLockedFeature(feature);
    return false;
  };

  const gatedToggleLike = (id: string) => requireAuth("like this report") && actions.toggleLike(id);
  const gatedToggleConfirm = (id: string) => requireAuth("confirm this report") && actions.toggleConfirm(id);
  const gatedToggleResolved = (id: string) => requireAuth("mark issues as resolved") && actions.toggleResolved(id);
  const gatedAddComment = (id: string) => requireAuth("add comments") && actions.addComment(id);

  const filtered = useMemo(() => {
    let list = reports.filter((r) => (filter === "all" ? true : r.category === filter));
    if (search) list = list.filter((r) => r.title.toLowerCase().includes(search.toLowerCase()) || r.street.toLowerCase().includes(search.toLowerCase()));
    list = [...list].sort((a, b) => {
      if (sort === "recent") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sort === "trending") return (b.likes + b.confirms) - (a.likes + a.confirms);
      const sev: Record<Severity, number> = { high: 3, medium: 2, low: 1 };
      return sev[b.severity] - sev[a.severity];
    });
    return list;
  }, [reports, filter, sort, search]);

  const activeReport = selectedId ? reports.find((r) => r.id === selectedId) : null;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
      <div className="rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 p-6 text-white shadow-xl">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-100">
          <Heart className="h-3.5 w-3.5" /> Community-driven safety
        </div>
        <h1 className="mt-1 text-2xl font-bold">Latest reports from your area</h1>
        <p className="mt-1 text-sm text-violet-100">Verified by AI, confirmed by neighbors. Together we make roads safer.</p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
            <div className="text-2xl font-bold">{reports.filter((r) => !r.resolved).length}</div>
            <div className="text-xs text-violet-100">Active reports</div>
          </div>
          <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
            <div className="text-2xl font-bold">{reports.filter((r) => r.verified).length}</div>
            <div className="text-xs text-violet-100">AI verified</div>
          </div>
          <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
            <div className="text-2xl font-bold">{reports.filter((r) => r.resolved).length}</div>
            <div className="text-xs text-violet-100">Resolved</div>
          </div>
          <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
            <div className="text-2xl font-bold">{Object.values(confirmed).filter(Boolean).length + Object.values(liked).filter(Boolean).length}</div>
            <div className="text-xs text-violet-100">Your activity</div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Filter className="h-3.5 w-3.5" /> Filter:
          </div>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                filter === f.key
                  ? "bg-brand-600 text-white shadow"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900/40">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports, streets..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-700">
            {([
              { id: "recent", label: "Recent" },
              { id: "trending", label: "Trending" },
              { id: "severity", label: "Severity" },
            ] as const).map((s) => (
              <button
                key={s.id}
                onClick={() => setSort(s.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  sort === s.id ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
              <p className="font-semibold">No reports match your filters.</p>
              <p className="mt-1 text-xs">Be the first to report a hazard in your area.</p>
            </div>
          ) : (
            filtered.map((r) => {
              const sev = SEVERITY_META[r.severity];
              const isLiked = !!liked[r.id];
              const isConfirmed = !!confirmed[r.id];
              const isSelected = selectedId === r.id;
              const commentList = comments[r.id] ?? [];
              const inputVal = commentInputs[r.id] ?? "";
              return (
                <article
                  key={r.id}
                  className={`overflow-hidden rounded-2xl bg-white shadow-sm ring-1 transition dark:bg-slate-800 ${
                    isSelected ? "ring-2 ring-brand-500" : "ring-slate-200 dark:ring-slate-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(isSelected ? null : r.id)}
                    className="relative flex h-32 w-full items-center gap-3 overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 px-4 text-left dark:from-slate-700 dark:via-slate-800 dark:to-slate-900"
                  >
                    <div className="absolute inset-0 map-grid opacity-30" />
                    <div className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${r.severity === "high" ? "bg-rose-500" : r.severity === "medium" ? "bg-amber-500" : "bg-emerald-500"} text-white shadow-md`}>
                      <CategoryIcon category={r.category} size={22} />
                    </div>
                    <div className="relative">
                      <div className="rounded-lg bg-white/95 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700 shadow-sm backdrop-blur dark:bg-slate-800/95 dark:text-slate-200">
                        {r.category.replace("-", " ")}
                      </div>
                    </div>
                    {r.verified && (
                      <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-1 text-[10px] font-bold text-white shadow-md">
                        <ShieldCheck className="h-3 w-3" /> Verified &middot; {r.confidence}%
                      </div>
                    )}
                    <div className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-slate-700 shadow-sm backdrop-blur dark:bg-slate-800/90 dark:text-slate-200">
                      {timeAgo(r.createdAt)}
                    </div>
                  </button>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{r.title}</h3>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{r.street}, {r.city}</p>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${sev.bg} ${sev.color}`}>
                        {sev.label}
                      </span>
                    </div>

                    {r.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{r.description}</p>}

                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[10px] font-bold text-white">
                        {r.isAnonymous ? "?" : r.reporter.charAt(0).toUpperCase()}
                      </div>
                      <span>{r.isAnonymous ? "Anonymous" : r.reporter}</span>
                      {r.resolved && (
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Resolved
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-1 border-t border-slate-100 pt-3 dark:border-slate-700">
                      <button
                        onClick={() => gatedToggleLike(r.id)}
                        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                          isLiked ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? "fill-current" : ""}`} />
                        {r.likes}
                      </button>
                      <button
                        onClick={() => gatedToggleConfirm(r.id)}
                        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                          isConfirmed ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        {r.confirms} confirm
                      </button>
                      <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700">
                        <MessageCircle className="h-3.5 w-3.5" /> {r.comments}
                      </button>
                      {!r.resolved && (
                        <button onClick={() => gatedToggleResolved(r.id)} className="ml-auto flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mark resolved
                        </button>
                      )}
                    </div>

                    {isSelected && (
                      <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-700">
                        <div className="space-y-2">
                          {commentList.length === 0 ? (
                            <p className="text-xs text-slate-400">No comments yet. Be the first to add context.</p>
                          ) : (
                            commentList.map((c) => (
                              <div key={c.id} className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900/40">
                                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">{c.author} <span className="ml-1 text-[10px] font-normal text-slate-400">{c.time}</span></div>
                                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{c.text}</div>
                              </div>
                            ))
                          )}
                        </div>
                        {user ? (
                          <div className="mt-2 flex items-center gap-2">
                            <input
                              value={inputVal}
                              onChange={(e) => actions.setCommentInput(r.id, e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && gatedAddComment(r.id)}
                              placeholder="Add a comment..."
                              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button onClick={() => gatedAddComment(r.id)} disabled={!inputVal.trim()} className="rounded-lg bg-brand-600 p-1.5 text-white shadow disabled:opacity-40">
                              <Send className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-slate-400">Sign in to comment and earn points.</p>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        <div className="space-y-3">
          <div className="h-[420px]">
            <Map showHeatmap={false} showReports={false} onSelectReport={() => {}} />
          </div>
          {activeReport && (
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Selected report</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{activeReport.title}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-rose-50 p-2 dark:bg-rose-900/30">
                  <div className="font-bold text-rose-700 dark:text-rose-300">{activeReport.likes}</div>
                  <div className="text-rose-600/80 dark:text-rose-300/80">Likes</div>
                </div>
                <div className="rounded-lg bg-emerald-50 p-2 dark:bg-emerald-900/30">
                  <div className="font-bold text-emerald-700 dark:text-emerald-300">{activeReport.confirms}</div>
                  <div className="text-emerald-600/80 dark:text-emerald-300/80">Confirms</div>
                </div>
                <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-900/30">
                  <div className="font-bold text-blue-700 dark:text-blue-300">{activeReport.comments}</div>
                  <div className="text-blue-600/80 dark:text-blue-300/80">Comments</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <AuthGate
        open={!!lockedFeature}
        onClose={() => setLockedFeature(null)}
        feature={lockedFeature ?? "interact with reports"}
        description="Sign in to like, confirm, comment on reports and mark them as resolved. Your contributions earn safety points."
      />
    </div>
  );
}