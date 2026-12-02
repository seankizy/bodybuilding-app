// Travel gym in kilograms (Sean, Dec 2, 2026: Europe and Mexico gyms use kg).
// Every weight is still STORED in lb, so PRs, volume, charts and backups never mix
// units. A session flagged with a kg location only DISPLAYS and ACCEPTS kg.
import { LOCATIONS } from "../program.js";

export const LB_PER_KG = 2.20462;
export const isKgLoc = loc => LOCATIONS[loc]?.unit === "kg";
export const unitFor = loc => (isKgLoc(loc) ? "kg" : "lb");

// lb -> kg, rounded to 0.1 kg and trimmed (22.5, 40, 22.7)
export function lbToKgStr(lb) {
  const n = parseFloat(lb);
  if (!(n > 0)) return lb == null ? "" : String(lb);
  return String(Math.round((n / LB_PER_KG) * 10) / 10);
}
// kg typed by Sean -> lb string stored on the set (3 decimals so it round-trips exactly)
export function kgToLbStr(kg) {
  const n = parseFloat(kg);
  if (isNaN(n)) return "";
  return String(Math.round(n * LB_PER_KG * 1000) / 1000);
}
// A stored lb weight as text for this location: "50" or "22.7"
export function fmtW(lb, loc) {
  return isKgLoc(loc) ? lbToKgStr(lb) : (lb == null ? "" : String(lb));
}
// Rewrites "135 lb", "135 lbs", "135lbs" inside coaching text to kg for kg locations.
export function unitText(text, loc) {
  if (!isKgLoc(loc) || typeof text !== "string") return text;
  return text.replace(/(\d+(?:\.\d+)?)\s?lbs?\b/g, (_, n) => `${lbToKgStr(n)} kg`);
}
