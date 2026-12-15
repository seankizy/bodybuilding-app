import { addDays, daysBetween } from "./checkins.js";

// ── EXPENDITURE (Dec 15, 2026) ──────────────────────────────────────────────
// MacroFactor-style estimate of how many calories Sean actually burns a day,
// worked out from his own logs instead of a formula:
//   expenditure = average logged intake - (change in trend weight x 3,500) / days
// Trend weight smooths the daily scale noise (water, salt, carbs) with an
// exponentially weighted average, so one heavy morning doesn't swing it.
export const KCAL_PER_LB = 3500;
export const WINDOW_DAYS = 28;
export const MIN_LOGGED_DAYS = 14;
export const MIN_WEIGH_INS = 8;
// Days logged under this are treated as incomplete and left out of the intake average.
export const INCOMPLETE_BELOW = 1000;
const SMOOTH = 0.1;
// Coach target: about +0.5 lb a week, roughly 250 kcal a day over expenditure.
export const GAIN_LB_PER_WEEK = 0.5;

function toLb(w) {
  const v = parseFloat(w.weight);
  if (isNaN(v)) return null;
  // A few old entries say kg but hold pound values (e.g. 191.2 "kg"); treat those as lb.
  if (w.unit === "kg" && v < 140) return v * 2.20462;
  return v;
}

// Daily trend weight from the first weigh-in through `end`, carrying forward on days
// without a weigh-in. Returns a map of date -> lb.
export function trendWeights(weightLog, end) {
  const byDate = {};
  (weightLog ?? []).forEach(w => { const lb = toLb(w); if (lb != null && w.date) byDate[w.date] = lb; });
  const dates = Object.keys(byDate).sort();
  const out = {};
  if (!dates.length) return out;
  let t = null;
  for (let d = dates[0]; d <= end; d = addDays(d, 1)) {
    if (byDate[d] != null) t = t == null ? byDate[d] : t + SMOOTH * (byDate[d] - t);
    out[d] = t;
  }
  return out;
}

function dayCals(day) {
  return (day?.entries ?? []).reduce((s, e) => s + (parseFloat(e.cal) || 0), 0);
}

// Estimate for the window ending on `end` (use yesterday: today isn't finished).
export function estimateExpenditure(macros, weightLog, end, trend = null) {
  const T = trend ?? trendWeights(weightLog, end);
  const start = addDays(end, -(WINDOW_DAYS - 1));
  const cals = [];
  let weighIns = 0;
  const logged = new Set((weightLog ?? []).map(w => w.date));
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const c = dayCals(macros?.[d]);
    if (c >= INCOMPLETE_BELOW) cals.push(c);
    if (logged.has(d)) weighIns++;
  }
  const from = T[addDays(start, -1)];
  const to = T[end];
  const base = { loggedDays: cals.length, weighIns, windowDays: WINDOW_DAYS };
  if (cals.length < MIN_LOGGED_DAYS || weighIns < MIN_WEIGH_INS || from == null || to == null) {
    return { ...base, tdee: null };
  }
  const intake = cals.reduce((s, n) => s + n, 0) / cals.length;
  const lbPerDay = (to - from) / WINDOW_DAYS;
  const tdee = intake - lbPerDay * KCAL_PER_LB;
  return {
    ...base,
    tdee: Math.round(tdee / 10) * 10,
    intake: Math.round(intake),
    rate: lbPerDay * 7,
    trendNow: to,
    gainTarget: Math.round((tdee + (GAIN_LB_PER_WEEK * KCAL_PER_LB) / 7) / 10) * 10,
  };
}

// The estimate as it stood on each of the last `days` days, for the small chart.
export function expenditureHistory(macros, weightLog, end, days = 30) {
  const T = trendWeights(weightLog, end);
  const pts = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = addDays(end, -i);
    const e = estimateExpenditure(macros, weightLog, d, T);
    if (e.tdee != null) pts.push({ date: d, tdee: e.tdee });
  }
  return pts;
}

// Average daily target over the window, weighting training and rest days as they fell.
export function averageTarget(macros, targets, end, macroCals) {
  const start = addDays(end, -(WINDOW_DAYS - 1));
  let train = 0, n = 0;
  for (let d = start; d <= end; d = addDays(d, 1)) {
    n++;
    if (macros?.[d]?.dayType === "training") train++;
  }
  const kt = macroCals(targets.training.p, targets.training.c, targets.training.f);
  const kr = macroCals(targets.rest.p, targets.rest.c, targets.rest.f);
  return Math.round((kt * train + kr * (n - train)) / n);
}

export { daysBetween };
