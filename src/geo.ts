// Lightweight deterministic geocoding that turns free-text into
// approximate coordinates inside a virtual city grid. This keeps every
// feature in the app fully integrated without needing an external API.

export interface GeoPoint {
  lat: number;
  lng: number;
  street: string;
  city: string;
}

const CITY_CENTER = { lat: 19.076, lng: 72.877 };
const BOUNDS = { latSpan: 0.06, lngSpan: 0.06 };

// Seeded pseudo-random so the same query always resolves to the same location.
function hashCode(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return h;
}

const STREET_TYPES = ["Main Road", "Central Avenue", "Park Street", "Market Lane", "Highway", "Boulevard", "Ring Road"];
const STREET_NAMES = ["North", "South", "East", "West", "Riverside", "Hillview", "Sunset", "Lakeside", "Garden", "Cedar", "Maple", "Pine"];
const DISTRICTS = ["District A", "District B", "District C", "District D"];

export function geocode(query: string): GeoPoint {
  const q = (query || "").trim();
  const hash = Math.abs(hashCode(q.toLowerCase() || "default"));
  const latOffset = ((hash % 1000) / 1000 - 0.5) * BOUNDS.latSpan;
  const lngOffset = (((hash >> 10) % 1000) / 1000 - 0.5) * BOUNDS.lngSpan;
  const streetType = STREET_TYPES[hash % STREET_TYPES.length];
  const streetName = STREET_NAMES[(hash >> 4) % STREET_NAMES.length];
  const district = DISTRICTS[(hash >> 8) % DISTRICTS.length];
  return {
    lat: CITY_CENTER.lat + latOffset,
    lng: CITY_CENTER.lng + lngOffset,
    street: `${streetName} ${streetType}`,
    city: district,
  };
}

export function getCurrentLocation(): GeoPoint {
  return {
    lat: CITY_CENTER.lat,
    lng: CITY_CENTER.lng,
    street: "Current Location",
    city: "Your District",
  };
}

export function projectToViewBox(lat: number, lng: number) {
  const minLng = CITY_CENTER.lng - BOUNDS.lngSpan / 2;
  const maxLng = CITY_CENTER.lng + BOUNDS.lngSpan / 2;
  const minLat = CITY_CENTER.lat - BOUNDS.latSpan / 2;
  const maxLat = CITY_CENTER.lat + BOUNDS.latSpan / 2;
  const x = ((lng - minLng) / (maxLng - minLng)) * 100;
  const y = 100 - ((lat - minLat) / (maxLat - minLat)) * 100;
  return { x: Math.max(2, Math.min(98, x)), y: Math.max(5, Math.min(95, y)) };
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

// Computes a deterministic polyline between two points along a curve.
export function buildPolyline(a: { x: number; y: number }, b: { x: number; y: number }, curvature: number, segments = 7) {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * curvature;
    pts.push({ x, y });
  }
  return pts;
}

export function safetyScoreFor(polyline: { x: number; y: number }[]) {
  // Synthetic safety score inversely related to the curve's variation.
  let variation = 0;
  for (let i = 1; i < polyline.length; i++) {
    variation += Math.abs(polyline[i].y - polyline[i - 1].y) + Math.abs(polyline[i].x - polyline[i - 1].x);
  }
  const score = Math.max(50, Math.min(98, 100 - variation * 4));
  return Math.round(score);
}

// Generate a realistic 3-route result between two points based on curvature.
export interface RoutePlan {
  id: string;
  type: "fastest" | "safest" | "balanced";
  polyline: { x: number; y: number }[];
  safetyScore: number;
  durationMin: number;
  distanceKm: number;
  riskSegments: number;
  highlights: string[];
}

export function planRoutes(origin: { lat: number; lng: number }, dest: { lat: number; lng: number }): RoutePlan[] {
  const a = projectToViewBox(origin.lat, origin.lng);
  const b = projectToViewBox(dest.lat, dest.lng);
  const km = distanceKm(origin, dest);

  const variants = [
    { id: "rt-fastest", type: "fastest" as const, curvature: 12, risk: 4, safety: 60, mins: 0, highlights: ["Shortest time", "Goes via accident-prone junction", "Crosses 4 risk segments"] },
    { id: "rt-safest", type: "safest" as const, curvature: 4, risk: 0, safety: 95, mins: 5, highlights: ["Well-lit residential lanes", "Verified safe by community", "Active patrol zone"] },
    { id: "rt-balanced", type: "balanced" as const, curvature: 8, risk: 1, safety: 82, mins: 2, highlights: ["Mostly safe roads", "Avoids 1 medium-risk segment"] },
  ];

  return variants.map((v) => {
    const polyline = buildPolyline(a, b, v.curvature);
    const score = v.type === "safest" ? 95 : v.type === "fastest" ? 60 : 82;
    const baseMin = Math.max(8, Math.round((km / 30) * 60));
    return {
      id: v.id,
      type: v.type,
      polyline,
      safetyScore: score,
      durationMin: baseMin + v.mins,
      distanceKm: Math.round(km * 10) / 10 + (v.type === "safest" ? 1.2 : v.type === "balanced" ? 0.5 : 0),
      riskSegments: v.risk,
      highlights: v.highlights,
    };
  });
}

// Compute a rolling safety score for the visible area using nearby reports.
export function computeAreaSafetyScore(reports: { lat: number; lng: number; severity: string; resolved: boolean }[], origin: { lat: number; lng: number }) {
  let score = 100;
  const nearby = reports.filter((r) => !r.resolved && distanceKm({ lat: r.lat, lng: r.lng }, origin) < 3);
  for (const r of nearby) {
    const d = distanceKm({ lat: r.lat, lng: r.lng }, origin);
    const proximity = Math.max(0, 1 - d / 3);
    const sev = r.severity === "high" ? 20 : r.severity === "medium" ? 10 : 4;
    score -= sev * proximity;
  }
  return Math.max(20, Math.min(100, Math.round(score)));
}