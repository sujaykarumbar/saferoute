export type Theme = "light" | "dark";

export type ReportCategory =
  | "pothole"
  | "accident"
  | "flood"
  | "poor-lighting"
  | "road-block"
  | "stray-dogs"
  | "open-drain"
  | "construction"
  | "broken-signal"
  | "garbage"
  | "fallen-tree"
  | "unsafe-area";

export type Severity = "low" | "medium" | "high";

export interface HazardReport {
  id: string;
  category: ReportCategory;
  title: string;
  description: string;
  lat: number;
  lng: number;
  street: string;
  city: string;
  severity: Severity;
  confidence: number;
  verified: boolean;
  likes: number;
  comments: number;
  confirms: number;
  resolved: boolean;
  createdAt: string;
  reporter: string;
  reporterAvatar?: string;
  isAnonymous?: boolean;
};

export interface RouteOption {
  id: string;
  type: "fastest" | "safest" | "balanced";
  durationMin: number;
  distanceKm: number;
  safetyScore: number;
  riskSegments: number;
  highlights: string[];
  polyline: { x: number; y: number }[];
};

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
};

export interface Notification {
  id: string;
  type: "road-closed" | "rain" | "flood" | "accident" | "route-update" | "resolved" | "badge";
  title: string;
  body: string;
  time: string;
  unread: boolean;
};

export interface Badge {
  id: string;
  name: string;
  description: string;
  earned: boolean;
};

export interface CategoryMeta {
  label: string;
  color: string;
  bg: string;
  ring: string;
}

export const CATEGORY_META: Record<ReportCategory, CategoryMeta> = {
  pothole: { label: "Pothole", color: "text-amber-700", bg: "bg-amber-500", ring: "ring-amber-300" },
  accident: { label: "Accident", color: "text-rose-700", bg: "bg-rose-500", ring: "ring-rose-300" },
  flood: { label: "Flood", color: "text-sky-700", bg: "bg-sky-500", ring: "ring-sky-300" },
  "poor-lighting": { label: "Poor Lighting", color: "text-indigo-700", bg: "bg-indigo-500", ring: "ring-indigo-300" },
  "road-block": { label: "Road Block", color: "text-orange-700", bg: "bg-orange-500", ring: "ring-orange-300" },
  "stray-dogs": { label: "Stray Dogs", color: "text-yellow-700", bg: "bg-yellow-500", ring: "ring-yellow-300" },
  "open-drain": { label: "Open Drain", color: "text-cyan-700", bg: "bg-cyan-500", ring: "ring-cyan-300" },
  construction: { label: "Construction", color: "text-purple-700", bg: "bg-purple-500", ring: "ring-purple-300" },
  "broken-signal": { label: "Broken Signal", color: "text-red-700", bg: "bg-red-500", ring: "ring-red-300" },
  garbage: { label: "Garbage", color: "text-lime-700", bg: "bg-lime-500", ring: "ring-lime-300" },
  "fallen-tree": { label: "Fallen Tree", color: "text-emerald-700", bg: "bg-emerald-500", ring: "ring-emerald-300" },
  "unsafe-area": { label: "Unsafe Area", color: "text-pink-700", bg: "bg-pink-500", ring: "ring-pink-300" },
};

export const SEVERITY_META: Record<Severity, { label: string; color: string; bg: string }> = {
  low: { label: "Low", color: "text-emerald-700", bg: "bg-emerald-100 dark:bg-emerald-900/40" },
  medium: { label: "Moderate", color: "text-amber-700", bg: "bg-amber-100 dark:bg-amber-900/40" },
  high: { label: "High", color: "text-rose-700", bg: "bg-rose-100 dark:bg-rose-900/40" },
};