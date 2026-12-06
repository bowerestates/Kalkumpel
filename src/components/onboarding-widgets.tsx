import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { useFormat } from "@/lib/format";

const ROW = 44;
function Wheel({ items, index, onChange }: { items: string[]; index: number; onChange: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [cur, setCur] = useState(index);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ROW;
    setCur(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, items[0]]);
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ROW)));
    setCur(i);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(i), 120);
  };
  const mask = "linear-gradient(to bottom, transparent, black 35%, black 65%, transparent)";
  return (
    <div ref={ref} onScroll={onScroll} className="relative z-10 h-[220px] flex-1 snap-y snap-mandatory overflow-y-scroll [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <div style={{ height: ROW * 2 }} />
      {items.map((it, i) => (
        <button type="button" key={it} onClick={() => ref.current?.scrollTo({ top: i * ROW, behavior: "smooth" })}
          className={`flex w-full snap-center items-center justify-center text-xl transition-colors ${i === cur ? "font-semibold text-foreground" : "text-muted-foreground"}`} style={{ height: ROW }}>
          {it}
        </button>
      ))}
      <div style={{ height: ROW * 2 }} />
    </div>
  );
}

function UnitToggle<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mx-auto mb-8 flex w-56 rounded-full bg-muted p-1">
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onChange(o)}
          className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${value === o ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function HeightPicker({ cm, onChange }: { cm: number; onChange: (cm: number) => void }) {
  const F = useFormat();
  const [unit, setUnit] = useState<"cm" | "ft, in">("cm");
  const totalIn = Math.round(cm / 2.54);
  const ft = Math.floor(totalIn / 12), inch = totalIn % 12;
  const cms = Array.from({ length: 121 }, (_, i) => `${F.num(100 + i)} cm`);
  const fts = Array.from({ length: 6 }, (_, i) => `${F.num(3 + i)} ft`);
  const ins = Array.from({ length: 12 }, (_, i) => `${F.num(i)} in`);
  return (
    <div>
      <UnitToggle options={["cm", "ft, in"] as const} value={unit} onChange={setUnit} />
      <div className="relative flex items-center gap-2">
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-11 -translate-y-1/2 rounded-full bg-muted" />
        {unit === "cm" ? (
          <Wheel items={cms} index={Math.min(120, Math.max(0, cm - 100))} onChange={(i) => onChange(100 + i)} />
        ) : (
          <>
            <Wheel items={fts} index={Math.min(5, Math.max(0, ft - 3))} onChange={(i) => onChange(Math.round(((3 + i) * 12 + inch) * 2.54))} />
            <Wheel items={ins} index={inch} onChange={(i) => onChange(Math.round((ft * 12 + i) * 2.54))} />
          </>
        )}
      </div>
    </div>
  );
}

const TICK = 10;
export function WeightRuler({ kg, label, unit: unitProp, onUnitChange, onChange }: { kg: number; label: string; unit?: "kg" | "lbs"; onUnitChange?: (u: "kg" | "lbs") => void; onChange: (kg: number) => void }) {
  const F = useFormat();
  const [unitState, setUnitState] = useState<"kg" | "lbs">("kg");
  const unit = unitProp ?? unitState;
  const setUnit = (u: "kg" | "lbs") => { if (onUnitChange) onUnitChange(u); else setUnitState(u); };
  const ref = useRef<HTMLDivElement>(null);
  const min = unit === "kg" ? 30 : 66, max = unit === "kg" ? 250 : 550;
  const shown = unit === "kg" ? Math.round(kg) : Math.round(kg * 2.20462);
  const [val, setVal] = useState(shown);
  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = (shown - min) * TICK;
    setVal(shown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit]);
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    const v = Math.max(min, Math.min(max, min + Math.round(el.scrollLeft / TICK)));
    setVal(v);
    onChange(unit === "kg" ? v : Math.round((v / 2.20462) * 10) / 10);
  };
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      el.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || !ref.current) return;
    drag.current = { x: e.clientX, left: ref.current.scrollLeft };
    ref.current.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag.current && ref.current) ref.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const onUp = () => { drag.current = null; };
  const nudge = (d: number) => { if (ref.current) ref.current.scrollLeft += d * TICK; };
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <div>
      <UnitToggle options={["kg", "lbs"] as const} value={unit} onChange={setUnit} />
      <p className="text-center text-base text-muted-foreground">{label}</p>
      <p className="mb-4 text-center text-4xl font-bold text-foreground">{F.num(val)} {unit}</p>
      <div className="relative">
        <div className="pointer-events-none absolute left-1/2 top-0 z-10 h-[72px] w-[3px] -translate-x-1/2 rounded bg-primary" />
        <div ref={ref} onScroll={onScroll} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          tabIndex={0} role="slider" aria-label={label} aria-valuenow={val} aria-valuemin={min} aria-valuemax={max}
          onKeyDown={(e) => { if (e.key === "ArrowLeft") nudge(-1); if (e.key === "ArrowRight") nudge(1); }}
          className="flex h-[72px] cursor-grab touch-pan-x select-none items-end overflow-x-scroll outline-none active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="shrink-0" style={{ width: "50%" }} />
          {ticks.map((n) => (
            <div key={n} className="flex shrink-0 justify-center" style={{ width: TICK }}>
              <div className={n % 10 === 0 ? "h-14 w-px bg-foreground" : n % 5 === 0 ? "h-10 w-px bg-muted-foreground" : "h-7 w-px bg-border"} />
            </div>
          ))}
          <div className="shrink-0" style={{ width: "50%" }} />
        </div>
      </div>
    </div>
  );
}

export function TrendChart() {
  const t = useT();
  return (
    <div className="rounded-3xl border border-primary/40 bg-card p-5">
      <p className="mb-3 text-xl font-medium text-foreground">{t("trackTitle")}</p>
      <svg viewBox="0 0 300 140" className="w-full" aria-hidden="true">
        <line x1="10" y1="30" x2="290" y2="30" stroke="var(--border)" strokeDasharray="3 4" />
        <line x1="10" y1="75" x2="290" y2="75" stroke="var(--border)" strokeDasharray="3 4" />
        <path d="M10 30 C120 28 140 40 180 80 S260 125 290 125 L290 125 L10 125 Z" fill="var(--accent)" />
        <path d="M10 30 C60 30 90 45 120 70 S150 90 180 70 S250 10 290 5" fill="none" stroke="var(--destructive)" strokeWidth="2.5" opacity="0.7" />
        <path d="M10 30 C120 28 140 40 180 80 S260 125 290 125" fill="none" stroke="var(--primary)" strokeWidth="3" />
        <line x1="10" y1="125" x2="290" y2="125" stroke="var(--foreground)" />
        <circle cx="12" cy="30" r="6" fill="var(--card)" stroke="var(--primary)" strokeWidth="2.5" />
        <circle cx="288" cy="125" r="6" fill="var(--card)" stroke="var(--primary)" strokeWidth="2.5" />
        <text x="290" y="52" textAnchor="end" fontSize="12" fill="var(--muted-foreground)">{t("trackWithout")}</text>
        <text x="14" y="117" fontSize="12" fontWeight="700" fill="var(--primary)">Kalkumpel · {t("trackWeight")}</text>
      </svg>
      <div className="mt-1 flex justify-between text-sm text-muted-foreground">
        <span>{t("trackMonth1")}</span><span>{t("trackMonth6")}</span>
      </div>
      <p className="mt-5 text-center text-base text-muted-foreground">{t("trackSub")}</p>
    </div>
  );
}
