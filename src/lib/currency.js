// Two prices: local (EGP) for students in Egypt, global (USD) for everyone else.
// Where the student is comes from the device's time zone (detectZone). In Egypt every price is the EGP
// price, shown in EGP. Abroad the student never sees EGP: the USD price is shown in the currency of where
// they are, if admin set that currency up (Settings → Currency), else USD. There is no currency picker: the
// zone decides. A VPN doesn't change it (it changes the IP address, not the device's time zone).
// The backend is told the country and currency on every request (api.js) and charges the same.
//   planAmount(plan) → the plan's price in the student's unit (EGP in Egypt, USD abroad), for sums
//   price(n)         → shows such an amount (n from planAmount / pkgAmount)
//   money(n)         → shows an EGP amount (wallet) in the student's currency
import zoneData from "./zoneCurrency.json";

const LS_LIST = "currency:list";   // cached admin currencies, so the first paint is already right
const LS_PICK = "currency:pick";   // an old currency choice (the picker is gone) — cleared below
try { localStorage.removeItem(LS_PICK); } catch { /* storage off */ }

const read = (k, fallback) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off */ } };

/** Country (ISO) and currency of the device's time zone, e.g. { zone: "America/New_York", country: "US", currency: "USD" } */
export function detectZone() {
  let zone = "";
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* old browser */ }
  // local testing only (npm run dev): pretend to be in another time zone — never in the built site
  if (import.meta.env.DEV) { try { zone = localStorage.getItem("dev:zone") || zone; } catch { /* storage off */ } }
  const country = zoneData.zones[zone] || null;
  return { zone, country, currency: country ? zoneData.currencies[country] || null : null };
}

// ── module state (money() is a plain function used everywhere) ──
let list = read(LS_LIST, []);      // [{ code, symbol, name, rate, isBase }] rate = units per 1 base
let current = "EGP";

const rateOf = (code) => list.find((c) => c.code === code)?.rate;

/** Outside Egypt (or a place we can't tell): global USD prices, bank transfer only. */
export const isAbroad = () => detectZone().country !== "EG";
/** Sent to the backend as X-Country ("XX" = unknown → abroad). */
export const countryCode = () => detectZone().country || "XX";

/** The currency to show, from the zone only. Egypt: EGP. Abroad: their zone's currency if admin has it, else USD — never EGP. */
export function chooseCurrency(currencies = list) {
  if (!isAbroad()) return "EGP";
  const has = (c) => c && c !== "EGP" && currencies.some((x) => x.code === c);
  const { currency } = detectZone();
  if (has(currency)) return currency;              // e.g. USA → USD, UAE → AED
  return "USD";                                    // a currency admin hasn't added, or a place we can't tell
}

export function setCurrencyList(next) {
  list = Array.isArray(next) ? next : [];
  write(LS_LIST, list);
}
export function setCurrent(code) { current = code; }
export function getCurrent() { return current; }
export function getList() { return list; }

/** EGP → the shown currency (null if rates are missing). */
export function convert(egpAmount, to = current) {
  const n = Number(egpAmount) || 0;
  if (to === "EGP") return n;
  const egpRate = rateOf("EGP"), toRate = rateOf(to);
  if (!egpRate || !toRate) return null;
  return (n / egpRate) * toRate;
}

const fmt = (n, code) => {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: code, currencyDisplay: "narrowSymbol", maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  } catch {
    return `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${code}`;
  }
};

/** Exact EGP — for amounts the student pays or holds (transfers, wallet). 1200 → "1,200 EGP" */
export const egp = (n) => `${(Number(n) || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })} EGP`;

/** A price in the student's currency. 1200 EGP → "$22.13" (or "1,200 EGP" for EGP / missing rates). */
export function money(egpAmount) {
  if (current === "EGP") return egp(egpAmount);
  const v = convert(egpAmount);
  return v == null ? egp(egpAmount) : fmt(v, current);
}

/** USD → the shown currency (null if rates are missing). */
export function convertUsd(usdAmount, to = current) {
  const n = Number(usdAmount) || 0;
  if (to === "USD") return n;
  const usdRate = rateOf("USD"), toRate = rateOf(to);
  if (!usdRate || !toRate) return null;
  return (n / usdRate) * toRate;
}

/** A plan's price in the student's unit: EGP in Egypt, USD abroad. which = "total" (after discount) | "list". */
export function planAmount(plan, which = "total") {
  if (!plan) return 0;
  const abroad = isAbroad();
  const v = which === "list" ? (abroad ? plan.priceUsd : plan.priceEgp) : (abroad ? plan.totalPriceUsd : plan.totalPriceEgp);
  return parseFloat(v) || 0;
}
/** Abroad, a plan with an EGP price but no USD price yet can't be bought. */
export const planUsable = (plan) => !!plan && (!isAbroad() || planAmount(plan) > 0 || !(parseFloat(plan.totalPriceEgp) > 0));
/** The plans the student can buy where they are. */
export const usablePlans = (plans) => (plans || []).filter(planUsable);

/** A package's price (or its answers add-on) in the student's unit. */
export const pkgAmount = (pkg, addon = false) =>
  parseFloat(isAbroad() ? (addon ? pkg?.answersPriceUsd : pkg?.priceUsd) : (addon ? pkg?.answersPrice : pkg?.price)) || 0;
export const pkgUsable = (pkg) => !!pkg && (!isAbroad() || pkgAmount(pkg) > 0 || !(parseFloat(pkg.price) > 0));

/** Shows an amount in the student's unit (planAmount / pkgAmount): "1,200 EGP" in Egypt, "$22" / "€20.50" abroad. */
export function price(amount) {
  if (!isAbroad()) return egp(amount);
  const n = Number(amount) || 0;
  const v = convertUsd(n);
  return v == null ? fmt(n, "USD") : fmt(v, current);
}

/** Price + what is actually paid: "$22.13 (1,200 EGP)" — or just "1,200 EGP" in Egypt. */
export function moneyBoth(egpAmount) {
  return current === "EGP" || convert(egpAmount) == null ? egp(egpAmount) : `${money(egpAmount)} (${egp(egpAmount)})`;
}

/** The default plan among the ones the student can buy where they are. */
export function getDefaultPlan(plans) {
  const list = usablePlans(plans);
  return list.find((p) => p.isDefault) || list[0] || null;
}

/** A recorded payment: in the currency the student paid in (abroad), else EGP. */
export function paid(amount, currency, currencyAmount) {
  if (currency && currency !== "EGP" && currencyAmount != null && currencyAmount !== "") return fmt(Number(currencyAmount) || 0, currency);
  return egp(amount);
}

/**
 * The amount to transfer with a payment method: abroad, in the bank account's currency when the method has one
 * (e.g. "$20.00" to a USD account, even if prices are shown in EUR); otherwise as price() shows it.
 * The backend records the same amount (utils/region.ts abroadAmounts).
 */
export function transferAmount(amount, method) {
  const acc = String(method?.accountCurrency || "").toUpperCase();
  if (!isAbroad() || !acc || acc === "EGP") return isAbroad() ? price(amount) : egp(amount);
  const v = convertUsd(amount, acc);
  return v == null ? fmt(Number(amount) || 0, "USD") : fmt(Math.round(v * 100) / 100, acc);
}
