import { useEffect, useSyncExternalStore } from "react";
import type {
  Badge,
  EmergencyContact,
  HazardReport,
  Notification,
  ReportCategory,
  Severity,
} from "./types";

export interface AppState {
  user: {
    name: string;
    email: string;
    phone: string;
    language: string;
    homeAddress: string;
    points: number;
    streak: number;
    joinDate: string;
  } | null;
  reports: HazardReport[];
  notifications: Notification[];
  contacts: EmergencyContact[];
  favorites: { id: string; label: string; address: string; type: string; lat?: number; lng?: number }[];
  liked: Record<string, boolean>;
  confirmed: Record<string, boolean>;
  badges: Badge[];
  volunteerJoined: string[];
  reportsSubmitted: number;
  reportsVerified: number;
  weeklyCounts: number[];
  totalResolved: number;
  commentInputs: Record<string, string>;
  comments: Record<string, { id: string; author: string; text: string; time: string }[]>;
  notifPrefs: { push: boolean; email: boolean; sms: boolean };
  defaultAnonymous: boolean;
  onboarded: boolean;
}

const STORAGE_KEY = "saferoute-state-v2";

const BADGES: Badge[] = [
  { id: "b1", name: "First Report", description: "Submit your first hazard report", earned: false },
  { id: "b2", name: "Verified Reporter", description: "Get 5 reports verified by AI", earned: false },
  { id: "b3", name: "Community Helper", description: "Confirm 10 reports from others", earned: false },
  { id: "b4", name: "Safety Champion", description: "Report hazards 7 days in a row", earned: false },
  { id: "b5", name: "Community Hero", description: "Earn 500 safety points", earned: false },
  { id: "b6", name: "City Guardian", description: "Reach Explorer level (100 pts)", earned: false },
];

function defaultState(): AppState {
  return {
    user: null,
    reports: [],
    notifications: [],
    contacts: [],
    favorites: [],
    liked: {},
    confirmed: {},
    badges: BADGES.map((b) => ({ ...b })),
    volunteerJoined: [],
    reportsSubmitted: 0,
    reportsVerified: 0,
    weeklyCounts: [0, 0, 0, 0, 0, 0, 0],
    totalResolved: 0,
    commentInputs: {},
    comments: {},
    notifPrefs: { push: true, email: false, sms: true },
    defaultAnonymous: false,
    onboarded: false,
  };
}

let state: AppState = defaultState();
const listeners = new Set<() => void>();
let initialized = false;

function notify() {
  cachedSnapshot = state; // invalidate cache
  listeners.forEach((l) => l());
}

function persist() {
  try {
    if (typeof localStorage !== "undefined") {
      // Strip transient fields before persisting
      const toPersist: AppState = {
        ...state,
        commentInputs: {},
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    }
  } catch {
    // ignore quota errors
  }
}

function loadFromStorage() {
  try {
    if (typeof localStorage === "undefined") return;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as AppState;
    state = {
      ...defaultState(),
      ...parsed,
      badges: BADGES.map((b) => ({ ...b })),
      commentInputs: {},
    };
  } catch {
    state = defaultState();
  }
}

export function initStore() {
  if (initialized) return;
  initialized = true;
  if (typeof window !== "undefined") {
    // Only load from storage if we don't already have meaningful state.
    // This prevents overwriting a freshly signed-up user when components
    // mount and call useStoreInit under React StrictMode.
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) loadFromStorage();
      } catch {
        // ignore
      }
    }
    notify();
  }
}

export function getState(): AppState {
  return state;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Cache the latest snapshot to keep useSyncExternalStore stable.
let cachedSnapshot: AppState = state;
function getSnapshot(): AppState {
  if (cachedSnapshot !== state) {
    cachedSnapshot = state;
  }
  return cachedSnapshot;
}

// getServerSnapshot is for SSR; we always have the same shape on the client.
function getServerSnapshot(): AppState {
  return cachedSnapshot;
}

export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(getSnapshot()), () => selector(getServerSnapshot()));
}

// Helper for actions that need to read state outside React.
export function readState(): AppState {
  return getSnapshot();
}

// ---- Actions ----

export const actions = {
  signUp(profile: { name: string; email?: string; phone?: string; language?: string; homeAddress?: string; method: "email" | "phone" | "google" }) {
    const today = new Date().toISOString();
    state = {
      ...state,
      user: {
        name: profile.name,
        email: profile.email ?? "",
        phone: profile.phone ?? "",
        language: profile.language ?? "English",
        homeAddress: profile.homeAddress ?? "",
        points: 0,
        streak: 0,
        joinDate: today,
      },
      onboarded: true,
      notifications: [
        {
          id: "n" + Date.now(),
          type: "badge",
          title: "Welcome to SafeRoute",
          body: "Your account is ready. Try submitting a report or planning a route.",
          time: "Just now",
          unread: true,
        },
      ],
    };
    persist();
    notify();
  },

  signInQuick(name: string) {
    actions.signUp({ name, method: "email" });
  },

  signIn(profile: { email: string; name?: string; method?: "email" | "phone" | "google" }) {
    // Re-establish a session. In this demo we treat sign-in as restoring the
    // existing user record; if the user is not present we create a fresh
    // session so the experience always succeeds.
    if (state.user && state.user.email === profile.email) {
      // Already signed in with same email — bump last seen
      actions._addNotification({
        type: "badge",
        title: "Welcome back",
        body: "You are now signed in.",
      });
      persist();
      notify();
      return;
    }
    actions.signUp({
      name: profile.name || profile.email.split("@")[0] || "Citizen",
      email: profile.email,
      method: profile.method ?? "email",
    });
  },

  signOut() {
    state = defaultState();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    notify();
  },

  updateProfile(updates: Partial<NonNullable<AppState["user"]>>) {
    if (!state.user) return;
    state = { ...state, user: { ...state.user, ...updates } };
    persist();
    notify();
  },

  addContact(contact: Omit<EmergencyContact, "id">) {
    state = { ...state, contacts: [...state.contacts, { ...contact, id: "c" + Date.now() + Math.random().toString(36).slice(2, 6) }] };
    persist();
    notify();
  },

  removeContact(id: string) {
    state = { ...state, contacts: state.contacts.filter((c) => c.id !== id) };
    persist();
    notify();
  },

  addFavorite(fav: { label: string; address: string; type: string; lat?: number; lng?: number }) {
    state = {
      ...state,
      favorites: [...state.favorites, { ...fav, id: "f" + Date.now() + Math.random().toString(36).slice(2, 6) }],
    };
    persist();
    notify();
  },

  removeFavorite(id: string) {
    state = { ...state, favorites: state.favorites.filter((f) => f.id !== id) };
    persist();
    notify();
  },

  toggleLike(reportId: string) {
    const wasLiked = !!state.liked[reportId];
    state = {
      ...state,
      liked: { ...state.liked, [reportId]: !wasLiked },
      reports: state.reports.map((r) =>
        r.id === reportId ? { ...r, likes: Math.max(0, r.likes + (wasLiked ? -1 : 1)) } : r
      ),
    };
    persist();
    notify();
  },

  toggleConfirm(reportId: string) {
    const wasConfirmed = !!state.confirmed[reportId];
    state = {
      ...state,
      confirmed: { ...state.confirmed, [reportId]: !wasConfirmed },
      reports: state.reports.map((r) =>
        r.id === reportId ? { ...r, confirms: Math.max(0, r.confirms + (wasConfirmed ? -1 : 1)) } : r
      ),
    };
    if (!wasConfirmed && state.user) {
      actions._addPoints(5, "Confirmation bonus");
    }
    persist();
    notify();
  },

  toggleResolved(reportId: string) {
    const report = state.reports.find((r) => r.id === reportId);
    if (!report) return;
    const willBeResolved = !report.resolved;
    state = {
      ...state,
      reports: state.reports.map((r) => (r.id === reportId ? { ...r, resolved: willBeResolved } : r)),
      totalResolved: Math.max(0, state.totalResolved + (willBeResolved ? 1 : -1)),
    };
    if (willBeResolved && state.user) {
      actions._addPoints(15, "Issue resolved");
      actions._addNotification({
        type: "resolved",
        title: "Issue marked resolved",
        body: `${report.title} marked as resolved.`,
      });
    }
    persist();
    notify();
  },

  setCommentInput(reportId: string, value: string) {
    state = { ...state, commentInputs: { ...state.commentInputs, [reportId]: value } };
    notify();
  },

  addComment(reportId: string) {
    const text = (state.commentInputs[reportId] ?? "").trim();
    if (!text || !state.user) return;
    const newComment = {
      id: "cm" + Date.now() + Math.random().toString(36).slice(2, 6),
      author: state.user.name,
      text,
      time: "Just now",
    };
    const existing = state.comments[reportId] ?? [];
    state = {
      ...state,
      comments: { ...state.comments, [reportId]: [...existing, newComment] },
      commentInputs: { ...state.commentInputs, [reportId]: "" },
      reports: state.reports.map((r) =>
        r.id === reportId ? { ...r, comments: r.comments + 1 } : r
      ),
    };
    actions._addPoints(2, "Comment added");
    persist();
    notify();
  },

  submitReport(data: {
    category: ReportCategory;
    title: string;
    description: string;
    severity: Severity;
    photo: string | null;
    lat: number;
    lng: number;
    street: string;
    city: string;
    anonymous: boolean;
    confidence: number;
  }) {
    if (!state.user) return null;
    const now = new Date();
    const reporterName = data.anonymous ? "Anonymous" : state.user.name;
    const newReport: HazardReport = {
      id: "r" + Date.now() + Math.random().toString(36).slice(2, 6),
      category: data.category,
      title: data.title || categoryLabel(data.category),
      description: data.description,
      lat: data.lat,
      lng: data.lng,
      street: data.street,
      city: data.city,
      severity: data.severity,
      confidence: data.confidence,
      verified: data.confidence >= 80,
      likes: 0,
      comments: 0,
      confirms: 0,
      resolved: false,
      createdAt: now.toISOString(),
      reporter: reporterName,
      isAnonymous: data.anonymous,
    };
    state = {
      ...state,
      reports: [newReport, ...state.reports],
      reportsSubmitted: state.reportsSubmitted + 1,
      reportsVerified: state.reportsVerified + (newReport.verified ? 1 : 0),
      weeklyCounts: [
        state.weeklyCounts[1] ?? 0,
        state.weeklyCounts[2] ?? 0,
        state.weeklyCounts[3] ?? 0,
        state.weeklyCounts[4] ?? 0,
        state.weeklyCounts[5] ?? 0,
        state.weeklyCounts[6] ?? 0,
        state.weeklyCounts[0] + 1,
      ],
      user: state.user ? { ...state.user, streak: state.user.streak + 1 } : state.user,
    };
    actions._addPoints(25, "Report submitted");
    actions._addNotification({
      type: "resolved",
      title: "Report submitted",
      body: `Your ${data.category.replace("-", " ")} report is now live.`,
    });
    actions._recomputeBadges();
    persist();
    notify();
    return newReport;
  },

  markAllNotificationsRead() {
    state = {
      ...state,
      notifications: state.notifications.map((n) => ({ ...n, unread: false })),
    };
    persist();
    notify();
  },

  toggleVolunteer(eventId: string) {
    const joined = state.volunteerJoined.includes(eventId);
    if (joined) {
      state = { ...state, volunteerJoined: state.volunteerJoined.filter((id) => id !== eventId) };
    } else {
      state = { ...state, volunteerJoined: [...state.volunteerJoined, eventId] };
      actions._addPoints(15, "Volunteer joined");
      actions._addNotification({
        type: "badge",
        title: "Volunteer event joined",
        body: `You're signed up. +15 safety points.`,
      });
    }
    persist();
    notify();
  },

  setNotifPrefs(prefs: Partial<AppState["notifPrefs"]>) {
    state = { ...state, notifPrefs: { ...state.notifPrefs, ...prefs } };
    persist();
    notify();
  },

  setDefaultAnonymous(v: boolean) {
    state = { ...state, defaultAnonymous: v };
    persist();
    notify();
  },

  resetAll() {
    state = defaultState();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    notify();
  },

  // ---- Internal ----
  _addPoints(amount: number, _reason: string) {
    if (!state.user) return;
    const oldPoints = state.user.points;
    const newPoints = oldPoints + amount;
    state = { ...state, user: { ...state.user, points: newPoints } };
    actions._recomputeBadges();
    if (newPoints >= 500 && oldPoints < 500 && state.user) {
      actions._addNotification({
        type: "badge",
        title: "Community Hero unlocked",
        body: "You crossed 500 safety points.",
      });
    } else if (newPoints >= 100 && oldPoints < 100 && state.user) {
      actions._addNotification({
        type: "badge",
        title: "Explorer level reached",
        body: "You've unlocked the City Guardian badge track.",
      });
    }
  },

  _addNotification(n: Omit<Notification, "id" | "time" | "unread">) {
    state = {
      ...state,
      notifications: [
        { ...n, id: "n" + Date.now() + Math.random().toString(36).slice(2, 6), time: "Just now", unread: true },
        ...state.notifications,
      ].slice(0, 50),
    };
  },

  _recomputeBadges() {
    if (!state.user) return;
    const verifiedCount = state.reportsVerified;
    const confirmCount = Object.values(state.confirmed).filter(Boolean).length;
    const points = state.user.points;
    const streak = state.user.streak;
    const newBadges = state.badges.map((b) => {
      if (b.id === "b1") return { ...b, earned: state.reportsSubmitted >= 1 };
      if (b.id === "b2") return { ...b, earned: verifiedCount >= 5 };
      if (b.id === "b3") return { ...b, earned: confirmCount >= 10 };
      if (b.id === "b4") return { ...b, earned: streak >= 7 };
      if (b.id === "b5") return { ...b, earned: points >= 500 };
      if (b.id === "b6") return { ...b, earned: points >= 100 };
      return b;
    });
    state = { ...state, badges: newBadges };
  },

  // ---- Demo / Seed ----
  seedDemoData() {
    if (!state.user) return;
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const seedUser = state.user;
    const seedReports: HazardReport[] = [
      {
        id: "r-seed-1",
        category: "pothole",
        title: "Large pothole near bus stop",
        description: "Almost caused a cyclist to fall this morning. Needs urgent attention.",
        lat: 19.082, lng: 72.871,
        street: "Main Road, Central District",
        city: "District A",
        severity: "high", confidence: 94, verified: true,
        likes: 12, comments: 2, confirms: 6, resolved: false,
        createdAt: new Date(now - 0.5 * day).toISOString(),
        reporter: seedUser.name,
      },
      {
        id: "r-seed-2",
        category: "flood",
        title: "Waterlogging after last night's rain",
        description: "Right lane is submerged, avoid small vehicles.",
        lat: 19.073, lng: 72.879,
        street: "Highway Boulevard",
        city: "District B",
        severity: "high", confidence: 97, verified: true,
        likes: 23, comments: 4, confirms: 11, resolved: false,
        createdAt: new Date(now - 1.2 * day).toISOString(),
        reporter: "Anonymous", isAnonymous: true,
      },
      {
        id: "r-seed-3",
        category: "construction",
        title: "Lane partially blocked",
        description: "Construction work in progress, expect delays.",
        lat: 19.087, lng: 72.866,
        street: "Ring Road, Westside",
        city: "District C",
        severity: "medium", confidence: 92, verified: true,
        likes: 5, comments: 1, confirms: 3, resolved: false,
        createdAt: new Date(now - 2.4 * day).toISOString(),
        reporter: "Volunteer",
      },
      {
        id: "r-seed-4",
        category: "poor-lighting",
        title: "Streetlights out along this stretch",
        description: "Feels unsafe walking at night. Spans about 300m.",
        lat: 19.069, lng: 72.884,
        street: "Park Lane",
        city: "District A",
        severity: "medium", confidence: 84, verified: false,
        likes: 8, comments: 1, confirms: 2, resolved: false,
        createdAt: new Date(now - 3.5 * day).toISOString(),
        reporter: seedUser.name,
      },
      {
        id: "r-seed-5",
        category: "garbage",
        title: "Garbage not cleared for days",
        description: "Overflowing bins near the market entrance.",
        lat: 19.078, lng: 72.882,
        street: "Market Road",
        city: "District D",
        severity: "low", confidence: 88, verified: true,
        likes: 3, comments: 0, confirms: 4, resolved: true,
        createdAt: new Date(now - 4.5 * day).toISOString(),
        reporter: seedUser.name,
      },
      {
        id: "r-seed-6",
        category: "broken-signal",
        title: "Traffic signal stuck on red",
        description: "Police managing traffic. Signal has been off for an hour.",
        lat: 19.085, lng: 72.876,
        street: "Junction Avenue",
        city: "District B",
        severity: "medium", confidence: 90, verified: true,
        likes: 14, comments: 3, confirms: 7, resolved: false,
        createdAt: new Date(now - 5.2 * day).toISOString(),
        reporter: "Anonymous", isAnonymous: true,
      },
    ];
    state = {
      ...state,
      reports: seedReports,
      reportsSubmitted: 3,
      reportsVerified: 4,
      totalResolved: 1,
      weeklyCounts: [0, 1, 1, 0, 2, 1, 1],
      user: state.user ? { ...state.user, points: 120, streak: 3 } : state.user,
      contacts: state.contacts.length > 0 ? state.contacts : [
        { id: "c-seed-1", name: "Family Contact", relation: "Family", phone: "+1 555-0100" },
      ],
      favorites: state.favorites.length > 0 ? state.favorites : [
        { id: "f-seed-1", label: "Home", address: seedUser.homeAddress || "Main Road, Central District", type: "home", lat: 19.076, lng: 72.877 },
        { id: "f-seed-2", label: "Office", address: "Highway Boulevard", type: "office", lat: 19.073, lng: 72.879 },
      ],
      notifications: [
        { id: "n-seed-1", type: "resolved", title: "Garbage pickup scheduled", body: "Market Road garbage report scheduled for clearance.", time: "1h ago", unread: true },
        { id: "n-seed-2", type: "flood", title: "Flood warning nearby", body: "Heavy waterlogging reported on Highway Boulevard.", time: "2h ago", unread: true },
        { id: "n-seed-3", type: "accident", title: "Signal outage", body: "Junction Avenue signal is currently down.", time: "5h ago", unread: false },
      ],
      comments: {
        "r-seed-1": [
          { id: "cm-seed-1", author: "Helper", text: "Same here, almost hit it on my way to work.", time: "30m ago" },
        ],
        "r-seed-2": [
          { id: "cm-seed-2", author: "Local", text: "Avoid the right lane, it's waist deep.", time: "1h ago" },
        ],
      },
    };
    actions._recomputeBadges();
    persist();
    notify();
  },
};

function categoryLabel(c: ReportCategory): string {
  const map: Record<ReportCategory, string> = {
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
  return map[c];
}

export function useStoreInit() {
  useEffect(() => {
    initStore();
  }, []);
}