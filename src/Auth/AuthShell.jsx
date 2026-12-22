import { Toaster } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import MathBackdrop from "./MathBackdrop";

/* The "Bento" frame shared by the student Log in and Create account pages: the form card (left) and four
   feature cards (right). The "Log in / Create account" switch sits on top of the form.
   Always one window: no scrollbar on any screen; on short screens the content scales down,
   on narrow screens / phones the feature cards hide and only the form card shows. */

const Check = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
);

export const STUDENT_TILES = {
  t1: {
    badge: "LIVE", title: "Join live classes", text: "Your next class, its meeting link and a countdown — right on your home page.",
    rows: [
      { label: "Explanation session", hint: "join opens 15 min before" },
      { label: "Meeting link", hint: "added by your teacher" },
      { label: "Class materials", hint: "after you rate" },
    ],
  },
  t2: { badge: "HOMEWORK", title: "Practise until it clicks", text: "Quizzes for every lesson, with solutions for your mistakes.", points: ["Solve with a timer", "Retake until you pass", "Review your mistakes"] },
  t3: { badge: "PROGRESS", title: "Reports", text: "Attendance, quiz scores and the lessons to review next.", axis: ["Ch 1", "Ch 2", "Ch 3", "Ch 4", "Ch 5"] },
  t4: {
    badge: "STUDY PLAN", title: "Your study plan", text: "Send your free times — the academy builds your schedule.",
    checks: [
      { label: "Send your free times", who: "you" },
      { label: "Plan is built", who: "academy" },
      { label: "Accept your sessions", who: "you" },
      { label: "Classes in your calendar", who: "" },
    ],
  },
};

/** The four feature cards. Same markup in the teacher and admin sites (each has its own copy). */
export function BentoTiles({ tiles }) {
  const { t1, t2, t3, t4 } = tiles;
  return (
    <div className="bt-tiles" aria-hidden="true">
      {/* 1 · red: the main thing */}
      <div className="bt-tile bt-rise bt-glass" style={{ color: "#fff", animationDelay: ".1s" }}>
        <div className="bt-head">
          <div className="bt-icon" style={{ background: "rgba(255,255,255,.14)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="14" height="12" rx="2" /><path d="M16 10l6-3v10l-6-3" /></svg>
          </div>
          <span className="bt-badge" style={{ background: "rgba(255,255,255,.14)", display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ position: "relative", width: 8, height: 8 }}>
              <span className="bt-ping" style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#fca5a5" }} />
              <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#fff" }} />
            </span>
            {t1.badge}
          </span>
        </div>
        <div className="bt-vis" style={{ flexDirection: "column", alignItems: "stretch", justifyContent: "center", gap: 8 }}>
          {t1.rows.map((r, i) => (
            <div key={r.label} className="bt-slide bt-row" style={{ animationDelay: `${0.5 + i * 0.15}s` }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#fecaca", flexShrink: 0 }} />
              <span className="bt-row-l">{r.label}</span>
              <span className="bt-row-h">{r.hint}</span>
            </div>
          ))}
        </div>
        <div>
          <p className="bt-tt">{t1.title}</p>
          <p className="bt-ts" style={{ color: "rgba(255,255,255,.82)" }}>{t1.text}</p>
        </div>
      </div>

      {/* 2 · ring */}
      <div className="bt-tile bt-rise" style={{ background: "#fff", animationDelay: ".2s" }}>
        <div className="bt-head">
          <div className="bt-icon" style={{ background: "#fbeaea", color: "#7d0a0a" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
          </div>
          <span className="bt-badge" style={{ background: "#f5f0ee", color: "#6b4b4b" }}>{t2.badge}</span>
        </div>
        <div className="bt-vis" style={{ gap: 18 }}>
          <div style={{ position: "relative", width: 104, height: 104, flexShrink: 0 }}>
            <svg width="104" height="104" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#f1e3e3" strokeWidth="10" />
              <circle className="bt-ring" cx="50" cy="50" r="42" fill="none" stroke="#7d0a0a" strokeWidth="10" strokeLinecap="round" transform="rotate(-90 50 50)" />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#7d0a0a" }}><Check size={28} /></div>
          </div>
          <div style={{ display: "grid", gap: 8, minWidth: 0 }}>
            {t2.points.map((label, i) => (
              <div key={label} className="bt-slide" style={{ display: "flex", alignItems: "center", gap: 8, animationDelay: `${0.7 + i * 0.15}s` }}>
                <span style={{ width: 18, height: 18, borderRadius: 6, background: "#fbeaea", color: "#7d0a0a", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Check size={11} /></span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: "#374151" }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="bt-tt" style={{ color: "#111827" }}>{t2.title}</p>
          <p className="bt-ts" style={{ color: "#4b5563" }}>{t2.text}</p>
        </div>
      </div>

      {/* 3 · bars */}
      <div className="bt-tile bt-rise" style={{ background: "#fff", animationDelay: ".3s" }}>
        <div className="bt-head">
          <div className="bt-icon" style={{ background: "#fbeaea", color: "#7d0a0a" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="M7 14l4-4 3 3 5-6" /></svg>
          </div>
          <span className="bt-badge" style={{ background: "#ecfdf3", color: "#166534" }}>{t3.badge}</span>
        </div>
        <div className="bt-vis" style={{ flexDirection: "column", alignItems: "stretch", justifyContent: "flex-end", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 92 }}>
            {[["38%", "#ecd4d4"], ["58%", "#dba9a9"], ["48%", "#c77a7a"], ["76%", "#a63a3a"], ["100%", "#7d0a0a"]].map(([h, bg], i) => (
              <div key={i} className="bt-bar" style={{ flex: 1, height: h, borderRadius: 6, background: bg, animationDelay: `${0.5 + i * 0.1}s` }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {t3.axis.map((a) => <span key={a} style={{ flex: 1, textAlign: "center", fontSize: 10.5, fontWeight: 600, color: "#9ca3af", whiteSpace: "nowrap", overflow: "hidden" }}>{a}</span>)}
          </div>
        </div>
        <div>
          <p className="bt-tt" style={{ color: "#111827" }}>{t3.title}</p>
          <p className="bt-ts" style={{ color: "#4b5563" }}>{t3.text}</p>
        </div>
      </div>

      {/* 4 · checklist */}
      <div className="bt-tile bt-rise" style={{ background: "#fbeaea", animationDelay: ".4s" }}>
        <div className="bt-head">
          <div className="bt-icon" style={{ background: "#fff", color: "#7d0a0a" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
          </div>
          <span className="bt-badge" style={{ background: "#fff", color: "#7d0a0a" }}>{t4.badge}</span>
        </div>
        <div className="bt-vis" style={{ flexDirection: "column", alignItems: "stretch", justifyContent: "center" }}>
          {t4.checks.map((c, i) => (
            <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0" }}>
              <span className="bt-tick" style={{ width: 24, height: 24, borderRadius: 8, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, animationDelay: `${0.8 + i * 0.25}s`, background: i < t4.checks.length - 1 ? "#7d0a0a" : "#c99a9a" }}><Check /></span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#3f1d1d", flex: 1 }}>{c.label}</span>
              {c.who && <span style={{ fontSize: 11, color: "#8a5a5a" }}>{c.who}</span>}
            </div>
          ))}
        </div>
        <div>
          <p className="bt-tt" style={{ color: "#111827" }}>{t4.title}</p>
          <p className="bt-ts" style={{ color: "#4b5563" }}>{t4.text}</p>
        </div>
      </div>
    </div>
  );
}

export default function AuthShell({ active = "login", wide = false, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const onSignup = active === "signup";
  // the switch's pill slides over when you came from the other tab
  const cameFromOtherTab = location.state?.fromTab && location.state.fromTab !== active;

  const go = (tab) => {
    if (tab === active) return;
    navigate(tab === "signup" ? "/signup" : "/", { state: { fromTab: active } });
  };

  return (
    <div className="lp" dir="ltr">
      <style>{AUTH_CSS}</style>
      <MathBackdrop />

      {/* phones / narrow screens only: a red header in place of the feature cards */}
      <div className={`lp-mhero${onSignup ? " is-signup" : ""}`} aria-hidden="true">
        <div className="lp-mhero-in">
          <div className="lp-mhero-logo">
            <div className="lp-tile lp-tile-w">π</div>
            <div>
              <p className="lp-name" style={{ color: "#fff" }}>MathsHouse</p>
              <p className="lp-mhero-tag">Student portal</p>
            </div>
          </div>
          {!onSignup && (
            <div className="lp-mchips">
              {[
                ["Live classes", <><rect key="r" x="2" y="6" width="14" height="12" rx="2" /><path key="p" d="M16 10l6-3v10l-6-3" /></>],
                ["Homework & quizzes", <><path key="a" d="M9 11l3 3L22 4" /><path key="b" d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>],
                ["Progress reports", <><path key="a" d="M3 3v18h18" /><path key="b" d="M7 14l4-4 3 3 5-6" /></>],
                ["Study plans", <><rect key="r" x="3" y="4" width="18" height="18" rx="2" /><path key="p" d="M16 2v4M8 2v4M3 10h18" /></>],
              ].map(([label, icon], i) => (
                <div key={label} className="lp-mchip bt-rise" style={{ animationDelay: `${0.1 + i * 0.07}s` }}>
                  <span className="lp-mchip-i"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg></span>
                  {label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={`lp-fit${wide ? " lp-tall" : ""}${onSignup ? " is-signup" : ""}`}>
        {/* form card */}
        <div className={`lp-card bt-rise${wide ? " lp-card-wide" : ""}`}>
          <div className="lp-logo">
            <div className="lp-tile">π</div>
            <p className="lp-name">MathsHouse <span className="lp-name-sub">· Student</span></p>
          </div>

          <div className="lp-tabs">
            <div
              className={`lp-tabs-pill${cameFromOtherTab ? (onSignup ? " lp-pill-to-right" : " lp-pill-to-left") : ""}`}
              style={{ transform: onSignup ? "translateX(100%)" : "none" }}
              aria-hidden="true"
            />
            <button type="button" className="lp-tab" style={!onSignup ? { color: "#7d0a0a" } : undefined} aria-pressed={!onSignup} onClick={() => go("login")}>Log in</button>
            <button type="button" className="lp-tab" style={onSignup ? { color: "#7d0a0a" } : undefined} aria-pressed={onSignup} onClick={() => go("signup")}>Create account</button>
          </div>

          {children}
        </div>

        <BentoTiles tiles={STUDENT_TILES} />
      </div>

      <Toaster position="top-right" />
    </div>
  );
}

export const AUTH_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
.lp{font-family:Inter,system-ui,sans-serif;color:#1f2937;height:100vh;height:100dvh;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:24px;position:relative;isolation:isolate;background:#5a0707;text-align:left}
.lp *{box-sizing:border-box}
.lp p{margin:0}
.lp-fit{position:relative;z-index:1;width:100%;max-width:1180px;height:min(100%,700px);display:flex;gap:16px}
.lp-fit.lp-tall{height:min(100%,800px)}
.lp-card{flex:0 1 440px;min-width:0;background:#fff;border-radius:24px;padding:32px 36px;display:flex;flex-direction:column;justify-content:center;box-shadow:0 40px 90px rgba(20,0,0,.45),0 0 0 1px rgba(234,209,150,.25);overflow:hidden}
.lp-card-wide{flex-basis:580px;padding:20px 36px}
.lp-logo{display:flex;align-items:center;gap:10px;margin-bottom:18px}
.lp-tile{width:40px;height:40px;border-radius:12px;background:#7d0a0a;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;flex-shrink:0}
.lp-name{font-weight:800;font-size:17px;color:#111827}
.lp-name-sub{font-weight:600;color:#6b7280;font-size:13px}
.lp-tabs{position:relative;display:flex;background:#f1ece9;border-radius:14px;padding:4px;margin-bottom:20px}
.lp-tabs-pill{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);background:#fff;border-radius:11px;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.lp-pill-to-right{animation:lp-pill-right .35s cubic-bezier(.2,.8,.2,1) both}
.lp-pill-to-left{animation:lp-pill-left .35s cubic-bezier(.2,.8,.2,1) both}
.lp-tab{flex:1;height:42px;border:0;background:none;font:inherit;font-weight:700;font-size:14px;cursor:pointer;border-radius:10px;position:relative;z-index:1;color:#6b7280;transition:color .25s}
.lp-tab:hover{color:#7d0a0a}
.lp-h2{margin:0 0 6px;font-size:28px;font-weight:800;letter-spacing:-.02em;color:#111827}
.lp-sub{margin:0 0 20px!important;color:#4b5563;font-size:14px;line-height:1.5}
.lp-label{display:block;font-size:13px;font-weight:600;margin:0 0 6px;color:#1f2937}
.lp-req{color:#b91c1c;margin-left:2px}
.lp-row{display:flex;align-items:center;justify-content:space-between}
.lp-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.lp-field{width:100%;height:48px;border:1.5px solid #e7e2df;border-radius:14px;padding:0 14px;font:inherit;font-size:15px;color:#111827;background:#fbfaf9;transition:border-color .2s,box-shadow .2s,background .2s;outline:none}
.lp-field::placeholder{color:#9ca3af}
.lp-field:focus{border-color:#7d0a0a;background:#fff;box-shadow:0 0 0 4px rgba(125,10,10,.12)}
.lp-field.bad{border-color:#dc2626}
.lp-field:disabled{background:#f3f4f6;color:#6b7280}
select.lp-field{appearance:none;padding-right:36px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;cursor:pointer}
select.lp-field.empty{color:#9ca3af}
select.lp-field option{color:#111827}
.lp-eye{position:absolute;right:2px;top:2px;width:44px;height:44px;border:0;background:none;cursor:pointer;color:#6b7280;display:flex;align-items:center;justify-content:center}
.lp-eye:hover{color:#7d0a0a}
.lp-err{margin-top:6px!important;min-height:18px;font-size:12px;color:#b91c1c}
.lp-err-sm{margin-top:4px!important;min-height:16px;font-size:12px;color:#b91c1c}
.lp-bars{display:flex;gap:6px;margin-top:8px}
.lp-bars span{flex:1;height:5px;border-radius:9px;background:#e5e7eb;transition:background .3s}
.lp-strength{margin-top:4px!important;font-size:12px;color:#4b5563}
.lp-btn{width:100%;height:50px;border:0;border-radius:14px;background:#7d0a0a;color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;transition:background .2s,transform .15s}
.lp-btn:hover{background:#5a0707;transform:translateY(-1px)}
.lp-btn:disabled{opacity:.8;cursor:wait;transform:none}
.lp-link{background:none;border:0;font:inherit;cursor:pointer;color:#7d0a0a;font-weight:600;font-size:13px;padding:6px 2px;min-height:40px;display:inline-flex;align-items:center;text-decoration:none}
.lp-link:hover{text-decoration:underline}
.lp-foot{margin-top:10px!important;text-align:center;font-size:13px;color:#4b5563}
.lp-note{margin-top:4px!important;text-align:center;font-size:12px;color:#6b7280}
.lp-spin{width:18px;height:18px;border-radius:50%;border:2.5px solid rgba(255,255,255,.4);border-top-color:#fff;animation:lp-spin .8s linear infinite}
/* feature cards */
.bt-tiles{flex:1 1 0;min-width:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:16px}
.bt-tile{border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:14px;min-height:0;overflow:hidden;position:relative;transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.bt-tile:hover{transform:translateY(-4px);box-shadow:0 20px 40px rgba(60,20,20,.10)}
.bt-tile.bt-rise{animation-fill-mode:backwards}
.bt-glass{background:rgba(255,255,255,.09);border:1px solid rgba(234,209,150,.28);backdrop-filter:blur(8px)}
.bt-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.bt-icon{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.bt-badge{font-size:11px;font-weight:800;letter-spacing:.12em;padding:5px 10px;border-radius:99px;white-space:nowrap}
.bt-vis{flex:1;min-height:0;display:flex;align-items:center}
.bt-row{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:9px 12px}
.bt-row-l{font-size:12.5px;font-weight:600;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bt-row-h{font-size:11px;color:rgba(255,255,255,.75);white-space:nowrap}
.bt-tt{font-size:18px;font-weight:800;letter-spacing:-.01em}
.bt-ts{font-size:13px;line-height:1.5;margin-top:4px!important}
.bt-rise{animation:lp-rise .6s cubic-bezier(.2,.8,.2,1) both}
.bt-ping{animation:bt-ping 1.8s ease-out infinite}
.bt-ring{stroke-dasharray:264;animation:bt-ring 2s cubic-bezier(.2,.8,.2,1) .5s both}
.bt-bar{transform-origin:bottom;animation:bt-grow .9s cubic-bezier(.2,.8,.2,1) both}
.bt-tick{animation:bt-tick .4s cubic-bezier(.2,.8,.2,1) both}
.bt-slide{animation:bt-slide .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes lp-rise{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
@keyframes lp-spin{to{transform:rotate(360deg)}}
@keyframes lp-pill-right{from{transform:translateX(0)}to{transform:translateX(100%)}}
@keyframes lp-pill-left{from{transform:translateX(100%)}to{transform:translateX(0)}}
@keyframes bt-ping{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.6);opacity:0}}
@keyframes bt-ring{from{stroke-dashoffset:264}to{stroke-dashoffset:66}}
@keyframes bt-grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes bt-tick{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes bt-slide{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
/* the Log in card a size up (Create account keeps its sizes: it has many more fields) */
.lp-card:not(.lp-card-wide){flex-basis:480px}
.lp-card:not(.lp-card-wide) .lp-field{height:54px;font-size:16px;padding:0 16px}
.lp-card:not(.lp-card-wide) .lp-eye{width:50px;height:50px}
.lp-card:not(.lp-card-wide) .lp-label{font-size:14px}
.lp-card:not(.lp-card-wide) .lp-btn{height:56px;font-size:16px}
.lp-card:not(.lp-card-wide) .lp-tab{height:46px;font-size:15px}
.lp-card:not(.lp-card-wide) .lp-sub{font-size:15px}
.lp-card:not(.lp-card-wide) .lp-h2{font-size:31px}
/* bigger when there's room: the whole sign-in grows on large screens (it still never scrolls) */
@media (min-height:880px) and (min-width:1280px){.lp-fit{zoom:1.08}}
@media (min-height:980px) and (min-width:1560px){.lp-fit{zoom:1.18}}
@media (min-height:1120px) and (min-width:1880px){.lp-fit{zoom:1.3}}
@media (min-height:1300px) and (min-width:2300px){.lp-fit{zoom:1.5}}
@media (max-width:960px){
  .lp-card:not(.lp-card-wide) .lp-field{height:50px}
  .lp-card:not(.lp-card-wide) .lp-eye{width:46px;height:46px}
  .lp-card:not(.lp-card-wide) .lp-btn{height:52px}
  .lp-card:not(.lp-card-wide) .lp-tab{height:42px}
  .lp-card:not(.lp-card-wide) .lp-h2{font-size:28px}
}
/* one window, never a scrollbar */
@media (max-height:820px){.lp-fit{zoom:.94}}
@media (max-height:740px){.lp-fit{zoom:.86}}
@media (max-height:660px){.lp-fit{zoom:.78}}
@media (max-height:580px){.lp-fit{zoom:.7}}
.lp-mhero{display:none}
/* narrow screens / phones: a red header (logo + features) and the card overlapping it */
@media (max-width:960px){
  .lp{flex-direction:column;justify-content:flex-start;align-items:stretch;padding:0;overflow-y:auto}
  .lp-mhero{display:block;position:relative;z-index:1;overflow:hidden;color:#fff;padding:18px 20px 62px;flex-shrink:0}
  .lp-mhero::after{content:"";position:absolute;width:300px;height:300px;right:-110px;top:-150px;border-radius:50%;border:1px dashed rgba(255,255,255,.2)}
  .lp-mhero-in{position:relative;max-width:580px;margin:0 auto;display:grid;gap:14px}
  .lp-mhero-logo{display:flex;align-items:center;gap:10px}
  .lp-tile-w{background:#fff;color:#7d0a0a}
  .lp-mhero-tag{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.78)}
  .lp-mchips{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .lp-mchip{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:8px 10px}
  .lp-mchip-i{width:26px;height:26px;border-radius:8px;background:#fff;color:#7d0a0a;display:flex;align-items:center;justify-content:center;flex-shrink:0}
  .bt-tiles{display:none!important}
  .lp-fit,.lp-fit.lp-tall{height:auto;justify-content:center;margin-top:-44px;padding:0 16px 16px;position:relative;z-index:1}
  .lp-card{flex:0 1 460px}
  .lp-card-wide{flex:0 1 580px}
  .lp-card .lp-logo{display:none}
}
@media (max-width:960px) and (max-height:720px){.lp-mchips{display:none}.lp-mhero{padding-bottom:58px}}
/* Create account on phones: a slim red band and the card starting higher, so every field fits */
@media (max-width:960px){
  .lp-mhero.is-signup{padding:12px 20px 44px}
  .lp-mhero.is-signup .lp-tile{width:34px;height:34px;border-radius:10px;font-size:19px}
  .lp-mhero.is-signup .lp-mhero-tag{display:none}
  .lp-fit.is-signup{margin-top:-34px}
}
@media (max-width:600px){.lp-fit.is-signup .lp-foot{display:none}}
@media (max-width:960px) and (max-height:720px){.lp-card-wide .lp-sub{display:none}.lp-fit.is-signup .lp-foot{display:none}}
@media (max-width:960px) and (max-height:700px){.lp-fit.is-signup{zoom:.74}}
@media (max-width:960px) and (max-height:580px){.lp-fit.is-signup{zoom:.66}}
@media (max-width:600px){.lp-grid2.lp-stack-m{grid-template-columns:minmax(0,1fr);gap:0}.lp-card-wide .lp-sub{display:none}.lp-card.lp-card-wide{padding:16px 20px}}
/* Create account on short screens: drop the logo row instead of making the text smaller */
@media (max-height:700px){.lp-card-wide .lp-logo{display:none}}
@media (max-width:520px){.lp-card{padding:24px 20px}}
@media (prefers-reduced-motion:reduce){.lp *{animation:none!important;transition:none!important}}
`;
