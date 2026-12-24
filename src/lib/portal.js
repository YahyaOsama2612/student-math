// Helpers for the student portal: dates, times, session types and mapping backend sessions.

export const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WD_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const pad = (n) => String(n).padStart(2, "0");
export const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dateOf = (iso) => {
  const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const todayISO = () => isoOf(new Date());
export const tomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return isoOf(d);
};

/** "17:00:00" → "05:00 PM" */
export const fmtTime = (t) => {
  if (!t) return "";
  let [h, m] = String(t).split(":").map(Number);
  const ap = h >= 12 && h < 24 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${pad(h)}:${pad(m || 0)} ${ap}`;
};
export const fmtDay = (iso) => {
  const d = dateOf(iso);
  return `${WD[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
};
export const fmtLongDay = (iso) => {
  const d = dateOf(iso);
  return `${WD_LONG[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
};
/** Today / Tomorrow / "Fri, Nov 13" */
export const relDay = (iso) => (iso === todayISO() ? "Today" : iso === tomorrowISO() ? "Tomorrow" : fmtDay(iso));
export const fmtStamp = (v) => {
  if (!v) return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "" : `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};
export const timeAgo = (v) => {
  const diff = (Date.now() - new Date(v).getTime()) / 1000;
  if (Number.isNaN(diff)) return "";
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  if (diff < 172800) return "Yesterday";
  return fmtStamp(v);
};
export const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
export const initials = (name = "") =>
  name.replace(/^(mr|mrs|ms|dr)\.?\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "?";

/** Backend sessionRelationalType → label + [color, background] from the design. */
export const SESSION_TYPES = {
  Explanation: { label: "Explanation", color: "#3b82f6", bg: "#EFF6FF" },
  Mistakes: { label: "Mistakes", color: "#7d0a0a", bg: "#FDECEC" },
  Exam: { label: "Exams", color: "#8b5cf6", bg: "#F3EFFF" },
  "Re-Explanation": { label: "Re-explain", color: "#f97316", bg: "#FFF3E8" },
};
export const typeOf = (t) => SESSION_TYPES[t] || SESSION_TYPES.Explanation;

/** Cancel requests close this long before a session starts (matches the backend). */
export const CANCEL_WINDOW_MS = 24 * 60 * 60 * 1000;

/** Backend session (upcoming/history) → the shape the screens use. */
export function mapSession(raw) {
  const lesson = (raw.lessons || [])[0];
  const iso = String(raw.sessionDate || "").slice(0, 10);
  const start = String(raw.timeFrom || "00:00").slice(0, 5);
  return {
    id: raw.id,
    raw,
    iso,
    start,
    end: String(raw.timeTo || "").slice(0, 5),
    time: `${fmtTime(raw.timeFrom)} - ${fmtTime(raw.timeTo)}`,
    type: raw.sessionRelationalType || "Explanation",
    topic: raw.name,
    sub: [lesson?.chapter?.name, lesson?.name].filter(Boolean).join(" · ") || "Live session",
    course: lesson?.course?.name || "",
    teacher: raw.teacherName || "Your teacher",
    link: raw.sessionLink || "",
    // booked by the admin, but no live session left to pay for it: shown with a lock, no link / files
    locked: !!raw.locked,
    cancelled: raw.status === "cancelled",
    cancelReason: raw.cancelReason || "",
    attendance: raw.attendanceStatus || "not_marked",
    lessons: raw.lessons || [],
  };
}

/**
 * The real moment of a Cairo wall-clock time ("2026-12-22", "16:00"), wherever the device is.
 * Sessions are scheduled in Cairo time; a student abroad must not get them shifted by their own time zone.
 */
export function cairoInstant(iso, hhmm) {
  const [y, mo, d] = String(iso).slice(0, 10).split("-").map(Number);
  const [h, mi] = String(hhmm || "00:00").split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi || 0);
  try {
    // Cairo's offset from UTC at that moment (EET / EEST) — read back the guess as Cairo wall time
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(guess)).map((x) => [x.type, Number(x.value)]));
    const asCairo = Date.UTC(p.year, p.month - 1, p.day, p.hour === 24 ? 0 : p.hour, p.minute);
    return new Date(guess - (asCairo - guess));
  } catch {
    return new Date(`${String(iso).slice(0, 10)}T${hhmm}:00+02:00`); // no time-zone data: Cairo winter time
  }
}
/** Start of a session (a real moment; sessions are scheduled in Cairo time). */
export const startsAt = (s) => cairoInstant(s.iso, s.start);
/** End of a session (one hour after the start if it has no end time). */
export const endsAt = (s) => (s.end ? cairoInstant(s.iso, s.end) : new Date(startsAt(s).getTime() + 60 * 60 * 1000));
/** True when the device clock is not on Cairo time (a student abroad): session times then also show "your time". */
export const notCairoDevice = () => {
  const now = new Date();
  return cairoInstant(isoOf(now), "12:00").getTime() !== new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0).getTime();
};
/** A session time in the device's own clock: "06:00 PM" — for students outside Egypt. */
export const localTime = (d) => fmtTime(`${d.getHours()}:${d.getMinutes()}`);
