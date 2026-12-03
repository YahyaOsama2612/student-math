/* Student coach — reminders and encouragement worked out by the server (GET /api/user/coach).
   Each nudge: { key, kind, level: "urgent" | "soon" | "normal" | "win", title, text, action: { label, to } | null }.
   This file keeps, in this browser, which ones the student closed ("Got it") and which toasts were already shown today:
   - reminders (homework, deadlines, sessions…) come back the next day until they're done — "remind me";
   - "study this lesson" and wins stay closed (a new mistake or a new win has a new key, so it shows again).
   Storage can be blocked (private mode…): everything still works, it just can't remember. */

export const COACH_KIND = {
  session: { icon: "upcoming", tone: "#1d4ed8", bg: "#eff6ff" },
  homework: { icon: "homework", tone: "#b45309", bg: "#fffbeb" },
  study: { icon: "book", tone: "#7d0a0a", bg: "#fef2f2" },
  quizzes: { icon: "homework", tone: "#7e22ce", bg: "#faf5ff" },
  exam: { icon: "exam", tone: "#0f766e", bg: "#f0fdfa" },
  access: { icon: "clock", tone: "#b45309", bg: "#fffbeb" },
  balance: { icon: "store", tone: "#b91c1c", bg: "#fef2f2" },
  plan: { icon: "plans", tone: "#1d4ed8", bg: "#eff6ff" },
  win: { icon: "star", tone: "#15803d", bg: "#f0fdf4" },
};
export const LEVEL_LABEL = { urgent: "Now", soon: "Soon", normal: "", win: "" };

const DISMISS_KEY = "coach.dismissed.v1";
const TOAST_KEY = "coach.toasted.v1";
const DAY = 24 * 60 * 60 * 1000;
const today = () => new Date().toISOString().slice(0, 10);

const read = (k, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(k) || "null");
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* storage blocked: nothing to remember */
  }
};

/** key → time until which it stays hidden */
export function dismissedMap() {
  const m = read(DISMISS_KEY, {});
  const now = Date.now();
  // forget old entries so storage doesn't grow forever
  const kept = Object.fromEntries(Object.entries(m).filter(([, until]) => Number(until) > now));
  if (Object.keys(kept).length !== Object.keys(m).length) write(DISMISS_KEY, kept);
  return kept;
}
export const isDismissed = (n, map = dismissedMap()) => Number(map[n.key] || 0) > Date.now();

/** "Got it": reminders come back tomorrow, lessons to study and wins stay closed for a month. */
export function dismissNudge(n) {
  const m = dismissedMap();
  const forLong = n.kind === "study" || n.kind === "win";
  m[n.key] = Date.now() + (forLong ? 30 * DAY : 20 * 60 * 60 * 1000);
  write(DISMISS_KEY, m);
}

/** Toasts: each nudge once a day. */
export function toastedToday() {
  const t = read(TOAST_KEY, null);
  return t && t.day === today() ? new Set(t.keys || []) : new Set();
}
export function markToasted(keys) {
  const set = toastedToday();
  keys.forEach((k) => set.add(k));
  write(TOAST_KEY, { day: today(), keys: [...set] });
}
