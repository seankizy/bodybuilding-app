import { C, SANS, MONO, HERO, shadow, STONE } from "../theme.js";
import { MIN_LOGGED_DAYS, MIN_WEIGH_INS, WINDOW_DAYS, INCOMPLETE_BELOW } from "../lib/expenditure.js";

const fmt = n => Math.round(n).toLocaleString("en-US");

// Small line of the estimate over the last month.
function Spark({ pts }) {
  if (pts.length < 2) return null;
  const W = 300, H = 54, pad = 4;
  const vals = pts.map(p => p.tdee);
  const lo = Math.min(...vals) - 40, hi = Math.max(...vals) + 40;
  const x = i => pad + (i / (pts.length - 1)) * (W - pad * 2);
  const y = v => H - pad - ((v - lo) / (hi - lo)) * (H - pad * 2);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.tdee).toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ display: "block", marginTop: 12 }}>
      <path d={d} fill="none" stroke={C.success} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(pts.length - 1)} cy={y(last.tdee)} r="3.5" fill={C.text} />
    </svg>
  );
}

export function ExpenditureCard({ est, history, avgTarget, onNudge }) {
  const card = { margin: "10px 18px", padding: "16px", borderRadius: 18, background: C.surface, border: C.cardBorder, boxShadow: shadow, fontFamily: SANS };
  const label = { fontSize: 12, fontWeight: 600, color: C.text };
  const dim = { fontSize: 12, color: C.textDim, lineHeight: 1.5 };
  if (est.tdee == null) {
    return (
      <div style={card}>
        <div style={label}>Expenditure</div>
        <div style={{ ...dim, marginTop: 6 }}>
          Learning your real burn. It needs {MIN_LOGGED_DAYS} logged days and {MIN_WEIGH_INS} weigh-ins in the last {WINDOW_DAYS} days.
          You have {est.loggedDays} and {est.weighIns}.
        </div>
      </div>
    );
  }
  // The scale is the truth: decide from the weight trend, not from logged calories,
  // so imperfect logging never pushes a wrong change (Sean, Dec 15, 2026).
  const r = est.rate;
  const gapLog = avgTarget - est.intake;          // how far logged days run under target
  const verdict = r < 0.25 ? "add" : r > 0.75 ? "cut" : "hold";
  const step = verdict === "add" ? 150 : verdict === "cut" ? -150 : 0;
  const rateTxt = `${r >= 0 ? "+" : "-"}${Math.abs(r).toFixed(2)} lb a week`;
  let real;
  if (verdict === "hold") {
    real = `You're gaining ${rateTxt}, right in the +0.5 zone. What you're actually eating is working, so keep eating like this.`;
    if (gapLog > 200) real += ` You log about ${fmt(gapLog)} kcal under your targets and still hit pace, so some meals go unlogged or your targets are higher than you need. Either way, the scale says keep going.`;
  } else if (verdict === "add") {
    real = `You're gaining ${rateTxt}, under the +0.5 goal. Eat about 150 kcal more a day.`;
    if (gapLog > 200) real += ` Easiest win: you log about ${fmt(gapLog)} under target, so hitting your current numbers may be enough.`;
  } else {
    real = `You're gaining ${rateTxt}, faster than +0.5, so more of it is likely fat. Eat about 150 kcal less a day.`;
  }
  return (
    <div style={card}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={label}>Expenditure</span>
        <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          <span style={{ ...HERO, color: C.text }}>{fmt(est.tdee)}</span>
          <span style={{ fontSize: 12, color: C.textDim }}> kcal/day</span>
        </span>
      </div>
      <Spark pts={history} />
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        {[
          ["Ate", `${fmt(est.intake)}`, "avg kcal"],
          ["Trend", `${est.rate >= 0 ? "+" : "-"}${Math.abs(est.rate).toFixed(2)}`, "lb / week"],
          ["For +0.5", `${fmt(est.gainTarget)}`, "kcal / day"],
        ].map(([k, v, u]) => (
          <div key={k} style={{ flex: 1, padding: "10px 8px", borderRadius: 12, background: C.surface2, textAlign: "center" }}>
            <div style={{ fontSize: 12, color: C.textDim }}>{k}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: C.text, fontFamily: MONO, fontVariantNumeric: "tabular-nums", marginTop: 2 }}>{v}</div>
            <div style={{ fontSize: 12, color: C.textFaint }}>{u}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 15, color: C.text, lineHeight: 1.45, marginTop: 12 }}>{real}</div>
      <div style={{ ...dim, marginTop: 8 }}>
        Last {WINDOW_DAYS} days: {est.loggedDays} logged days, {est.weighIns} weigh-ins. Your weight trend decides this, so a missed log can't steer it wrong. Days under {fmt(INCOMPLETE_BELOW)} kcal are skipped.
      </div>
      {step !== 0 && (
        <button onClick={() => onNudge(step)}
          style={{ marginTop: 12, width: "100%", padding: "11px 12px", borderRadius: 12, background: STONE.primary, border: "none", color: C.ink, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: SANS }}>
          {step > 0 ? "Add" : "Take out"} 150 kcal of carbs on both day types
        </button>
      )}
    </div>
  );
}
