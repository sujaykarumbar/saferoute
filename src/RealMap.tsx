import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useStore } from "./store";
import type { HazardReport } from "./types";
import { CategoryIcon } from "./icons";
import { MapPin, ShieldAlert, Layers, Plus, Minus, Compass, Locate, CheckCircle2 } from "lucide-react";

interface RealMapProps {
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
  onMapReady?: (map: L.Map) => void;
}

// City center used by the geocoder; we still feed real coordinates to Leaflet
// so the map shows actual streets, neighborhoods and landmarks from OpenStreetMap.
const DEFAULT_CENTER: [number, number] = [19.076, 72.8777];
const DEFAULT_ZOOM = 13;

const SEVERITY_COLORS: Record<HazardReport["severity"], string> = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#22c55e",
};

const ROUTE_COLORS: Record<string, string> = {
  fastest: "#f59e0b",
  safest: "#10b981",
  balanced: "#3b82f6",
};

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

// Convert viewBox 0-100 coords (used by the rest of the app) to real lat/lng
// using the same geo projection as src/geo.ts.
function viewBoxToLatLng(x: number, y: number): [number, number] {
  const CITY_CENTER_LAT = 19.076;
  const CITY_CENTER_LNG = 72.8777;
  const LAT_SPAN = 0.06;
  const LNG_SPAN = 0.06;
  const minLng = CITY_CENTER_LNG - LNG_SPAN / 2;
  const maxLng = CITY_CENTER_LNG + LNG_SPAN / 2;
  const minLat = CITY_CENTER_LAT - LAT_SPAN / 2;
  const maxLat = CITY_CENTER_LAT + LAT_SPAN / 2;
  const lng = minLng + (x / 100) * (maxLng - minLng);
  const lat = minLat + ((100 - y) / 100) * (maxLat - minLat);
  return [lat, lng];
}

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

// Build a Leaflet divIcon for a hazard report
function makeHazardIcon(report: HazardReport, isSelected: boolean) {
  const color = SEVERITY_COLORS[report.severity];
  const size = isSelected ? 40 : 32;
  const html = `
    <div style="position:relative;width:${size}px;height:${size}px;">
      <div style="
        width:100%;height:100%;
        background:${color};
        border:2px solid white;
        border-radius:50%;
        box-shadow:0 2px 6px rgba(0,0,0,0.3);
        display:flex;align-items:center;justify-content:center;
        color:white;font-weight:bold;
        ${isSelected ? "transform:scale(1.2);" : ""}
      ">
        ${report.severity === "high" ? `<span style="position:absolute;top:-4px;right:-4px;background:#ef4444;color:white;border-radius:50%;width:14px;height:14px;font-size:10px;display:flex;align-items:center;justify-content:center;border:1px solid white;">!</span>` : ""}
      </div>
    </div>
  `;
  return L.divIcon({
    html,
    className: "saferoute-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// User location dot
function makeUserIcon() {
  const html = `
    <div style="position:relative;width:24px;height:24px;">
      <div style="position:absolute;inset:-6px;background:rgba(59,93,255,0.35);border-radius:50%;animation:ping 1.5s ease-out infinite;"></div>
      <div style="position:absolute;inset:0;background:#3b5dff;border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>
    </div>
  `;
  return L.divIcon({
    html,
    className: "saferoute-user-marker",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export default function RealMap({
  routes = [],
  selectedRouteId,
  showReports = true,
  showHeatmap = true,
  centerOn,
  className = "",
  interactive = true,
  onSelectReport,
  onMapReady,
}: RealMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<{
    reportLayer: L.LayerGroup;
    routeLayer: L.LayerGroup;
    heatLayer: L.LayerGroup;
    userLayer: L.LayerGroup;
  } | null>(null);
  const reportMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const [selectedReport, setSelectedReport] = useState<HazardReport | null>(null);
  const [mapStyle, setMapStyle] = useState<"street" | "satellite" | "dark">("street");

  const reports = useStore((s) => s.reports);

  // Initialise the map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      attributionControl: true,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
    });

    const street = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    });

    const satellite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri",
    });

    const dark = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
    });

    street.addTo(map);
    mapRef.current = map;

    const reportLayer = L.layerGroup().addTo(map);
    const routeLayer = L.layerGroup().addTo(map);
    const heatLayer = L.layerGroup().addTo(map);
    const userLayer = L.layerGroup().addTo(map);
    layersRef.current = { reportLayer, routeLayer, heatLayer, userLayer };

    (map as any)._streetLayer = street;
    (map as any)._satelliteLayer = satellite;
    (map as any)._darkLayer = dark;

    // Re-fit when map becomes visible (in case of layout shifts)
    setTimeout(() => map.invalidateSize(), 100);

    onMapReady?.(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [interactive, onMapReady]);

  // Switch tile style
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const m = map as any;
    [m._streetLayer, m._satelliteLayer, m._darkLayer].forEach((layer: L.TileLayer | undefined) => {
      if (layer && map.hasLayer(layer)) map.removeLayer(layer);
    });
    if (mapStyle === "street") m._streetLayer.addTo(map);
    else if (mapStyle === "satellite") m._satelliteLayer.addTo(map);
    else m._darkLayer.addTo(map);
  }, [mapStyle]);

  // Render reports
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers) return;
    layers.reportLayer.clearLayers();
    layers.heatLayer.clearLayers();
    reportMarkersRef.current.clear();
    if (!showReports) return;

    for (const r of reports) {
      const color = SEVERITY_COLORS[r.severity];
      const isSelected = selectedReport?.id === r.id;
      const marker = L.marker([r.lat, r.lng], {
        icon: makeHazardIcon(r, isSelected),
      });
      marker.on("click", () => {
        setSelectedReport(r);
        onSelectReport?.(r.id);
      });
      marker.bindTooltip(
        `<div style="font-weight:600;font-size:12px;">${CATEGORY_LABELS[r.category] || r.category}</div><div style="font-size:11px;color:#475569;">${r.title}</div>`,
        { direction: "top", offset: [0, -10] }
      );
      marker.addTo(layers.reportLayer);
      reportMarkersRef.current.set(r.id, marker);

      if (showHeatmap) {
        const radius = r.severity === "high" ? 110 : r.severity === "medium" ? 80 : 55;
        L.circle([r.lat, r.lng], {
          radius,
          color,
          weight: 0,
          fillColor: color,
          fillOpacity: 0.18,
          interactive: false,
        }).addTo(layers.heatLayer);
      }
    }
  }, [reports, showReports, showHeatmap, onSelectReport, selectedReport]);

  // Render routes
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers) return;
    layers.routeLayer.clearLayers();

    if (routes.length === 0) return;

    for (const r of routes) {
      const isSelected = selectedRouteId ? r.id === selectedRouteId : r.type === "balanced";
      const latlngs = r.polyline.map((p) => viewBoxToLatLng(p.x, p.y));
      const color = ROUTE_COLORS[r.type];
      const polyline = L.polyline(latlngs, {
        color,
        weight: isSelected ? 6 : 4,
        opacity: isSelected ? 1 : 0.4,
        dashArray: r.type === "fastest" ? "10 6" : r.type === "balanced" ? "6 4" : undefined,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(layers.routeLayer);
      polyline.bindTooltip(`${r.type.toUpperCase()} &middot; ${r.safetyScore}% safe`, {
        sticky: true,
        direction: "top",
      });
    }

    // Fit map to all routes if available
    const map = mapRef.current;
    if (map && routes.length > 0) {
      const all = routes.flatMap((r) => r.polyline.map((p) => viewBoxToLatLng(p.x, p.y)));
      if (all.length > 1) {
        const bounds = L.latLngBounds(all);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15, animate: true });
      }
    }
  }, [routes, selectedRouteId]);

  // User location
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers) return;
    layers.userLayer.clearLayers();
    if (!centerOn) return;
    L.marker([centerOn.lat, centerOn.lng], { icon: makeUserIcon(), interactive: false }).addTo(layers.userLayer);
  }, [centerOn]);

  const handleZoomIn = () => mapRef.current?.setZoom((mapRef.current.getZoom() ?? DEFAULT_ZOOM) + 1);
  const handleZoomOut = () => mapRef.current?.setZoom((mapRef.current.getZoom() ?? DEFAULT_ZOOM) - 1);
  const handleLocate = () => {
    if (!mapRef.current) return;
    const c = centerOn ? [centerOn.lat, centerOn.lng] as [number, number] : DEFAULT_CENTER;
    mapRef.current.flyTo(c, 15, { duration: 0.8 });
  };
  const handleFitRoutes = () => {
    if (!mapRef.current) return;
    const all = routes.flatMap((r) => r.polyline.map((p) => viewBoxToLatLng(p.x, p.y)));
    if (all.length > 1) {
      mapRef.current.fitBounds(L.latLngBounds(all), { padding: [60, 60], maxZoom: 15 });
    } else {
      handleLocate();
    }
  };

  return (
    <div className={`relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 ${className}`} style={{ minHeight: 300 }}>
      <div ref={containerRef} className="absolute inset-0 z-0" />

      {/* Map controls */}
      {interactive && (
        <>
          <div className="absolute right-3 top-3 z-[400] flex flex-col gap-2">
            <button onClick={handleZoomIn} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 shadow ring-1 ring-slate-200 hover:bg-white dark:bg-slate-800/95 dark:ring-slate-700" title="Zoom in">
              <Plus className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            </button>
            <button onClick={handleZoomOut} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 shadow ring-1 ring-slate-200 hover:bg-white dark:bg-slate-800/95 dark:ring-slate-700" title="Zoom out">
              <Minus className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            </button>
            <button onClick={handleLocate} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 shadow ring-1 ring-slate-200 hover:bg-white dark:bg-slate-800/95 dark:ring-slate-700" title="Center on you">
              <Locate className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            </button>
            <button onClick={handleFitRoutes} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 shadow ring-1 ring-slate-200 hover:bg-white dark:bg-slate-800/95 dark:ring-slate-700" title="Fit routes">
              <Compass className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            </button>
          </div>

          {/* Map style switcher */}
          <div className="absolute left-3 top-3 z-[400] flex flex-col gap-1 rounded-xl bg-white/95 p-1 shadow ring-1 ring-slate-200 backdrop-blur dark:bg-slate-800/95 dark:ring-slate-700">
            {([
              { id: "street" as const, label: "Street", icon: Layers },
              { id: "satellite" as const, label: "Satellite", icon: MapPin },
              { id: "dark" as const, label: "Dark", icon: ShieldAlert },
            ]).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setMapStyle(opt.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
                  mapStyle === opt.id ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
                title={opt.label}
              >
                <opt.icon className="h-3 w-3" />
                <span className="hidden sm:inline">{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Legend */}
          <div className="absolute bottom-10 left-3 z-[400] rounded-xl bg-white/95 p-3 shadow ring-1 ring-slate-200 backdrop-blur dark:bg-slate-800/95 dark:ring-slate-700">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <ShieldAlert className="h-3 w-3" /> Legend
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Safe</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Moderate</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" />High Risk</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-500" />Flood</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-600" />You</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Safest</span>
            </div>
          </div>

          {/* Attribution overlay */}
          <div className="absolute right-1 bottom-1 z-[400] rounded bg-white/90 px-1.5 py-0.5 text-[9px] text-slate-500 shadow-sm backdrop-blur dark:bg-slate-800/90 dark:text-slate-400">
            SafeRoute Map &middot; OSM
          </div>
        </>
      )}

      {/* Selected report info card */}
      {selectedReport && (
        <div className="absolute bottom-16 left-1/2 z-[500] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 sm:bottom-20">
          <div className="rounded-2xl bg-white p-3 shadow-2xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow"
                style={{ backgroundColor: SEVERITY_COLORS[selectedReport.severity] }}
              >
                <CategoryIcon category={selectedReport.category} size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div className="truncate text-sm font-bold text-slate-900 dark:text-white">{selectedReport.title}</div>
                  {selectedReport.verified && (
                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                      <CheckCircle2 className="inline h-2.5 w-2.5" /> {selectedReport.confidence}%
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{CATEGORY_LABELS[selectedReport.category] || selectedReport.category} &middot; {selectedReport.street}</div>
                <div className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">{selectedReport.description}</div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                  <span>{timeAgo(selectedReport.createdAt)}</span>
                  <button onClick={() => setSelectedReport(null)} className="rounded-md px-2 py-0.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700">Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}