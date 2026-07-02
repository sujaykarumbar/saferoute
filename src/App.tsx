import { useEffect, useState } from "react";
import TopNav from "./components/TopNav";
import SearchModal from "./components/SearchModal";
import SOSButton from "./components/SOSButton";
import AuthGate from "./components/AuthGate";
import { ThemeProvider } from "./ThemeContext";
import HomePage from "./pages/HomePage";
import RoutesPage from "./pages/RoutesPage";
import ReportPage from "./pages/ReportPage";
import CommunityPage from "./pages/CommunityPage";
import DashboardPage from "./pages/DashboardPage";
import VolunteerPage from "./pages/VolunteerPage";
import FavoritesPage from "./pages/FavoritesPage";
import ProfilePage from "./pages/ProfilePage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AuthPage from "./pages/AuthPage";
import { useStore, useStoreInit } from "./store";
import { DevDiagnosticsPanel } from "./components/DevDiagnostics";

interface PendingAction {
  feature: string;
  description?: string;
  benefits?: string[];
}

export default function App() {
  useStoreInit();
  const [page, setPage] = useState<string>("home");
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [gateAction, setGateAction] = useState<PendingAction | null>(null);
  const [pendingDest, setPendingDest] = useState<{ lat: number; lng: number; street: string; city: string; label: string } | null>(null);
  const user = useStore((s) => s.user);

  // After successful sign in, run any pending gated action
  useEffect(() => {
    if (user && gateAction) {
      // If they were trying to open the report page, open it now
      if (gateAction.feature.toLowerCase().includes("report")) {
        setReportOpen(true);
      }
      setGateAction(null);
    }
  }, [user, gateAction]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [page]);

  // Generic helper: ask for sign-in if needed, then continue
  const requireAuth = (action?: PendingAction) => {
    if (user) return true;
    setAuthOpen(true);
    if (action) setGateAction(action);
    return false;
  };

  const handleNavigate = (p: string) => {
    // Gate private pages
    if (!user && (p === "dashboard" || p === "favorites" || p === "profile")) {
      requireAuth({ feature: "your dashboard", description: "Personal stats, points, badges and settings live here." });
      return;
    }
    if (p !== "routes") setPendingDest(null);
    setPage(p);
  };

  const handleOpenSearch = () => setSearchOpen(true);

  const handlePickDestination = (label: string, lat: number, lng: number, street: string, city: string) => {
    setPendingDest({ lat, lng, street, city, label });
    setPage("routes");
  };

  const openReport = () => {
    if (!user) {
      setAuthOpen(true);
      setGateAction({ feature: "submit reports", description: "Sign in to submit hazard reports and earn safety points.", benefits: ["+25 points per verified report", "Track your contributions", "AI-verified status"] });
      return;
    }
    setReportOpen(true);
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        <TopNav
          currentPage={page}
          onNavigate={handleNavigate}
          onOpenSearch={handleOpenSearch}
          onOpenReport={openReport}
          onRequestAuth={() => setAuthOpen(true)}
        />

        <main className="fade-up safe-bottom-extra lg:pb-6">
          {page === "home" && (
            <HomePage onNavigate={handleNavigate} onOpenSearch={handleOpenSearch} onOpenReport={openReport} />
          )}
          {page === "routes" && (
            <RoutesPage
              onOpenSearch={handleOpenSearch}
              pendingDest={pendingDest}
            />
          )}
          {page === "report" && <ReportPage onDone={() => setPage("community")} onClose={() => setPage("home")} />}
          {page === "community" && <CommunityPage />}
          {page === "dashboard" && (user ? <DashboardPage onNavigate={handleNavigate} /> : <LockedPage onSignIn={() => setAuthOpen(true)} feature="your dashboard" />)}
          {page === "volunteer" && <VolunteerPage />}
          {page === "favorites" && (user ? <FavoritesPage onNavigate={handleNavigate} /> : <LockedPage onSignIn={() => setAuthOpen(true)} feature="your favorites" />)}
          {page === "profile" && (user ? <ProfilePage /> : <LockedPage onSignIn={() => setAuthOpen(true)} feature="your profile" />)}
          {page === "analytics" && <AnalyticsPage />}
        </main>

        <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 safe-bottom lg:hidden">
          <div className="grid grid-cols-5 px-1 py-1">
            {([
              { id: "home", label: "Map", render: () => <MapIcon />, gated: false },
              { id: "routes", label: "Routes", render: () => <RouteIcon />, gated: false },
              { id: "report", label: "Report", isCenter: true, render: () => <CameraIcon />, gated: true, feature: "submit reports" },
              { id: "community", label: "Community", render: () => <ChatIcon />, gated: false },
              { id: "dashboard", label: "You", render: () => <UserIcon />, gated: true, feature: "your dashboard" },
            ] as const).map((it) => {
              const active = page === it.id;
              const isCenter = "isCenter" in it && it.isCenter;
              const isGated = "gated" in it && it.gated && !user;
              if (isCenter) {
                return (
                  <button
                    key={it.id}
                    onClick={openReport}
                    className="relative -mt-6 flex flex-col items-center"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30">
                      <it.render />
                    </div>
                    <span className="mt-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">{it.label}</span>
                  </button>
                );
              }
              return (
                <button
                  key={it.id}
                  onClick={() => {
                    if (isGated) {
                      requireAuth({ feature: it.feature, description: `Sign in to access ${it.label.toLowerCase()}.` });
                      return;
                    }
                    handleNavigate(it.id);
                  }}
                  className={`relative flex flex-col items-center gap-0.5 rounded-lg py-2 transition ${
                    active ? "text-brand-600 dark:text-brand-400" : isGated ? "text-slate-400 dark:text-slate-500" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <span className="relative">
                    <it.render />
                    {isGated && (
                      <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-amber-500 text-white">
                        <Lock className="h-2 w-2" />
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] font-semibold">{it.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {!reportOpen && !authOpen && !gateAction && <SOSButton />}
        {!reportOpen && !authOpen && !gateAction && <DevDiagnosticsPanel />}

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelect={(label, lat, lng, street, city) => handlePickDestination(label, lat, lng, street, city)}
        />

        {reportOpen && (
          <div className="fixed inset-0 z-[55] overflow-y-auto bg-slate-50 dark:bg-slate-900">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Report an Issue</h2>
              <button onClick={() => setReportOpen(false)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">Close</button>
            </div>
            <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6">
              <ReportPage onDone={() => { setReportOpen(false); setPage("community"); }} onClose={() => setReportOpen(false)} />
            </div>
          </div>
        )}

        {authOpen && (
          <AuthPage
            onClose={() => setAuthOpen(false)}
            onAuthed={() => {
              setAuthOpen(false);
              setPage("home");
            }}
          />
        )}

        <AuthGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          feature={gateAction?.feature ?? ""}
          description={gateAction?.description}
          benefits={gateAction?.benefits}
        />

        <footer className="mt-10 hidden border-t border-slate-200 bg-white px-4 py-8 dark:border-slate-800 dark:bg-slate-900 lg:block">
          <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow">
                  <ShieldIcon />
                </div>
                <span className="font-bold text-slate-900 dark:text-white">SafeRoute AI</span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Community-driven road safety. AI-verified. Privacy-first.</p>
              <p className="mt-1 text-[10px] text-slate-400">{user ? `Signed in as ${user.name}` : "Browsing as guest"}</p>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Product</div>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="cursor-pointer hover:text-brand-600" onClick={() => handleNavigate("routes")}>Route planner</li>
                <li className="cursor-pointer hover:text-brand-600" onClick={openReport}>Report an issue</li>
                <li className="cursor-pointer hover:text-brand-600" onClick={() => handleNavigate("community")}>Community</li>
                <li className="cursor-pointer hover:text-brand-600" onClick={() => handleNavigate("dashboard")}>Dashboard</li>
              </ul>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Company</div>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="cursor-pointer hover:text-brand-600">About</li>
                <li className="cursor-pointer hover:text-brand-600" onClick={() => handleNavigate("volunteer")}>Volunteer program</li>
                <li className="cursor-pointer hover:text-brand-600">Press</li>
                <li className="cursor-pointer hover:text-brand-600">Contact</li>
              </ul>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Legal</div>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="cursor-pointer hover:text-brand-600">Privacy</li>
                <li className="cursor-pointer hover:text-brand-600">Terms</li>
                <li className="cursor-pointer hover:text-brand-600">Security</li>
                <li className="cursor-pointer hover:text-brand-600">Data and encryption</li>
              </ul>
            </div>
          </div>
          <div className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 dark:border-slate-800">
            <span>2026 SafeRoute AI. All rights reserved.</span>
            <span className="flex items-center gap-1">
              <AlertTriangleIcon /> Safer streets everywhere.
            </span>
          </div>
        </footer>
      </div>
    </ThemeProvider>
  );
}

function LockedPage({ onSignIn, feature }: { onSignIn: () => void; feature: string }) {
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-2xl border-2 border-dashed border-brand-300 bg-gradient-to-br from-brand-50/60 to-indigo-50/60 p-8 text-center dark:border-brand-700 dark:from-brand-900/20 dark:to-indigo-900/20">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg">
          <LockIcon />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Sign in to access {feature}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">This area is private. Sign in to view your personal data and contributions.</p>
        <button onClick={onSignIn} className="mt-4 w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40">
          Sign in or sign up
        </button>
        <p className="mt-3 text-[10px] text-slate-400">Free forever. No credit card required.</p>
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

const MapIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2-6-2z" /><path d="M9 4v14M15 6v14" />
  </svg>
);

const RouteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6" cy="19" r="3" /><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" /><circle cx="18" cy="5" r="3" />
  </svg>
);

const CameraIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" />
  </svg>
);

const ChatIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

const UserIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);

const Lock = ({ className }: { className?: string }) => (
  <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const ShieldIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6z" />
  </svg>
);

const AlertTriangleIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.3 3.86a2 2 0 0 1 3.4 0l7.6 13.2A2 2 0 0 1 19.6 20H4.4a2 2 0 0 1-1.7-2.94z" /><path d="M12 9v4" /><circle cx="12" cy="16" r=".5" fill="currentColor" />
  </svg>
);