import { BarChart3, Camera, ChevronRight, ClipboardList, Database, Dumbbell, MoreHorizontal, Scale, TrendingUp, Utensils, X } from "../icons.jsx";
import { C, LAKE, SANS, STONE, INK } from "../theme.js";
import { fmtDate, todayStr } from "../lib/utils.js";
import { useKeyboardOpen } from "../lib/viewport.js";
import { buildLabel } from "../lib/buildInfo.js";

export function MoreMenu({ open, onClose, onSelect }) {
  if (!open) return null;
  const items = [
    { id: "volume", label: "Volume", Icon: BarChart3, desc: "Sets per muscle vs MEV/MAV/MRV" },
    { id: "progress", label: "Progress", Icon: TrendingUp, desc: "Consistency, lifts, PRs, balance" },
    { id: "machines", label: "Machines", Icon: Dumbbell, desc: "Photos and starting weights by gym" },
    { id: "photos", label: "Progress Photos", Icon: Camera, desc: "Compare two dates side by side" },
    { id: "data", label: "Data & Backup", Icon: Database, desc: "Export, import, session history" },
  ];
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "flex-end", zIndex: 100 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.sheet, width: "100%", borderRadius: "24px 24px 0 0", padding: "10px 18px 40px", boxSizing: "border-box", maxWidth: 430, margin: "0 auto" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.line, margin: "0 auto 18px" }} />
        {items.map(item => (
          <button key={item.id} onClick={() => onSelect(item.id)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 4px",
            background: "none", border: "none", cursor: "pointer", textAlign: "left",
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: C.surface2, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <item.Icon size={19} color={C.text} strokeWidth={1.8} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: C.text, fontFamily: SANS }}>{item.label}</div>
              <div style={{ fontSize: 12, color: C.textDim, fontFamily: SANS, marginTop: 1 }}>{item.desc}</div>
            </div>
            <ChevronRight size={18} color={C.textDim} strokeWidth={2} />
          </button>
        ))}
        <div style={{ fontSize: 11, color: C.textDim, fontFamily: SANS, textAlign: "center", marginTop: 14, letterSpacing: 0.2 }}>{buildLabel()}</div>
      </div>
    </div>
  );
}

export function ResumeBar({ session, onResume, onDismiss }) {
  const keyboardOpen = useKeyboardOpen();
  if (!session || keyboardOpen) return null;
  const mvTotal = session.movements.length;
  const mvDone = session.movements.filter(m => m.doneAt).length;
  const isToday = session.date === todayStr();
  const dateLabel = isToday ? "" : ` · ${fmtDate(session.date)}`;
  return (
    <div style={{
      position: "fixed", bottom: "auto", top: "calc(var(--app-h, 100vh) + var(--vv-shift, 0px) - 72px - max(0px, env(safe-area-inset-bottom) - 28px))", transform: "translateY(-100%)", left: 0, right: 0, margin: "0 auto",
      width: "calc(100% - 36px)", maxWidth: 394,
      background: C.sheet, border: C.cardBorder,
      borderRadius: 16, padding: "11px 16px",
      display: "flex", alignItems: "center", gap: 12,
      zIndex: 49,
      boxShadow: `0 4px 24px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)`,
    }}>
      <div onClick={onResume} style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 0, cursor: "pointer" }}>
        {/* Animated pulse dot */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: STONE.carrara }} />
          <div style={{ position: "absolute", inset: -3, borderRadius: "50%", border: `1.5px solid ${LAKE.sky}55`, animation: "pulse 2s infinite" }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: LAKE.sky, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {session.customTitle || "Session in progress"}{dateLabel}
          </div>
          <div style={{ fontSize: 12, color: C.textMid, fontFamily: SANS, marginTop: 1 }}>
            {mvDone}/{mvTotal} movements done · tap to resume
          </div>
        </div>
        <div style={{ fontSize: 15, color: LAKE.sky, flexShrink: 0 }}>›</div>
      </div>
      <button onClick={(e) => { e.stopPropagation(); if (window.confirm("Dismiss this in-progress session? It stays in your history — this just stops the reminder.")) onDismiss(); }}
        style={{ width: 26, height: 26, borderRadius: 8, background: C.surface3, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <X size={13} color={C.textMid} strokeWidth={2.5} />
      </button>
    </div>
  );
}

export function BottomNav({ tab, setTab, onOpenMenu }) {
  // Hidden while typing. Pinned from the top of the screen at the full app height
  // (--app-h) rather than bottom:0, because iOS can leave the layout viewport
  // short after the keyboard closes and a bottom:0 bar then floats mid-screen.
  const keyboardOpen = useKeyboardOpen();
  if (keyboardOpen) return null;
  const tabs = [
    { id: "journal", label: "Journal", Icon: ClipboardList },
    { id: "macros", label: "Macros", Icon: Utensils },
    { id: "weight", label: "Weight", Icon: Scale },
  ];
  return (
    <div style={{ position: "fixed", bottom: "auto", top: "calc(var(--app-h, 100vh) + var(--vv-shift, 0px))", transform: "translateY(-100%)", left: 0, right: 0, margin: "0 auto", width: "100%", maxWidth: 430, background: "rgba(8,8,8,0.88)", borderTop: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", display: "flex", padding: "12px 0 max(28px, env(safe-area-inset-bottom))", zIndex: 50 }}>
      {tabs.map(t => {
        const active = tab === t.id;
        return (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, background: "none", border: "none", cursor: "pointer", padding: "6px 0", transition: "transform 0.15s", transform: active ? "translateY(-1px)" : "none" }}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 30, borderRadius: 10, background: active ? STONE.carrara : "transparent", boxShadow: active ? "inset 0 0 0 1px rgba(255,255,255,0.3)" : "none" }}><t.Icon size={22} strokeWidth={active ? 2.2 : 1.8} color={active ? INK.stone : C.textFaint} /></span>
            <span style={{ fontSize: 12, letterSpacing: 0.3, fontFamily: SANS, color: active ? C.text : C.textFaint, fontWeight: 500 }}>{t.label}</span>
          </button>
        );
      })}
      <button onClick={onOpenMenu} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, background: "none", border: "none", cursor: "pointer", padding: "6px 0" }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 30 }}><MoreHorizontal size={22} strokeWidth={1.8} color={C.textFaint} /></span>
        <span style={{ fontSize: 12, letterSpacing: 0.3, fontFamily: SANS, color: C.textFaint, fontWeight: 500 }}>More</span>
      </button>
    </div>
  );
}
