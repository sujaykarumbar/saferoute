import { useMemo, useState, useCallback } from "react";
import { GoogleMap, useJsApiLoader, Marker, Polyline, InfoWindow, Circle } from "@react-google-maps/api";
import { MapPin, Layers, Plus, Minus, Compass, X } from "lucide-react";
import { useStore } from "./store";
import type { HazardReport } from "./types";
import { CategoryIcon } from "./icons";

interface GoogleMapViewProps {
  routes?: Array<{
    id: string;
    type: "fastest" | "safest" | "balanced";
    polyline: { x: number; y: number }[];
    safetyScore: number;
  }>;
  selectedRouteId?: string;
  showReports?: boolean;
  showHeatmap?: boolean;
  centerOn?: { lat: number; lng: number };
  className?: string;
  interactive?: boolean;
  onSelectReport?: (id: string) => void;
}

// Approximate city center (Mumbai) - will be replaced with user's actual location
const DEFAULT_CENTER = { lat: 19.076, lng: 72.8777 };

const containerStyle = {
  width: "100%",
  height: "100%",
  borderRadius: "1rem",
};

// Custom map styles for a modern look
const mapStyles = [
  { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
  { featureType: "administrative.land_parcel", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#e5f5e5" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#dadada" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
  { featureType: "road.local", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
  { featureType: "transit.line", elementType: "geometry", stylers: [{ color: "#e5e5e5" }] },
  { featureType: "transit.station", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9e7f5" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
];

const darkMapStyles = [
  { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
  { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#4b6878" }] },
  { featureType: "landscape.man_made", elementType: "geometry.stroke", stylers: [{ color: "#334e87" }] },
  { featureType: "landscape.natural", elementType: "geometry", stylers: [{ color: "#023e58" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#283d6b" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#6f9ba5" }] },
  { featureType: "poi", elementType: "labels.text.stroke", stylers: [{ color: "#1d2c4d" }] },
  { featureType: "poi.park", elementType: "geometry.fill", stylers: [{ color: "#023e58" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#3C7680" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a7d" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#255763" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#98a5be" }] },
  { featureType: "road", elementType: "labels.text.stroke", stylers: [{ color: "#1d2c4d" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#2c6675" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#255763" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#b0d5ce" }] },
  { featureType: "road.highway", elementType: "labels.text.stroke", stylers: [{ color: "#023e58" }] },
  { featureType: "transit", elementType: "labels.text.fill", stylers: [{ color: "#98a5be" }] },
  { featureType: "transit", elementType: "labels.text.stroke", stylers: [{ color: "#1d2c4d" }] },
  { featureType: "transit.line", elementType: "geometry.fill", stylers: [{ color: "#283d6b" }] },
  { featureType: "transit.station", elementType: "geometry", stylers: [{ color: "#3a4762" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4e6d70" }] },
];

// SVG-to-lat/lng projection must match src/geo.ts
const CITY_CENTER_LAT = 19.076;
const CITY_CENTER_LNG = 72.8777;
const LAT_SPAN = 0.06;
const LNG_SPAN = 0.06;

function viewBoxToLatLng(x: number, y: number) {
  const minLng = CITY_CENTER_LNG - LNG_SPAN / 2;
  const maxLng = CITY_CENTER_LNG + LNG_SPAN / 2;
  const minLat = CITY_CENTER_LAT - LAT_SPAN / 2;
  const maxLat = CITY_CENTER_LAT + LAT_SPAN / 2;
  const lng = minLng + (x / 100) * (maxLng - minLng);
  const lat = minLat + ((100 - y) / 100) * (maxLat - minLat);
  return { lat, lng };
}

const SEVERITY_COLORS = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#22c55e",
};

const ROUTE_COLORS = {
  fastest: "#f59e0b",
  safest: "#10b981",
  balanced: "#3b82f6",
};

// Severity icon as a divIcon-like SVG
function getSeverityIcon(severity: HazardReport["severity"], _category: string) {
  const color = SEVERITY_COLORS[severity];
  return {
    path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z",
    fillColor: color,
    fillOpacity: 1,
    strokeColor: "#ffffff",
    strokeWeight: 2,
    scale: severity === "high" ? 1.6 : 1.3,
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  pothole: "Pothole",
  accident: "Accident",
  flood: "Flood",
  "poor-lighting": "Poor Lighting",
  "road-block": "Road Block",
  "stray-dogs": "Stray Dogs",
  "open-drain": "Open Drain",
  construction: "Construction",
  "broken-signal": "Broken Signal",
  garbage: "Garbage",
  "fallen-tree": "Fallen Tree",
  "unsafe-area": "Unsafe Area",
};

// Get API key from environment or use a free OpenStreetMap fallback
const GOOGLE_MAPS_API_KEY = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || "";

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

export default function GoogleMapView({
  routes = [],
  selectedRouteId,
  showReports = true,
  showHeatmap = true,
  centerOn,
  className = "",
  interactive = true,
  onSelectReport,
}: GoogleMapViewProps) {
  const reports = useStore((s) => s.reports);
  const [selectedReport, setSelectedReport] = useState<HazardReport | null>(null);
  const [mapType, setMapType] = useState<"roadmap" | "satellite" | "hybrid" | "terrain">("roadmap");
  const [zoom, setZoom] = useState(13);

  // Check if dark mode
  const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");

  // Center calculation
  const center = useMemo(() => {
    if (centerOn) return { lat: centerOn.lat, lng: centerOn.lng };
    if (routes.length > 0 && routes[0].polyline.length > 0) {
      const mid = routes[0].polyline[Math.floor(routes[0].polyline.length / 2)];
      return viewBoxToLatLng(mid.x, mid.y);
    }
    return DEFAULT_CENTER;
  }, [centerOn, routes]);

  // Convert routes to Google Maps polylines
  const googleRoutes = useMemo(() => {
    return routes.map((r) => ({
      id: r.id,
      type: r.type,
      path: r.polyline.map((p) => viewBoxToLatLng(p.x, p.y)),
      color: ROUTE_COLORS[r.type],
    }));
  }, [routes]);

  // Convert reports to Google Maps markers
  const reportMarkers = useMemo(() => {
    return reports.map((r) => ({
      ...r,
      position: { lat: r.lat, lng: r.lng },
    }));
  }, [reports]);

  // Load Google Maps API
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: ["places"],
  });

  // Map options
  const mapOptions = useMemo<google.maps.MapOptions>(() => ({
    disableDefaultUI: !interactive,
    zoomControl: interactive,
    mapTypeControl: false,
    streetViewControl: interactive,
    fullscreenControl: false,
    gestureHandling: interactive ? "auto" : "none",
    mapTypeId: mapType,
    styles: isDark ? darkMapStyles : mapStyles,
    backgroundColor: isDark ? "#1a1a1a" : "#f5f5f5",
  }), [interactive, mapType, isDark]);

  const onMapClick = useCallback(() => {
    setSelectedReport(null);
  }, []);

  // If no API key is configured, show a setup message
  if (!GOOGLE_MAPS_API_KEY) {
    return <MapSetupPrompt className={className} />;
  }

  if (loadError) {
    return <MapErrorFallback className={className} error={loadError.message} />;
  }

  if (!isLoaded) {
    return (
      <div className={`relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 ${className}`}>
        <div className="flex h-full w-full items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
            <p className="mt-3 text-sm text-slate-500">Loading Google Maps...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 ${className}`}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={zoom}
        onZoomChanged={() => { /* handled via zoom state */ }}
        options={mapOptions}
        onClick={() => onMapClick()}
      >
        {/* Heatmap circles around each report */}
        {showHeatmap && reportMarkers.map((r) => (
          <Circle
            key={`heat-${r.id}`}
            center={r.position}
            radius={r.severity === "high" ? 150 : r.severity === "medium" ? 100 : 70}
            options={{
              fillColor: SEVERITY_COLORS[r.severity],
              fillOpacity: 0.15,
              strokeWeight: 0,
              clickable: false,
            }}
          />
        ))}

        {/* Route polylines */}
        {googleRoutes.map((r) => {
          const isSelected = selectedRouteId ? r.id === selectedRouteId : r.type === "balanced";
          return (
            <Polyline
              key={r.id}
              path={r.path}
              options={{
                strokeColor: r.color,
                strokeOpacity: isSelected ? 1 : 0.4,
                strokeWeight: isSelected ? 6 : 4,
                geodesic: true,
                icons: r.type === "safest" ? undefined : undefined,
              }}
            />
          );
        })}

        {/* Hazard report markers */}
        {showReports && reportMarkers.map((r) => (
          <Marker
            key={r.id}
            position={r.position}
            icon={getSeverityIcon(r.severity, r.category)}
            title={`${CATEGORY_LABELS[r.category] || r.category}: ${r.title}`}
            onClick={() => {
              setSelectedReport(r);
              onSelectReport?.(r.id);
            }}
          />
        ))}

        {/* User location */}
        {centerOn && (
          <Marker
            position={{ lat: centerOn.lat, lng: centerOn.lng }}
            icon={{
              path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z",
              fillColor: "#3b5dff",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 3,
              scale: 1.5,
            }}
          />
        )}

        {/* Selected report info window */}
        {selectedReport && (
          <InfoWindow
            position={{ lat: selectedReport.lat, lng: selectedReport.lng }}
            onCloseClick={() => setSelectedReport(null)}
          >
            <div className="max-w-xs p-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white" style={{ backgroundColor: SEVERITY_COLORS[selectedReport.severity] }}>
                  <CategoryIcon category={selectedReport.category} size={14} />
                </span>
                <div>
                  <div className="text-sm font-bold text-slate-900">{selectedReport.title}</div>
                  <div className="text-xs text-slate-500">{CATEGORY_LABELS[selectedReport.category] || selectedReport.category}</div>
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-600">{selectedReport.description}</p>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                <span>{selectedReport.street}</span>
                <span>{timeAgo(selectedReport.createdAt)}</span>
              </div>
              {selectedReport.verified && (
                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  AI Verified &middot; {selectedReport.confidence}%
                </div>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Map controls overlay */}
      {interactive && (
        <>
          <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
            <button
              onClick={() => setZoom((z) => Math.min(z + 1, 20))}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 shadow ring-1 ring-slate-200 hover:bg-white dark:bg-slate-800/95 dark:ring-slate-700"
              title="Zoom in"
            >
              <Plus className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 1, 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 shadow ring-1 ring-slate-200 hover:bg-white dark:bg-slate-800/95 dark:ring-slate-700"
              title="Zoom out"
            >
              <Minus className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            </button>
            <button
              onClick={() => {
                const elem = document.querySelector("button[title='Toggle Street View']") as HTMLButtonElement;
                elem?.click();
              }}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 shadow ring-1 ring-slate-200 hover:bg-white dark:bg-slate-800/95 dark:ring-slate-700"
              title="Compass"
            >
              <Compass className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            </button>
          </div>

          {/* Map type switcher */}
          <div className="absolute left-3 top-3 z-10 flex flex-col gap-1 rounded-xl bg-white/95 p-1 shadow ring-1 ring-slate-200 backdrop-blur dark:bg-slate-800/95 dark:ring-slate-700">
            {(["roadmap", "satellite", "hybrid", "terrain"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setMapType(t)}
                className={`rounded-lg px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
                  mapType === t ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
                title={`Switch to ${t}`}
              >
                {t === "roadmap" ? "Map" : t}
              </button>
            ))}
          </div>

          {/* Legend */}
          <div className="absolute left-3 bottom-3 rounded-xl bg-white/95 p-3 shadow ring-1 ring-slate-200 backdrop-blur dark:bg-slate-800/95 dark:ring-slate-700">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Layers className="h-3 w-3" /> Map Legend
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Safe</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Moderate</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" />High Risk</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-500" />Flood</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{ background: "#3b82f6" }} />Route</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-600" />You</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function MapSetupPrompt({ className = "" }: { className?: string }) {
  return (
    <div className={`relative h-full w-full overflow-hidden rounded-2xl border-2 border-dashed border-brand-300 bg-gradient-to-br from-brand-50 to-indigo-50 dark:border-brand-700 dark:from-brand-900/20 dark:to-indigo-900/20 ${className}`}>
      <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg">
          <MapPin className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Google Maps ready</h3>
        <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-300">
          Add your Google Maps API key to display real-world maps with roads, satellite imagery and live traffic.
        </p>
        <div className="mt-4 w-full max-w-md rounded-xl bg-white p-4 text-left shadow ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">Quick setup</div>
          <ol className="mt-2 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
            <li><span className="font-mono text-brand-600">1.</span> Get a key at <span className="font-mono text-brand-600">console.cloud.google.com</span></li>
            <li><span className="font-mono text-brand-600">2.</span> Create <span className="font-mono">.env</span> with <span className="font-mono">VITE_GOOGLE_MAPS_API_KEY=your_key</span></li>
            <li><span className="font-mono text-brand-600">3.</span> Restart the dev server</li>
          </ol>
          <div className="mt-3 rounded-lg bg-slate-50 p-2 font-mono text-[10px] text-slate-700 dark:bg-slate-900 dark:text-slate-300">
            VITE_GOOGLE_MAPS_API_KEY=AIza...
          </div>
        </div>
        <p className="mt-3 text-[10px] text-slate-400">
          Free tier: 28,500 map loads per month. The SafeRoute schematic map below is used as a fallback.
        </p>
      </div>
    </div>
  );
}

function MapErrorFallback({ className = "", error }: { className?: string; error?: string }) {
  return (
    <div className={`relative h-full w-full overflow-hidden rounded-2xl border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-900/20 ${className}`}>
      <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-6 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-900/50">
          <X className="h-6 w-6" />
        </div>
        <h3 className="text-base font-bold text-rose-700 dark:text-rose-300">Map failed to load</h3>
        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error || "Check your API key or network."}</p>
      </div>
    </div>
  );
}