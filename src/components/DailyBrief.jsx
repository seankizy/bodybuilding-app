import { useState } from "react";
import { C, SANS, STONE } from "../theme.js";

export function DailyBrief({ brief, onClose }) {
  const label = { fontSize: 12, letterSpacing: 0.2, color: C.textDim, fontFamily: SANS, fontWeight: 600, marginBottom: 8 };
  const tile = { flex: 1, padding: "12px 10px", borderRadius: 12, background: C.surface2, textAlign: "center" };
  const big = { fontSize: 15, fontWeight: 600, color: C.text, fontFamily: SANS, lineHeight: 1.1 };
  const small = { fontSize: 12, color: C.textMid, fontFamily: SANS, marginTop: 4, lineHeight: 1.3 };
  const warnTint = C.warn;
  const { week, session, recovery, upcoming } = brief;
  const [details, setDetails] = useState(false);
  const [wIn, setWIn] = useState("");
  const [logged, setLogged] = useState(brief.weighIn);
  const submitWeight = () => {
    const v = parseFloat(String(wIn).replace(",", "."));
    if (isNaN(v) || v <= 0 || !brief.logWeight) return;
    const unit = brief.logWeight(v);
    setLogged({ weight: v, unit });
    setWIn("");
  };
  // Bold row: lift name left, the load big on the right, reps under it.
  const shortRow = (l, i, first) => {
    const sh = l.short || {};
    const tint = sh.dir === "up" ? C.warn : C.text;
    return (
      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, padding: "13px 0", borderTop: first ? "none" : "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: C.text, fontFamily: SANS, lineHeight: 1.25 }}>{l.name}</div>
          {l.hist?.length > 0 && (
            <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
              {l.hist.map((h, j) => <span key={j} style={{ color: j === l.hist.length - 1 ? C.text : C.textMid }}>{j ? " \u2192 " : ""}{h.w === "BW" ? "" : h.w + "\u00d7"}{h.r}</span>)}
            </div>
          )}
          {l.coach && <div style={{ fontSize: 12, color: C.textDim, fontFamily: SANS, marginTop: 3, lineHeight: 1.4 }}>{l.coach}</div>}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: tint, fontFamily: SANS, lineHeight: 1, fontVariantNumeric: "tabular-nums", letterSpacing: -0.5 }}>
            {sh.dir === "up" ? "\u2191 " : sh.dir === "down" ? "\u2193 " : ""}{sh.big}
          </div>
          {sh.sub && <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginTop: 4 }}>{sh.sub}</div>}
        </div>
      </div>
    );
  };
  const wt = week.weight;
  const dateLabel = new Date(brief.today + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const quoteText = typeof brief.quote === "string" ? brief.quote : brief.quote.q;
  const quoteBy = typeof brief.quote === "string" ? null : brief.quote.by;
  const shortDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const liftRow = (l, i, first) => (
    <div key={i} style={{ padding: "11px 0", borderTop: first ? "none" : "1px solid rgba(255,255,255,0.08)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: C.text, fontFamily: SANS, minWidth: 0 }}>{l.name}</div>
        {l.sets ? <div style={{ fontSize: 12, fontWeight: 600, color: C.text, fontFamily: SANS, flexShrink: 0 }}>{l.sets} x {l.reps}</div> : null}
      </div>
      <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginTop: 3 }}>
        {l.last ? `Last: ${l.last}${l.lastDate ? " (" + shortDate(l.lastDate) + ")" : ""}` : "No history yet"}
        {l.rest ? ` · Rest ${l.rest}` : ""}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: warnTint, fontFamily: SANS, marginTop: 3 }}>{l.target}</div>
      {l.cue && <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginTop: 3 }}>{l.cue}</div>}
      {l.pr && <div style={{ fontSize: 12, fontWeight: 600, color: C.text, fontFamily: SANS, marginTop: 3 }}>{l.pr}</div>}
      {l.plateau && <div style={{ fontSize: 12, color: C.warn, fontFamily: SANS, marginTop: 3, lineHeight: 1.4 }}>{l.plateau}</div>}
    </div>
  );
  const bullet = (lead, text) => (
    <div style={{ padding: "8px 0", fontSize: 12, color: C.textMid, fontFamily: SANS, lineHeight: 1.45 }}>
      <span style={{ fontWeight: 600, color: C.text }}>{lead}. </span>{text}
    </div>
  );
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "flex-end", zIndex: 300 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.sheet, width: "100%", maxHeight: "92vh", overflowY: "auto", borderRadius: "24px 24px 0 0", padding: "22px 18px 34px", boxSizing: "border-box" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.handle, margin: "0 auto 18px" }} />
        <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginBottom: 10 }}>{dateLabel}</div>
        {brief.logWeight && (
          <div style={{ padding: "12px 14px", borderRadius: 14, background: C.surface2, marginBottom: 16 }}>
            {logged ? (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, fontWeight: 600 }}>Morning weight logged</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: C.text, fontFamily: SANS }}>{logged.weight.toFixed(1)} {logged.unit || "lbs"}</div>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, fontWeight: 600, marginBottom: 8 }}>Morning weight</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input value={wIn} onChange={e => setWIn(e.target.value)} onKeyDown={e => { if (e.key === "Enter") submitWeight(); }}
                    inputMode="decimal" placeholder={wt.now != null ? wt.now.toFixed(1) : "lbs"}
                    style={{ flex: 1, minWidth: 0, padding: "12px 14px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.12)", background: C.surface3, color: C.text, fontSize: 16, fontFamily: SANS, outline: "none" }} />
                  <button onClick={submitWeight} style={{ padding: "0 20px", borderRadius: 12, border: "none", background: STONE.primary, color: C.ink, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: SANS }}>Log</button>
                </div>
              </>
            )}
          </div>
        )}
        <div style={{ fontSize: 15, fontWeight: 600, color: C.text, fontFamily: SANS, lineHeight: 1.3, marginBottom: 14 }}>{brief.headline}</div>
        <div style={{ padding: "12px 14px", borderRadius: 12, background: C.surface2, borderLeft: `3px solid ${warnTint}`, marginBottom: 22 }}>
          <div style={{ fontSize: 15, fontStyle: "italic", color: C.text, fontFamily: SANS, lineHeight: 1.45 }}>{quoteBy ? `"${quoteText}"` : quoteText}</div>
          {quoteBy && <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginTop: 6, letterSpacing: 0.2 }}>{quoteBy}</div>}
        </div>

        {session && (
          <>
            <div style={label}>Today's workout</div>
            <div style={{ padding: "14px 14px 4px", borderRadius: 14, background: C.surface2, marginBottom: 22 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: C.text, fontFamily: SANS }}>Day {session.day} · {session.title}</div>
              <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginTop: 4 }}>
                {session.totalSets} working sets · {session.muscles.join(", ")}
              </div>
              {session.isDeload && <div style={{ fontSize: 12, fontWeight: 600, color: warnTint, fontFamily: SANS, marginTop: 8 }}>Deload. Every lift below has its exact weight. RIR 3 to 4, nothing to failure.</div>}
              {session.overdue > 0 && <div style={{ fontSize: 12, fontWeight: 600, color: warnTint, fontFamily: SANS, marginTop: 8 }}>This session was due {session.overdue} day{session.overdue !== 1 ? "s" : ""} ago. Pick it up today.</div>}
              {session.coach && (
                <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 12, background: "rgba(255,255,255,0.04)", borderLeft: `3px solid ${warnTint}` }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: warnTint, fontFamily: SANS, marginBottom: 4 }}>Coach</div>
                  {session.coach.map((t, i) => <div key={i} style={{ fontSize: 13, color: C.text, fontFamily: SANS, lineHeight: 1.45, marginTop: i ? 4 : 0 }}>{t}</div>)}
                </div>
              )}
              <div style={{ marginTop: 6 }}>
                {session.exercises.map((l, i) => details ? liftRow(l, i, i === 0) : shortRow(l, i, i === 0))}
              </div>
              <button onClick={() => setDetails(d => !d)} style={{ width: "100%", padding: "10px 0 12px", background: "none", border: "none", color: C.textMid, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: SANS }}>
                {details ? "Hide details" : "Show details"}
              </button>
            </div>
          </>
        )}

        {recovery && (
          <>
            <div style={label}>{recovery.done ? "Session done, now recover" : "Active rest day"}</div>
            <div style={{ padding: "8px 14px", borderRadius: 14, background: C.surface2, marginBottom: 22 }}>
              {recovery.done
                ? bullet("Cool down", "Easy 10 minute walk and stretch what you trained.")
                : bullet("Move", "20 to 40 minutes of easy walking, bike or incline walk. Stay conversational.")}
              {!recovery.done && bullet("Mobility", "10 minutes: hip flexor stretch, glute bridges, dead bugs, upper back openers.")}
              {recovery.cal ? bullet("Fuel", `Hit ${recovery.done ? "your training day" : "your rest day"} target: ${recovery.cal.toLocaleString()} kcal and ${recovery.protein}g protein. Muscle is built on these days.`) : null}
              {bullet("Sleep", "Aim for 7.5 hours tonight.")}
            </div>
            {upcoming && (
              <>
                <div style={label}>{upcoming.when}</div>
                <div style={{ padding: "14px 14px 4px", borderRadius: 14, background: C.surface2, marginBottom: 22 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: C.text, fontFamily: SANS }}>
                    Day {upcoming.day} · {upcoming.title}{upcoming.isDeload ? " · Deload cycle" : ""}
                  </div>
                  <div style={{ marginTop: 4 }}>
                    {upcoming.lifts.map((l, i) => details ? liftRow({ ...l, sets: null, rest: null }, i, i === 0) : shortRow(l, i, i === 0))}
                  </div>
                  <button onClick={() => setDetails(d => !d)} style={{ width: "100%", padding: "10px 0 12px", background: "none", border: "none", color: C.textMid, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: SANS }}>
                    {details ? "Hide details" : "Show details"}
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {brief.nutrition && (
          <>
            <div style={label}>Deload nutrition</div>
            <div style={{ padding: "8px 14px", borderRadius: 14, background: C.surface2, marginBottom: 22 }}>
              {brief.nutrition.map((t, i) => (
                <div key={i} style={{ padding: "6px 0", fontSize: 12, color: i === 0 ? C.text : C.textMid, fontFamily: SANS, lineHeight: 1.45, fontWeight: i === 0 ? 600 : 400 }}>{t}</div>
              ))}
            </div>
          </>
        )}

        <div style={label}>Last 7 days</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
          <div style={tile}>
            <div style={big}>{week.sessions}<span style={{ fontSize: 15, color: C.textDim }}>/{week.sessionTarget}</span></div>
            <div style={small}>sessions</div>
          </div>
          <div style={tile}>
            <div style={big}>{week.fedDays}<span style={{ fontSize: 15, color: C.textDim }}>/7</span></div>
            <div style={small}>days at 90%+ of calories</div>
          </div>
          <div style={tile}>
            <div style={big}>{wt.now != null ? wt.now.toFixed(1) : "–"}</div>
            <div style={small}>{wt.now != null ? "avg lb" : "need 2+ weigh-ins"}</div>
          </div>
        </div>
        {wt.delta != null && (
          <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginBottom: 4 }}>
            Weight {wt.delta >= 0 ? "+" : ""}{wt.delta.toFixed(1)} lb vs the prior week. <span style={{ color: wt.status === "On pace" ? C.text : warnTint, fontWeight: 600 }}>{wt.status}</span> (goal +0.25 to +0.5 per week).
          </div>
        )}

        <button onClick={onClose} style={{ width: "100%", marginTop: 20, padding: "15px", borderRadius: 14, background: STONE.primary, border: "none", color: C.ink, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: SANS }}>
          {brief.kind === "train" ? "Let's go" : "Got it"}
        </button>
      </div>
    </div>
  );
}
