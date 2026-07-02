import { useEffect, useMemo, useState } from "react";
import { Search, MapPin, X, Navigation2, Compass } from "lucide-react";
import { useStore } from "../store";
import { geocode } from "../geo";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (address: string, lat: number, lng: number, street: string, city: string) => void;
}

export default function SearchModal({ open, onClose, onSelect }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const favorites = useStore((s) => s.favorites);

  const suggestions = useMemo(() => {
    const base = [
      ...favorites.map((f) => ({ label: f.label, sub: f.address || "Saved place", lat: 0, lng: 0, street: f.address, city: f.label })),
      { label: "Nearest Hospital", sub: "Search to find hospitals", lat: 19.078, lng: 72.879, street: "City Hospital", city: "Your District" },
      { label: "Nearest Police", sub: "Search to find police stations", lat: 19.073, lng: 72.872, street: "City Police", city: "Your District" },
    ];
    if (!query) return base;
    return [
      { label: query, sub: "Search result", lat: geocode(query).lat, lng: geocode(query).lng, street: geocode(query).street, city: geocode(query).city },
      ...base.filter((s) => s.label.toLowerCase().includes(query.toLowerCase())),
    ];
  }, [query, favorites]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handlePick = (s: { label: string; lat: number; lng: number; street: string; city: string }) => {
    const point = s.lat === 0 ? geocode(s.label) : { lat: s.lat, lng: s.lng, street: s.street, city: s.city };
    onSelect(s.label, point.lat, point.lng, point.street, point.city);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 p-4 pt-20 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-700">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destination, area, or hazard..."
            className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button onClick={() => { const p = geocode("Current Location"); onSelect("Current Location", p.lat, p.lng, p.street, p.city); onClose(); }} className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
            <Navigation2 className="h-3 w-3" /> My location
          </button>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query && (
            <>
              <div className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Saved places</div>
              <div className="grid grid-cols-1 gap-1">
                {suggestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handlePick(q)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <MapPin className="h-5 w-5 text-brand-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-900 dark:text-white">{q.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{q.sub}</div>
                    </div>
                    <Compass className="h-4 w-4 text-slate-300" />
                  </button>
                ))}
              </div>
            </>
          )}

          {query && (
            <div className="grid grid-cols-1 gap-1">
              {suggestions.length === 0 ? (
                <div className="px-3 py-8 text-center text-sm text-slate-400">No matches found</div>
              ) : (
                suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handlePick(s)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <MapPin className="h-4 w-4 text-brand-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-900 dark:text-white">{s.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{s.sub}</div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}