import { useState } from "react";
import { Bell, Moon, Sun, Shield, Search, Menu, X, MapPin, ChevronDown, AlertTriangle, CloudRain, Activity, BadgeCheck, Sparkles, CheckCircle2 } from "lucide-react";
import { useTheme } from "../ThemeContext";
import { actions, useStore } from "../store";
import type { Notification } from "../types";

interface TopNavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onOpenSearch: () => void;
  onOpenReport: () => void;
  onRequestAuth: () => void;
}

const NAV_ITEMS = [
  { id: "home", label: "Map" },
  { id: "routes", label: "Routes" },
  { id: "report", label: "Report" },
  { id: "community", label: "Community" },
  { id: "dashboard", label: "Dashboard" },
  { id: "volunteer", label: "Volunteer" },
];

const NOTIF_ICONS: Record<Notification["type"], React.ComponentType<{ className?: string }>> = {
  flood: CloudRain,
  accident: AlertTriangle,
  "route-update": Activity,
  rain: CloudRain,
  badge: BadgeCheck,
  resolved: CheckCircle2,
  "road-closed": AlertTriangle,
};

const NOTIF_COLORS: Record<Notification["type"], string> = {
  flood: "bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300",
  accident: "bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300",
  "route-update": "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300",
  rain: "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300",
  badge: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
  resolved: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300",
  "road-closed": "bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300",
};

export default function TopNav({ currentPage, onNavigate, onOpenSearch, onOpenReport, onRequestAuth }: TopNavProps) {
  const { theme, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const user = useStore((s) => s.user);
  const notifications = useStore((s) => s.notifications);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const initials = user?.name
    ? user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "U";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <button onClick={() => onNavigate("home")} className="flex items-center gap-2">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/20">
            <Shield className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">SafeRoute</div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-brand-600 dark:text-brand-400">AI &middot; Community</div>
          </div>
        </button>

        <button
          onClick={onOpenSearch}
          className="ml-2 hidden flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-500 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 sm:flex md:max-w-md"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1">Search destination, area, hazard...</span>
          <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-mono text-slate-500 shadow-sm dark:bg-slate-900">Cmd+K</kbd>
        </button>

        <nav className="ml-auto hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((it) => {
            const active = currentPage === it.id;
            return (
              <button
                key={it.id}
                onClick={() => (it.id === "report" ? onOpenReport() : onNavigate(it.id))}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {it.label}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          <div className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</h3>
                  <button onClick={() => actions.markAllNotificationsRead()} className="text-xs text-brand-600 hover:underline dark:text-brand-400">Mark all read</button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-slate-400">No notifications yet</div>
                  ) : (
                    notifications.map((n) => {
                      const Icon = NOTIF_ICONS[n.type] ?? Sparkles;
                      return (
                        <div key={n.id} className={`border-b border-slate-100 p-4 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700/40 ${n.unread ? "bg-brand-50/50 dark:bg-brand-900/10" : ""}`}>
                          <div className="flex items-start gap-3">
                            <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${NOTIF_COLORS[n.type]}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1">
                              <div className="text-sm font-semibold text-slate-900 dark:text-white">{n.title}</div>
                              <div className="text-xs text-slate-600 dark:text-slate-300">{n.body}</div>
                              <div className="mt-1 text-[10px] uppercase tracking-wider text-slate-400">{n.time}</div>
                            </div>
                            {n.unread && <span className="mt-1 h-2 w-2 rounded-full bg-brand-500" />}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={toggle}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user ? (
            <button onClick={() => onNavigate("profile")} className="ml-1 flex items-center gap-2 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 px-2 py-1.5 text-white shadow-md hover:shadow-lg">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-xs font-bold">{initials}</div>
              <span className="hidden text-xs font-semibold sm:block">{user.name.split(" ")[0]}</span>
              <ChevronDown className="hidden h-3.5 w-3.5 sm:block" />
            </button>
          ) : (
            <button onClick={onRequestAuth} className="ml-1 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 px-3 py-1.5 text-xs font-semibold text-white shadow-md">
              Sign in
            </button>
          )}

          <button onClick={() => setMobileOpen(true)} className="ml-1 flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-72 bg-white p-5 shadow-2xl dark:bg-slate-800">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-brand-600" />
                <span className="font-bold text-slate-900 dark:text-white">Menu</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((it) => (
                <button
                  key={it.id}
                  onClick={() => { it.id === "report" ? onOpenReport() : onNavigate(it.id); setMobileOpen(false); }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    currentPage === it.id
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {it.label}
                </button>
              ))}
              <button
                onClick={() => { onNavigate("profile"); setMobileOpen(false); }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Profile
              </button>
              <button
                onClick={() => { onNavigate("favorites"); setMobileOpen(false); }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Favorites
              </button>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}