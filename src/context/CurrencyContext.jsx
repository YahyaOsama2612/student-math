import { Fragment, createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/api";
import { chooseCurrency, detectZone, getList, setCurrencyList, setCurrent } from "../lib/currency";

/* Shows every price in the currency of the student's zone (see lib/currency.js): loads the currencies admin
   set up and picks the zone's one. There is no picker — the student can't choose another currency. */
const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [list, setList] = useState(getList);
  const code = useMemo(() => chooseCurrency(list), [list]);
  setCurrent(code); // before children render, so money() already uses it

  useEffect(() => {
    api.get("/api/user/currencies")
      .then((r) => {
        const next = r.data?.data?.currencies || [];
        if (next.length) { setCurrencyList(next); setList(next); }
      })
      .catch(() => {}); // keep the cached list / EGP
  }, []);

  const value = useMemo(() => ({ code, list, detected: detectZone() }), [code, list]);

  // keyed on the currency so every price re-renders when the student switches (a rare action)
  return (
    <CurrencyContext.Provider value={value}>
      <Fragment key={code}>{children}</Fragment>
      {import.meta.env.DEV && <DevZoneSwitch />}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext) || { code: "EGP", list: [], detected: {} };

/* Local testing only (npm run dev — not in the built site): see the store as a student in another country.
   Saves a time zone in localStorage ("dev:zone") and reloads; detectZone() uses it in dev builds only. */
const DEV_ZONES = [
  ["", "This device"],
  ["Africa/Cairo", "🇪🇬 Egypt"],
  ["America/New_York", "🇺🇸 USA"],
  ["Europe/Berlin", "🇩🇪 Germany"],
  ["Asia/Dubai", "🇦🇪 UAE"],
  ["Asia/Riyadh", "🇸🇦 Saudi"],
];
function DevZoneSwitch() {
  let now = "";
  try { now = localStorage.getItem("dev:zone") || ""; } catch { /* storage off */ }
  const set = (z) => {
    try { z ? localStorage.setItem("dev:zone", z) : localStorage.removeItem("dev:zone"); } catch { /* storage off */ }
    window.location.reload();
  };
  const d = detectZone();
  return (
    <div style={{ position: "fixed", left: 12, bottom: 12, zIndex: 9999, background: "#111827", color: "#fff", borderRadius: 12, padding: "6px 8px", fontSize: 12, display: "flex", alignItems: "center", gap: 6, boxShadow: "0 6px 20px rgba(0,0,0,.25)" }}>
      <span style={{ opacity: 0.7 }}>Test as</span>
      <select aria-label="Test as a student in" value={now} onChange={(e) => set(e.target.value)}
        style={{ background: "#1f2937", color: "#fff", border: "1px solid #374151", borderRadius: 8, padding: "2px 6px" }}>
        {DEV_ZONES.map(([z, l]) => <option key={z} value={z}>{l}</option>)}
      </select>
      <b style={{ color: d.country === "EG" ? "#86efac" : "#fca5a5" }}>{d.country === "EG" ? "Egypt · EGP" : `Abroad · ${d.country || "?"}`}</b>
    </div>
  );
}
