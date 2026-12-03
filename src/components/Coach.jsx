import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useStudentData } from "@/context/StudentData";
import Icon from "@/components/portal/Icon";
import { COACH_KIND, LEVEL_LABEL, dismissNudge, dismissedMap, isDismissed, markToasted, toastedToday } from "@/lib/coach";

/* The student's coach on screen (data: GET /api/user/coach, see lib/coach.js):
   - CoachToasts: up to 3 toasts (1 on phones) when the site opens or something new comes up (each reminder once a day);
     urgent ones stay until closed, the rest go after 12 seconds.
   - CoachCard: "For you" on Home — everything that's waiting, with a button to act and "Got it".
   - useCoach(): the visible reminders (closed ones hidden), for the bell. */

const DISMISS_EVENT = "coach:dismissed";

/** The coach's reminders that aren't closed, and a way to close one (every list on screen updates). */
export function useCoach() {
  const { coach, coachLoaded, reloadCoach } = useStudentData();
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const on = () => setVersion((v) => v + 1);
    window.addEventListener(DISMISS_EVENT, on);
    return () => window.removeEventListener(DISMISS_EVENT, on);
  }, []);
  const visible = useMemo(() => {
    const map = dismissedMap();
    return coach.filter((n) => !isDismissed(n, map));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coach, version]);
  const dismiss = useCallback((n) => {
    dismissNudge(n);
    window.dispatchEvent(new Event(DISMISS_EVENT));
  }, []);
  return { visible, all: coach, loaded: coachLoaded, dismiss, reload: reloadCoach };
}

const KindIcon = ({ n, size = 18 }) => {
  const k = COACH_KIND[n.kind] || COACH_KIND.homework;
  return (
    <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: k.bg, color: k.tone }} aria-hidden="true">
      <Icon name={k.icon} size={size} />
    </span>
  );
};

/* ── toasts ─────────────────────────────────────────────── */
export function CoachToasts() {
  const { visible, all, loaded, dismiss, reload } = useCoach();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [shown, setShown] = useState([]); // nudges on screen now
  const lastReload = useRef(Date.now());

  // check again when the student moves around (a quiz may have just been finished), at most every 30 s
  useEffect(() => {
    if (Date.now() - lastReload.current < 30_000) return;
    lastReload.current = Date.now();
    reload();
  }, [pathname, reload]);

  // Toasts only when the site opens or the server has something NEW (not when the student closes one): the top 3 of
  // what's new pop up; everything new counts as seen for today, the rest waits in "For you" and the bell.
  // Never on the quiz / exam screens.
  const busy = /^\/user\/(quiz\/|activeexam\/)/.test(pathname);
  useEffect(() => {
    if (!loaded || busy) return;
    const done = toastedToday();
    const onScreen = new Set(shown.map((n) => n.key));
    const fresh = visible.filter((n) => !done.has(n.key) && !onScreen.has(n.key));
    if (!fresh.length) return;
    markToasted(fresh.map((n) => n.key));
    // phones: one toast at a time (three would cover the screen); bigger screens: up to three
    const max = typeof window !== "undefined" && window.innerWidth < 640 ? 1 : 3;
    setShown((s) => [...s, ...fresh.slice(0, Math.max(0, max - s.length))]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, loaded, busy]);

  const close = useCallback((key) => setShown((s) => s.filter((n) => n.key !== key)), []);
  // urgent ones stay until closed; the rest leave after 12 seconds
  useEffect(() => {
    const timers = shown.filter((n) => n.level !== "urgent").map((n) => setTimeout(() => close(n.key), 12_000));
    return () => timers.forEach(clearTimeout);
  }, [shown, close]);

  if (!shown.length || busy) return null;
  return (
    <div className="fixed z-[98] right-3 left-3 sm:left-auto sm:right-5 bottom-20 lg:bottom-5 flex flex-col gap-2 sm:w-[380px]" aria-live="polite" aria-label="Reminders">
      {shown.map((n) => (
        <div key={n.key} role="status" className={`bg-white rounded-2xl shadow-xl border p-3.5 flex gap-3 items-start ${n.level === "urgent" ? "border-red-200" : n.level === "win" ? "border-green-200" : "border-slate-200"}`}>
          <KindIcon n={n} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-slate-900 leading-snug">
              {n.title}
              {LEVEL_LABEL[n.level] && <span className={`ml-1.5 align-middle text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded ${n.level === "urgent" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{LEVEL_LABEL[n.level]}</span>}
            </p>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.text}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {n.action && (
                <button type="button" onClick={() => { close(n.key); navigate(n.action.to); }} className="pl-btn primary !py-1.5 !px-3 !text-xs">{n.action.label}</button>
              )}
              <button type="button" onClick={() => { dismiss(n); close(n.key); }} className="pl-btn !py-1.5 !px-3 !text-xs">{n.kind === "win" ? "Thanks!" : "Got it"}</button>
            </div>
          </div>
          <button type="button" onClick={() => close(n.key)} className="text-slate-400 hover:text-slate-700 shrink-0" aria-label="Close">
            <Icon name="x" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ── "For you" on Home ──────────────────────────────────── */
export function CoachCard() {
  const { visible, loaded, dismiss } = useCoach();
  const navigate = useNavigate();
  if (!loaded) return null;
  const todo = visible.filter((n) => n.level !== "win");
  const wins = visible.filter((n) => n.level === "win");
  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6 overflow-hidden">
      <div className="px-5 pt-4 pb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-extrabold text-slate-900 text-lg">For you</h2>
          <p className="text-xs text-slate-500">{todo.length ? "What to do next, most important first." : "Nothing waiting — you're all caught up."}</p>
        </div>
        {todo.length > 0 && <span className="text-[11px] font-bold text-slate-400">{todo.length} to do</span>}
      </div>
      {!todo.length && !wins.length ? (
        <div className="px-5 pb-5">
          <div className="rounded-xl bg-green-50 border border-green-100 px-4 py-3 text-sm text-green-800 font-semibold">🎉 You're all caught up. Great job — enjoy your day!</div>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {[...todo, ...wins].map((n) => (
            <li key={n.key} className="px-5 py-3 flex flex-wrap sm:flex-nowrap items-start gap-3">
              <KindIcon n={n} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">
                  {n.title}
                  {LEVEL_LABEL[n.level] && <span className={`ml-1.5 align-middle text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded ${n.level === "urgent" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{LEVEL_LABEL[n.level]}</span>}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">{n.text}</p>
              </div>
              <div className="flex gap-2 shrink-0 ml-12 sm:ml-0">
                {n.action && <button type="button" onClick={() => navigate(n.action.to)} className="pl-btn primary !py-1.5 !px-3 !text-xs whitespace-nowrap">{n.action.label}</button>}
                <button type="button" onClick={() => dismiss(n)} className="pl-btn !py-1.5 !px-3 !text-xs whitespace-nowrap" title={n.kind === "study" || n.kind === "win" ? "Hide it" : "Hide until tomorrow"}>
                  {n.kind === "win" ? "Thanks!" : "Got it"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
