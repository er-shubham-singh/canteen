import React, { useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { api } from "../../config/api";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const inputBase = "w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm outline-none transition-all duration-200 focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-100";
const labelBase = "block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1.5";

// ─── Constants ────────────────────────────────────────────────────────────────
const CATEGORIES = ["All", "Officers", "JCO", "OR", "Family"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEKDAY_FULL = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
const CATEGORY_BADGE = {
  All: "bg-gray-100 text-gray-600 border-gray-200",
  Officers: "bg-blue-50 text-blue-700 border-blue-200",
  JCO: "bg-purple-50 text-purple-700 border-purple-200",
  OR: "bg-green-50 text-green-700 border-green-200",
  Family: "bg-pink-50 text-pink-700 border-pink-200",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const to12h = (t) => {
  if (!t) return "—";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${m.toString().padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
const formatDay = (d) => {
  if (!d) return null;
  try { return new Date(d + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }); }
  catch { return d; }
};
const daysBetween = (s, e) => {
  if (!s || !e) return 0;
  return Math.max(0, Math.round((new Date(e) - new Date(s)) / 86400000) + 1);
};
const newBreak = () => ({ id: Date.now() + Math.random(), from: "", to: "" });
const defaultDayConfig = () => ({
  sameAsBase: true, closed: false,
  startTime: "", endTime: "", capacity: "", category: "All", preReserved: "",
  breaks: [],
});

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ic = {
  cal:    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
  clock:  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  people: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  tag:    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>,
  lock:   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>,
  coffee: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3" /></svg>,
  plus:   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>,
  trash:  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
  check:  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
  chevron:<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>,
  warning:<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
  eye:    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>,
};

// ─── Reusable Atoms ───────────────────────────────────────────────────────────
const StyledCheckbox = ({ checked, onChange, label, sublabel }) => (
  <label className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all duration-150 w-full ${
    checked ? "bg-red-50 border-red-300 text-red-700" : "bg-gray-50 border-gray-200 text-gray-600 hover:border-red-200"
  }`}>
    <input type="checkbox" checked={checked} onChange={onChange} className="hidden" />
    <span className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${checked ? "bg-red-600 border-red-600" : "border-gray-300"}`}>
      {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
    </span>
    <div>
      <span className="text-sm font-semibold">{label}</span>
      {sublabel && <p className="text-[10px] text-gray-400 font-medium mt-0.5">{sublabel}</p>}
    </div>
  </label>
);

const SectionCard = ({ title, icon, badge, children, accent }) => (
  <div className={`rounded-2xl border overflow-hidden shadow-sm ${accent ? "border-red-200" : "border-gray-100"}`}>
    <div className={`flex items-center gap-2.5 px-5 py-3.5 border-b ${accent ? "bg-red-50 border-red-100" : "bg-gray-50 border-gray-100"}`}>
      <span className={accent ? "text-red-500" : "text-gray-400"}>{icon}</span>
      <span className={`text-xs font-black uppercase tracking-widest flex-1 ${accent ? "text-red-600" : "text-gray-500"}`}>{title}</span>
      {badge && <span className="text-[9px] font-black uppercase tracking-wider bg-red-100 text-red-600 px-2 py-0.5 rounded-full">{badge}</span>}
    </div>
    <div className="p-5 space-y-4 bg-white">{children}</div>
  </div>
);

// ─── Break Time Row ───────────────────────────────────────────────────────────
const BreakRow = ({ brk, onChange, onRemove }) => (
  <div className="flex items-end gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3">
    <span className="text-amber-500 flex-shrink-0 mb-2">{Ic.coffee}</span>
    <div className="flex-1 grid grid-cols-2 gap-2">
      <div>
        <label className={`${labelBase} text-amber-600`}>Break From</label>
        <input type="time" value={brk.from} onChange={e => onChange("from", e.target.value)}
          className="w-full px-3 py-2.5 rounded-lg border border-amber-200 bg-white text-gray-800 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100" />
        {brk.from && <p className="text-[10px] text-amber-600 font-bold mt-0.5">{to12h(brk.from)}</p>}
      </div>
      <div>
        <label className={`${labelBase} text-amber-600`}>Break To</label>
        <input type="time" value={brk.to} onChange={e => onChange("to", e.target.value)}
          className="w-full px-3 py-2.5 rounded-lg border border-amber-200 bg-white text-gray-800 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100" />
        {brk.to && <p className="text-[10px] text-amber-600 font-bold mt-0.5">{to12h(brk.to)}</p>}
      </div>
    </div>
    <button type="button" onClick={onRemove}
      className="p-2 rounded-lg text-amber-400 hover:text-red-500 hover:bg-red-50 transition-all flex-shrink-0 mb-1">
      {Ic.trash}
    </button>
  </div>
);

// ─── Slot Config Fields ───────────────────────────────────────────────────────
const SlotFields = ({ config, onChange, onAddBreak, onRemoveBreak, onBreakChange, compact = false }) => (
  <div className="space-y-3">
    <div className={`grid gap-3 ${compact ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-1 sm:grid-cols-2"}`}>
      <div>
        <label className={labelBase}>Start Time</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{Ic.clock}</span>
          <input type="time" value={config.startTime} onChange={e => onChange("startTime", e.target.value)}
            className={`${inputBase} pl-10`} />
        </div>
        {config.startTime && <p className="text-[10px] text-red-500 font-bold mt-0.5">{to12h(config.startTime)}</p>}
      </div>
      <div>
        <label className={labelBase}>End Time</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{Ic.clock}</span>
          <input type="time" value={config.endTime} onChange={e => onChange("endTime", e.target.value)}
            className={`${inputBase} pl-10`} />
        </div>
        {config.endTime && <p className="text-[10px] text-red-500 font-bold mt-0.5">{to12h(config.endTime)}</p>}
      </div>
      <div>
        <label className={labelBase}>Capacity</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{Ic.people}</span>
          <input type="number" placeholder="e.g. 50" value={config.capacity} onChange={e => onChange("capacity", e.target.value)}
            min="1" className={`${inputBase} pl-10`} />
        </div>
      </div>
      <div>
        <label className={labelBase}>Pre-Reserved</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{Ic.lock}</span>
          <input type="number" placeholder="e.g. 5" value={config.preReserved} onChange={e => onChange("preReserved", e.target.value)}
            min="0" className={`${inputBase} pl-10`} />
        </div>
      </div>
    </div>

    <div className={`grid gap-3 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
      <div>
        <label className={labelBase}>Category</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{Ic.tag}</span>
          <select value={config.category} onChange={e => onChange("category", e.target.value)}
            className={`${inputBase} pl-10 appearance-none cursor-pointer`}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
    </div>

    {/* Break windows */}
    <div className="space-y-2">
      {config.breaks.map((brk, i) => (
        <BreakRow key={brk.id} brk={brk}
          onChange={(f, v) => onBreakChange(i, f, v)}
          onRemove={() => onRemoveBreak(i)} />
      ))}
      <button type="button" onClick={onAddBreak}
        className="flex items-center gap-2 text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 border border-dashed border-amber-300 hover:border-amber-400 px-3 py-2 rounded-xl text-xs font-bold transition-all">
        {Ic.plus}<span>Add Break Window</span>
        <span className="text-[10px] text-amber-400 font-normal">(optional)</span>
      </button>
    </div>
  </div>
);

// ─── Day Override Card ────────────────────────────────────────────────────────
const DayOverrideCard = ({ day, config, baseTemplate, onUpdate }) => {
  const [open, setOpen] = useState(false);

  const handleChange = (field, value) => onUpdate(day, { ...config, [field]: value });

  const handleBreakChange = (i, field, value) => {
    const breaks = [...config.breaks];
    breaks[i] = { ...breaks[i], [field]: value };
    onUpdate(day, { ...config, breaks });
  };

  const addBreak = () => onUpdate(day, { ...config, breaks: [...config.breaks, newBreak()] });
  const removeBreak = (i) => onUpdate(day, { ...config, breaks: config.breaks.filter((_, idx) => idx !== i) });

  const applyHalfDay = () => {
    onUpdate(day, { ...config, sameAsBase: false, closed: false, startTime: "09:00", endTime: "13:00" });
    setOpen(true);
  };

  const isWeekend = day === "Sat" || day === "Sun";
  const effectiveConfig = config.sameAsBase ? baseTemplate : config;

  let statusBadge = null;
  if (config.closed) statusBadge = { label: "Closed", cls: "bg-red-100 text-red-600 border-red-200" };
  else if (!config.sameAsBase) statusBadge = { label: "Custom", cls: "bg-amber-100 text-amber-700 border-amber-200" };
  else statusBadge = { label: "Same as Base", cls: "bg-green-50 text-green-700 border-green-200" };

  return (
    <div className={`rounded-2xl border overflow-hidden shadow-sm transition-all duration-200 ${
      config.closed ? "border-red-200 opacity-70" : config.sameAsBase ? "border-gray-100" : "border-amber-200"
    }`}>
      <div className={`h-1 ${config.closed ? "bg-red-400" : config.sameAsBase ? "bg-gradient-to-r from-green-400 to-emerald-400" : "bg-gradient-to-r from-amber-400 to-orange-400"}`} />

      {/* Card header */}
      <div className={`flex items-center gap-3 px-4 py-3 ${config.closed ? "bg-red-50" : config.sameAsBase ? "bg-gray-50" : "bg-amber-50"}`}>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0 ${
          config.closed ? "bg-red-100 text-red-500" : isWeekend ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"
        }`}>
          {day.slice(0, 2)}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-black text-gray-800">{WEEKDAY_FULL[day]}</p>
          {!config.closed && (
            <p className="text-[10px] text-gray-400 font-medium">
              {effectiveConfig.startTime && effectiveConfig.endTime
                ? `${to12h(effectiveConfig.startTime)} – ${to12h(effectiveConfig.endTime)}`
                : "Time not set"}
              {effectiveConfig.capacity ? ` · ${effectiveConfig.capacity} seats` : ""}
              {effectiveConfig.breaks?.length > 0 ? ` · ${effectiveConfig.breaks.length} break(s)` : ""}
            </p>
          )}
          {config.closed && <p className="text-[10px] text-red-400 font-bold">No slots on this weekday</p>}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${statusBadge.cls}`}>
            {statusBadge.label}
          </span>

          {/* Quick actions */}
          {!config.closed && (
            <button type="button" onClick={applyHalfDay} title="Set half day (9am–1pm)"
              className="text-[10px] font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2 py-0.5 rounded-full transition-all">
              Half Day
            </button>
          )}

          <button type="button" onClick={() => setOpen(p => !p)}
            className={`p-1.5 rounded-lg transition-all ${open ? "text-red-500 bg-red-50" : "text-gray-400 hover:text-gray-600"}`}>
            <span className={`block transition-transform duration-200 ${open ? "rotate-180" : ""}`}>{Ic.chevron}</span>
          </button>
        </div>
      </div>

      {/* Expanded controls */}
      {open && (
        <div className="px-5 pb-5 pt-4 bg-white space-y-4 border-t border-gray-100">

          {/* Toggle controls */}
          <div className="flex flex-wrap gap-2">
            <StyledCheckbox
              checked={config.sameAsBase}
              onChange={e => onUpdate(day, { ...config, sameAsBase: e.target.checked, closed: false })}
              label="Same as base template"
              sublabel="Use the default schedule for this day"
            />
            <label className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all duration-150 flex-1 min-w-[180px] ${
              config.closed ? "bg-red-50 border-red-300 text-red-700" : "bg-gray-50 border-gray-200 text-gray-600 hover:border-red-200"
            }`}>
              <input type="checkbox" checked={config.closed}
                onChange={e => onUpdate(day, { ...config, closed: e.target.checked, sameAsBase: false })} className="hidden" />
              <span className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${config.closed ? "bg-red-600 border-red-600" : "border-gray-300"}`}>
                {config.closed && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </span>
              <div>
                <span className="text-sm font-semibold">Closed</span>
                <p className="text-[10px] text-gray-400 font-medium mt-0.5">No slots on this weekday</p>
              </div>
            </label>
          </div>

          {/* Custom fields */}
          {!config.sameAsBase && !config.closed && (
            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4">
              <p className="text-xs font-black uppercase tracking-widest text-amber-600 mb-3">Custom Schedule for {WEEKDAY_FULL[day]}</p>
              <SlotFields
                config={config}
                onChange={handleChange}
                onAddBreak={addBreak}
                onRemoveBreak={removeBreak}
                onBreakChange={handleBreakChange}
                compact
              />
            </div>
          )}

          {/* Show base preview when sameAsBase */}
          {config.sameAsBase && !config.closed && (
            <div className="bg-green-50 border border-green-100 rounded-xl p-4">
              <p className="text-xs font-black uppercase tracking-widest text-green-600 mb-2">Inheriting Base Template</p>
              <div className="flex flex-wrap gap-2 text-xs font-semibold text-gray-600">
                <span className="bg-white border border-gray-200 px-2.5 py-1 rounded-lg">{to12h(baseTemplate.startTime)} – {to12h(baseTemplate.endTime)}</span>
                <span className="bg-white border border-gray-200 px-2.5 py-1 rounded-lg">{baseTemplate.capacity || "—"} seats</span>
                <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase ${CATEGORY_BADGE[baseTemplate.category] || CATEGORY_BADGE.All}`}>{baseTemplate.category}</span>
                {baseTemplate.breaks?.length > 0 && (
                  <span className="bg-amber-50 border border-amber-200 text-amber-600 px-2.5 py-1 rounded-lg">{baseTemplate.breaks.length} break(s)</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Summary Preview ──────────────────────────────────────────────────────────
const SummaryPreview = ({ form, baseTemplate, dayOverrides, totalDays }) => {
  const closedDays = WEEKDAYS.filter(d => dayOverrides[d]?.closed);
  const customDays = WEEKDAYS.filter(d => !dayOverrides[d]?.sameAsBase && !dayOverrides[d]?.closed);
  const sameDays = WEEKDAYS.filter(d => dayOverrides[d]?.sameAsBase);

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-white shadow-sm p-5 space-y-4">
      <p className="text-xs font-black uppercase tracking-widest text-gray-500">Schedule Summary</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Days",    val: totalDays,         color: "text-gray-900" },
          { label: "Active Days",   val: totalDays - Math.floor(totalDays / 7) * closedDays.length, color: "text-green-600" },
          { label: "Custom Days",   val: customDays.length, color: "text-amber-600" },
          { label: "Closed Days",   val: closedDays.length, color: "text-red-600" },
        ].map(s => (
          <div key={s.label} className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
            <p className={`text-2xl font-black ${s.color}`}>{s.val}</p>
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Weekday Status</p>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map(day => {
            const cfg = dayOverrides[day];
            const label = cfg?.closed ? "Closed" : cfg?.sameAsBase ? "Base" : "Custom";
            const cls = cfg?.closed ? "bg-red-50 text-red-600 border-red-200" : cfg?.sameAsBase ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200";
            return (
              <div key={day} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${cls}`}>
                <span className="font-black">{day}</span>
                <span className="text-[10px] font-normal opacity-75">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {baseTemplate.breaks?.length > 0 && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-2">Base Break Windows</p>
          <div className="flex flex-wrap gap-2">
            {baseTemplate.breaks.map((b, i) => (
              <span key={i} className="text-xs font-bold text-amber-700 bg-white border border-amber-200 px-2.5 py-1 rounded-lg">
                {to12h(b.from)} – {to12h(b.to)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function BulkSlotPage() {
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [form, setForm] = useState({ startDate: "", endDate: "" });

  const [baseTemplate, setBaseTemplate] = useState({
    startTime: "", endTime: "", capacity: "", category: "All", preReserved: "",
    breaks: [],
  });

  const [dayOverrides, setDayOverrides] = useState(
    Object.fromEntries(WEEKDAYS.map(d => [d, defaultDayConfig()]))
  );

  const totalDays = daysBetween(form.startDate, form.endDate);

  const handleBaseChange = (field, value) =>
    setBaseTemplate(p => ({ ...p, [field]: value }));

  const handleBaseBreakChange = (i, field, value) => {
    const breaks = [...baseTemplate.breaks];
    breaks[i] = { ...breaks[i], [field]: value };
    setBaseTemplate(p => ({ ...p, breaks }));
  };

  const updateDayOverride = (day, config) =>
    setDayOverrides(p => ({ ...p, [day]: config }));

  const handleSubmit = async () => {
    if (!form.startDate || !form.endDate) return toast.error("Please select start and end dates");
    if (new Date(form.startDate) > new Date(form.endDate)) return toast.error("Start date must be before end date");
    if (!baseTemplate.startTime || !baseTemplate.endTime) return toast.error("Base template needs start and end time");
    if (!baseTemplate.capacity) return toast.error("Base template needs a capacity");

    const payload = {
      startDate: form.startDate,
      endDate: form.endDate,
      maxSlotBookByUser: 2,
      baseTemplate: {
        startTime: baseTemplate.startTime,
        endTime: baseTemplate.endTime,
        capacity: Number(baseTemplate.capacity),
        category: baseTemplate.category,
        preReserved: Number(baseTemplate.preReserved) || 0,
        breaks: baseTemplate.breaks.filter(b => b.from && b.to),
      },
      dayOverrides: Object.fromEntries(
        WEEKDAYS
          .filter(d => !dayOverrides[d].sameAsBase)
          .map(d => {
            const cfg = dayOverrides[d];
            if (cfg.closed) return [d, { closed: true }];
            return [d, {
              closed: false,
              startTime: cfg.startTime,
              endTime: cfg.endTime,
              capacity: Number(cfg.capacity),
              category: cfg.category,
              preReserved: Number(cfg.preReserved) || 0,
              breaks: cfg.breaks.filter(b => b.from && b.to),
            }];
          })
      ),
    };

    console.log("PAYLOAD:", payload);
    setLoading(true);
    try {
      const res = await api.post("/create-slot", payload);
      toast.success(res.data.message || "Slots published successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to publish slots");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 relative overflow-hidden">
      <div className="fixed w-96 h-96 bg-red-400 opacity-10 rounded-full -top-24 -right-24 pointer-events-none" />
      <div className="fixed w-72 h-72 bg-orange-300 opacity-10 rounded-full -bottom-16 -left-16 pointer-events-none" />

      <div className="relative z-10 p-4 md:p-8 max-w-4xl space-y-6">

        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-200 flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-900 tracking-tight leading-none">Canteen<span className="text-red-600">Pro</span></h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Bulk Slot Configuration</p>
          </div>
        </div>

        {/* Page title */}
        <div>
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-600 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-2">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            Bulk Slot Manager
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Publish Monthly / Yearly Schedule</h2>
          <p className="text-sm text-gray-400 font-medium mt-1">Set a base template, then customize individual weekdays — Saturday half-day, Sunday closed, etc.</p>
        </div>

        {/* ── STEP 1: DATE RANGE ── */}
        <SectionCard title="Step 1 · Date Range" icon={Ic.cal}>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className={labelBase}>Start Date</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{Ic.cal}</span>
                <input type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
                  className={`${inputBase} pl-10`} />
              </div>
              {form.startDate && <p className="text-[10px] text-red-500 font-bold mt-1">{formatDay(form.startDate)}</p>}
            </div>
            <div className="flex-1">
              <label className={labelBase}>End Date</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{Ic.cal}</span>
                <input type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
                  className={`${inputBase} pl-10`} />
              </div>
              {form.endDate && <p className="text-[10px] text-red-500 font-bold mt-1">{formatDay(form.endDate)}</p>}
            </div>
          </div>

          {totalDays > 0 && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              <span className="text-red-500">{Ic.cal}</span>
              <span className="text-sm font-semibold text-gray-700">
                <span className="text-red-600 font-black">{totalDays}</span> days selected
                <span className="text-gray-400 ml-2 font-normal">≈ {Math.ceil(totalDays / 7)} weeks</span>
              </span>
            </div>
          )}
        </SectionCard>

        {/* ── STEP 2: BASE TEMPLATE ── */}
        <SectionCard title="Step 2 · Base Template" icon={Ic.clock} badge="Applied to all days" accent>
          <p className="text-xs text-gray-500 -mt-1">This schedule will be used for all weekdays unless you customize them below.</p>
          <SlotFields
            config={baseTemplate}
            onChange={handleBaseChange}
            onAddBreak={() => setBaseTemplate(p => ({ ...p, breaks: [...p.breaks, newBreak()] }))}
            onRemoveBreak={i => setBaseTemplate(p => ({ ...p, breaks: p.breaks.filter((_, idx) => idx !== i) }))}
            onBreakChange={handleBaseBreakChange}
            compact
          />
        </SectionCard>

        {/* ── STEP 3: DAY OVERRIDES ── */}
        <SectionCard title="Step 3 · Weekday Overrides" icon={Ic.cal} badge="Optional">
          <p className="text-xs text-gray-500 -mt-1">
            Customize individual weekdays. Leave as <span className="font-bold text-green-600">"Same as Base"</span> to inherit the template above.
            Use <span className="font-bold text-orange-600">Half Day</span> shortcut or mark a day as <span className="font-bold text-red-600">Closed</span>.
          </p>

          <div className="space-y-3">
            {WEEKDAYS.map(day => (
              <DayOverrideCard
                key={day}
                day={day}
                config={dayOverrides[day]}
                baseTemplate={baseTemplate}
                onUpdate={updateDayOverride}
              />
            ))}
          </div>
        </SectionCard>

        {/* ── STEP 4: PREVIEW ── */}
        {totalDays > 0 && (
          <div>
            <button type="button" onClick={() => setShowPreview(p => !p)}
              className="flex items-center gap-2 text-gray-600 hover:text-red-600 bg-white/80 hover:bg-red-50 border border-gray-200 hover:border-red-300 px-4 py-2.5 rounded-xl text-sm font-bold transition-all">
              {Ic.eye}<span>{showPreview ? "Hide" : "Show"} Schedule Preview</span>
            </button>
            {showPreview && (
              <div className="mt-3">
                <SummaryPreview
                  form={form}
                  baseTemplate={baseTemplate}
                  dayOverrides={dayOverrides}
                  totalDays={totalDays}
                />
              </div>
            )}
          </div>
        )}

        {/* ── SUBMIT ── */}
        <button type="button" onClick={handleSubmit} disabled={loading}
          className="w-full bg-red-600 hover:bg-red-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-4 rounded-2xl transition-all duration-200 shadow-xl shadow-red-200 flex items-center justify-center gap-2.5 text-sm tracking-wide">
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Publishing {totalDays} Days…
            </>
          ) : (
            <>{Ic.check}Publish Schedule {totalDays > 0 ? `· ${totalDays} Days` : ""}</>
          )}
        </button>

        <p className="text-xs text-gray-400 font-medium pb-10">
          Slots publish immediately · backend applies weekday rules to every date in the range
        </p>
      </div>

      <ToastContainer position="top-right" autoClose={3000} toastClassName="!rounded-xl !text-sm !font-medium" />
    </div>
  );
}