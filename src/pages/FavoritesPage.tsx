import { useState } from "react";
import { Heart, MapPin, Navigation, Plus, Star, Clock, Shield, X } from "lucide-react";
import { actions, useStore } from "../store";
import { computeAreaSafetyScore, distanceKm, geocode } from "../geo";
import { FavoriteIcon } from "../icons";

export default function FavoritesPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const favorites = useStore((s) => s.favorites);
  const reports = useStore((s) => s.reports);
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("Home");
  const [newAddress, setNewAddress] = useState("");

  const handleAdd = () => {
    if (!newAddress.trim()) return;
    actions.addFavorite({ label: newLabel || "Saved place", address: newAddress, type: newLabel.toLowerCase() });
    setNewAddress("");
    setAdding(false);
  };

  const scoreFor = (addr: string) => {
    const p = geocode(addr);
    return computeAreaSafetyScore(reports, p);
  };

  const commuteFor = (addr: string) => {
    const home = geocode("Downtown");
    const dest = geocode(addr);
    return Math.max(5, Math.round(distanceKm(home, dest) * 4 + 5));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6">
      <div className="rounded-2xl bg-gradient-to-br from-rose-500 via-pink-600 to-fuchsia-600 p-6 text-white shadow-xl">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-100">
          <Heart className="h-3.5 w-3.5 fill-current" /> Your favorite places
        </div>
        <h1 className="mt-1 text-2xl font-bold">Save the places you love</h1>
        <p className="mt-1 text-sm text-rose-100">Quick access to Home, Office, College and more, with live safety scores.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {favorites.map((loc) => {
          const score = scoreFor(loc.address);
          const commute = commuteFor(loc.address);
          return (
            <div key={loc.id} className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md dark:bg-slate-800 dark:ring-slate-700">
              <div className="absolute right-3 top-3">
                <button onClick={() => actions.removeFavorite(loc.id)} className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-rose-600 hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-300">
                  <Heart className="h-4 w-4 fill-current" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md">
                  <FavoriteIcon label={loc.label} size={20} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{loc.label}</div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">{loc.address || "Set address"}</div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-900/40">
                <div className="flex items-center gap-1.5 text-xs">
                  <Shield className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-slate-500 dark:text-slate-400">Safety</span>
                </div>
                <div className="text-sm font-bold text-emerald-600">{score}%</div>
              </div>

              <div className="mt-2 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-900/40">
                <div className="flex items-center gap-1.5 text-xs">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span className="text-slate-500 dark:text-slate-400">Avg. commute</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{commute} min</div>
              </div>

              <button
                onClick={() => onNavigate("routes")}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-50 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-900/30 dark:text-brand-300 dark:hover:bg-brand-900/50"
              >
                <Navigation className="h-3.5 w-3.5" /> Get directions
              </button>
            </div>
          );
        })}

        {adding ? (
          <div className="rounded-2xl border-2 border-brand-400 bg-white p-4 shadow dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">New favorite</div>
              <button onClick={() => setAdding(false)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
            </div>
            <select value={newLabel} onChange={(e) => setNewLabel(e.target.value)} className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900/40">
              <option>Home</option>
              <option>Office</option>
              <option>College</option>
              <option>Gym</option>
              <option>Other</option>
            </select>
            <input value={newAddress} onChange={(e) => setNewAddress(e.target.value)} placeholder="Address" className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900/40" />
            <button onClick={handleAdd} className="mt-3 w-full rounded-lg bg-brand-600 py-1.5 text-sm font-semibold text-white">Add</button>
          </div>
        ) : (
          <button onClick={() => setAdding(true)} className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-slate-500 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900/30 dark:text-slate-400 dark:hover:border-brand-500 dark:hover:bg-brand-900/20">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow dark:bg-slate-800">
              <Plus className="h-6 w-6" />
            </div>
            <span className="text-sm font-semibold">Add new favorite</span>
            <span className="text-xs">Home, Office, Gym...</span>
          </button>
        )}
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">Recently visited</h3>
        {reports.length === 0 ? (
          <p className="text-sm text-slate-400">No recent visits yet.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {reports.slice(0, 4).map((r) => (
              <div key={r.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700/40">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-700">
                  <MapPin className="h-5 w-5 text-slate-500 dark:text-slate-300" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{r.street}</div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3 w-3" /> {r.city}
                  </div>
                </div>
                <Star className="h-4 w-4 text-amber-400" />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}