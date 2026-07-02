import { lazy, Suspense } from "react";
import { useStore } from "../store";
import { projectToViewBox } from "../geo";
import type { RouteOption } from "../types";

interface MapProps {
  routes?: RouteOption[];
  selectedRouteId?: string;
  showHeatmap?: boolean;
  showReports?: boolean;
  className?: string;
  interactive?: boolean;
  onSelectReport?: (id: string) => void;
  centerOn?: { lat: number; lng: number };
}

// Opt-in to Google Maps by setting this env var. Defaults to real OpenStreetMap
// tiles via Leaflet so the map works out of the box with no setup.
const HAS_GOOGLE_KEY = Boolean((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY);
const GoogleMapView = HAS_GOOGLE_KEY ? lazy(() => import("../GoogleMap")) : null;

// Real OpenStreetMap via Leaflet — works immediately, no API key needed.
import RealMap from "../RealMap";

export default function Map(props: MapProps) {
  if (HAS_GOOGLE_KEY && GoogleMapView) {
    return (
      <Suspense fallback={<RealMap {...props} />}>
        <GoogleMapView {...(props as any)} />
      </Suspense>
    );
  }
  return <RealMap {...props} />;
}

// Pure-SVG schematic fallback in case Leaflet fails to load (e.g. offline).
export function SchematicFallback({
  routes = [],
  selectedRouteId,
  showHeatmap: _showHeatmap = true,
  showReports = true,
  className = "",
  interactive: _interactive = true,
  onSelectReport,
  centerOn,
}: MapProps) {
  const reports = useStore((s) => s.reports);

  const projected = reports.map((r) => ({ ...r, ...projectToViewBox(r.lat, r.lng) }));
  const center = centerOn ? projectToViewBox(centerOn.lat, centerOn.lng) : { x: 20, y: 70 };
  const routeColor = (type: RouteOption["type"]) =>
    type === "safest" ? "#10b981" : type === "fastest" ? "#f59e0b" : "#3b82f6";

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 ${className}`}
      style={{ minHeight: 300 }}
    >
      <div className="absolute inset-0 map-grid dark:opacity-50" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full">
        <path d="M 0,55 Q 20,40 35,52 T 70,60 Q 90,68 100,55 L 100,100 L 0,100 Z" fill="#bfdbfe" opacity="0.6" />
        <ellipse cx="22" cy="25" rx="12" ry="8" fill="#86efac" opacity="0.7" />
        <ellipse cx="78" cy="78" rx="10" ry="6" fill="#86efac" opacity="0.7" />
        <g stroke="#94a3b8" strokeWidth="0.6" opacity="0.55" fill="none">
          <path d="M 0,30 L 100,30" /><path d="M 0,60 L 100,60" />
          <path d="M 30,0 L 30,100" /><path d="M 65,0 L 65,100" />
        </g>
        {routes.map((r) => {
          const isSelected = selectedRouteId ? r.id === selectedRouteId : r.type === "balanced";
          const color = routeColor(r.type);
          const pts = r.polyline.map((p) => `${p.x},${p.y}`).join(" ");
          if (!pts) return null;
          return (
            <polyline key={r.id} points={pts} fill="none" stroke={color} strokeWidth={isSelected ? 0.8 : 0.5} strokeLinecap="round" opacity={isSelected ? 1 : 0.4} />
          );
        })}
      </svg>
      {showReports && projected.map((r) => (
        <button
          key={r.id}
          type="button"
          onClick={() => onSelectReport?.(r.id)}
          className="absolute -translate-x-1/2 -translate-y-1/2 bounce-soft"
          style={{ left: `${r.x}%`, top: `${r.y}%` }}
        >
          <div className={`h-5 w-5 rounded-full ${r.severity === "high" ? "bg-rose-500" : r.severity === "medium" ? "bg-amber-500" : "bg-emerald-500"} ring-2 ring-white shadow`} />
        </button>
      ))}
      <div className="absolute" style={{ left: `${center.x}%`, top: `${center.y}%` }}>
        <div className="relative -translate-x-1/2 -translate-y-1/2">
          <span className="absolute inset-0 -m-2 animate-ping rounded-full bg-brand-500/40" />
          <span className="relative block h-4 w-4 rounded-full bg-brand-600 ring-2 ring-white shadow" />
        </div>
      </div>
    </div>
  );
}
