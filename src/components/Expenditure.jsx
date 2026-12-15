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
  const gap = avgTarget - est.gainTarget;           // + means targets sit above what +0.5 lb/wk needs
  const underLogged = avgTarget - est.intake > 300; // logged days run well under target
  const step = Math.max(-150, Math.min(150, -gap)); // move at most 150 kcal at a time
  const sign = n => (n > 0 ? "+" : n < 0 ? "−" : "");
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
          ["Trend", `${sign(est.rate)}${Math.abs(est.rate).toFixed(2)}`, "lb / week"],
          ["For +0.5", `${fmt(est.gainTarget)}`, "kcal / day"],
        ].map(([k, v, u]) => (
          <div key={k} style={{ flex: 1, padding: "10px 8px", borderRadius: 12, background: C.surface2, textAlign: "center" }}>
            <div style={{ fontSize: 12, color: C.textDim }}>{k}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: C.text, fontFamily: MONO, fontVariantNumeric: "tabular-nums", marginTop: 2 }}>{v}</div>
            <div style={{ fontSize: 12, color: C.textFaint }}>{u}</div>
          </div>
        ))}
      </div>
      <div style={{ ...dim, marginTop: 12 }}>
        Last {WINDOW_DAYS} days: {est.loggedDays} logged days, {est.weighIns} weigh-ins. Your targets average {fmt(avgTarget)} kcal.
        {Math.abs(gap) < 100 ? " They already match a +0.5 lb week." : ` That's ${fmt(Math.abs(gap))} ${gap > 0 ? "over" : "under"} what a +0.5 lb week needs.`}
      </div>
      {underLogged && (
        <div style={{ ...dim, marginTop: 8, color: C.textMid }}>
          Your logged days run {fmt(avgTarget - est.intake)} kcal under target. If meals go unlogged, this reads low, so use Close out day on those days. I won't suggest a cut until logging catches up. Days under {fmt(INCOMPLETE_BELOW)} kcal are skipped.
        </div>
      )}
      {Math.abs(gap) >= 100 && !(underLogged && step < 0) && (
        <button onClick={() => onNudge(step)}
          style={{ marginTop: 12, width: "100%", padding: "11px 12px", borderRadius: 12, background: STONE.primary, border: "none", color: C.ink, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: SANS }}>
          {step > 0 ? "Add" : "Take out"} {fmt(Math.abs(step))} kcal of carbs on both day types
        </button>
      )}
    </div>
  );
}
