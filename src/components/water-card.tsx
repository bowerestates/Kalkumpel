import { Link } from "@tanstack/react-router";
import { ChevronRight, Droplet, Minus } from "lucide-react";
import { Card, Ring } from "@/components/kk";
import { useT } from "@/lib/i18n";
import { useFormat } from "@/lib/format";
import { setState, todayKey, useStore, waterTarget } from "@/lib/store";
import { cn, useMounted } from "@/lib/utils";

const GLASS = 250;

/** Liters with the selected language's decimal separator, trailing zero trimmed ("3,0 L"). */
const litersText = (F: ReturnType<typeof useFormat>, v: number) => `${F.num(v / 1000, 2).replace(/0$/, "")} L`;

/** Compact "Wasserkonsum" tab on Heute; opens the detailed water page. */
export function WaterTab() {
  const t = useT();
  const F = useFormat();
  const weight = useStore((s) => s.profile.weight);
  const ml = useStore((s) => s.water?.[todayKey()] ?? 0);
  const goal = waterTarget({ weight });
  const pct = Math.min(100, goal > 0 ? (ml / goal) * 100 : 0);
  return (
    <Link to="/wasser" className="block" aria-label={t("waterTab")}>
      <Card className="flex items-center gap-3 p-4 transition-colors hover:border-primary/40">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted">
          <Droplet className="h-5 w-5 text-badge-blue" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-foreground">{t("waterTab")}</span>
          <span className="mt-1 block h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
            <span className="block h-full rounded-full bg-badge-blue transition-all" style={{ width: `${pct}%` }} />
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-sm font-bold text-foreground">{litersText(F, ml)}</span>
          <span className="block text-xs text-muted-foreground">/ {litersText(F, goal)}</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      </Card>
    </Link>
  );
}

/** Detailed water widget on /wasser: big ring, glass drops, add buttons and the last 7 days. */
export function WaterDetail() {
  const t = useT();
  const F = useFormat();
  const mounted = useMounted();
  const weight = useStore((s) => s.profile.weight);
  const water = useStore((s) => s.water);
  const goal = waterTarget({ weight });
  const today = todayKey();
  const ml = water?.[today] ?? 0;
  const glasses = Math.ceil(goal / GLASS);
  const filled = Math.floor(ml / GLASS);
  const change = (d: number) =>
    setState((s) => {
      const day = todayKey();
      const next = Math.max(0, Math.min(10000, (s.water?.[day] ?? 0) + d));
      return { water: { ...s.water, [day]: next } };
    });
  const last7 = mounted
    ? Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const key = todayKey(d);
        return { date: d, key, ml: water?.[key] ?? 0, isToday: key === today };
      })
    : [];
  const max7 = Math.max(goal, ...last7.map((x) => x.ml), 1);

  return (
    <div>
      <Card className="flex flex-col items-center">
        <Ring value={ml} max={goal} size={200} stroke={16} color="var(--badge-blue)">
          <span className="text-4xl font-extrabold text-foreground">{litersText(F, ml)}</span>
          <span className="text-sm text-muted-foreground">{t("waterOf", { goal: litersText(F, goal) })}</span>
        </Ring>
        <p className="mt-5 text-center text-xs text-muted-foreground">{t("waterSub", { goal: litersText(F, goal) })}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-1.5" aria-hidden>
          {Array.from({ length: glasses }, (_, i) => (
            <Droplet key={i} className={cn("h-5 w-5", i < filled ? "fill-badge-blue text-badge-blue" : "text-border")} />
          ))}
        </div>
        {ml >= goal && <p className="mt-2 text-sm font-semibold text-badge-blue">{t("waterReached")}</p>}
        <div className="mt-5 grid w-full grid-cols-4 gap-2">
          <button type="button" aria-label={t("waterRemove")} disabled={ml === 0} onClick={() => change(-GLASS)}
            className="rounded-full border border-border py-3 text-sm font-semibold text-muted-foreground disabled:opacity-40">
            <Minus className="mx-auto h-4 w-4" />
          </button>
          {[GLASS, 500, 1000].map((n) => (
            <button key={n} type="button" onClick={() => change(n)}
              className="rounded-full border border-badge-blue/40 py-3 text-sm font-semibold text-foreground hover:bg-badge-blue/10">
              {t("waterAdd", { n: F.num(n) })}
            </button>
          ))}
        </div>
      </Card>

      <Card className="mt-3 p-4">
        <p className="font-semibold text-foreground">{t("waterLast7")}</p>
        <div className="mt-3 space-y-2">
          {last7.map(({ date, key, ml: dayMl, isToday }) => (
            <div key={key} className="flex items-center gap-3">
              <span className={cn("w-24 shrink-0 text-xs", isToday ? "font-bold text-foreground" : "text-muted-foreground")}>
                {isToday ? t("today") : F.dateLong(date, { weekday: "short", day: "2-digit", month: "2-digit" })}
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full", dayMl >= goal ? "bg-badge-blue" : "bg-badge-blue/50")}
                  style={{ width: `${Math.min(100, (dayMl / max7) * 100)}%` }}
                />
              </div>
              <span className="w-16 shrink-0 text-right text-xs text-muted-foreground">{litersText(F, dayMl)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
