import { createFileRoute, Link } from "@tanstack/react-router";
import { BmiSummary, WeeklyCalories } from "@/components/progress-insights";
import { Camera, Check, ChevronRight, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import kalkumpelFlame from "@/assets/logo.png";
import { useState } from "react";
import { toast } from "sonner";
import { Card, PrimaryButton, Shell } from "@/components/kk";
import { BadgeSummary } from "@/components/badges";
import { useT } from "@/lib/i18n";
import { parseDecimal, useFormat } from "@/lib/format";
import { calcStreak, setState, todayKey, useStore, weightsInPeriod, type WeightLog } from "@/lib/store";
import { cn, useMounted } from "@/lib/utils";

export const Route = createFileRoute("/fortschritt")({
  head: () => ({
    meta: [
      { title: "Fortschritt – Kalkumpel" },
      { name: "description", content: "Deine Serie, Dein Gewichtsverlauf, wöchentliche Kaloriendurchschnitte und Dein BMI im Überblick." },
      { property: "og:title", content: "Fortschritt – Kalkumpel" },
      { property: "og:description", content: "Gewichtsverlauf, historische Kalorienwochen und informativen BMI ansehen." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Progress,
});

/** Keep profile weight equal to the latest weigh-in; never touches calorie targets. */
const withLatest = (weights: WeightLog[]) => {
  const latest = [...weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  return latest ? { weights, latestKg: latest.kg } : { weights, latestKg: undefined };
};

function Progress() {
  const t = useT();
  const entries = useStore((s) => s.entries);
  const weights = useStore((s) => s.weights);
  const target = useStore((s) => s.profile.targetWeight);
  const goal = useStore((s) => s.profile.goal);
  const [kg, setKg] = useState("");
  const [period, setPeriod] = useState<number | null>(30);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const F = useFormat();
  const mounted = useMounted();
  const streak = mounted ? calcStreak(entries) : 0;

  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const inPeriod = mounted ? weightsInPeriod(weights, period) : [];
  const start = sorted[0]?.kg;
  const current = sorted.at(-1)?.kg;

  const commit = (next: WeightLog[]) => {
    const { latestKg } = withLatest(next);
    setState((s) => ({ weights: next, profile: latestKg === undefined ? s.profile : { ...s.profile, weight: latestKg } }));
  };

  const save = () => {
    const v = parseDecimal(kg);
    if (!Number.isFinite(v) || v < 20 || v > 400) { toast.error(t("invalidWeight")); return; }
    commit([...weights.filter((w) => w.date !== todayKey()), { date: todayKey(), kg: v }]);
    setKg("");
    toast.success(t("saved"));
  };

  const saveEdit = (date: string) => {
    const v = parseDecimal(draft);
    if (!Number.isFinite(v) || v < 20 || v > 400) { toast.error(t("invalidWeight")); return; }
    commit(weights.map((w) => (w.date === date ? { date, kg: v } : w)));
    setEditing(null);
    toast.success(t("saved"));
  };

  const remove = (date: string) => {
    commit(weights.filter((w) => w.date !== date));
    toast.success(t("weightDeleted"));
  };

  return (
    <Shell>
      <h1 className="mb-5 text-3xl font-bold text-foreground">{t("progress")}</h1>

      <div className="grid grid-cols-2 gap-3">
        <Card className="flex min-h-36 flex-col items-center justify-center gap-1 p-4 text-center">
          <span aria-hidden="true" className="h-12 w-12 shrink-0 bg-protein" style={{ maskImage: `url(${kalkumpelFlame})`, maskSize: "140%", maskPosition: "center", maskRepeat: "no-repeat" }} />
          <p className="text-2xl font-extrabold leading-none text-foreground">{F.num(streak)}</p>
          <p className="text-xs font-medium text-muted-foreground">{t("streakDays")}</p>
        </Card>
        <BadgeSummary />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t("streakGrace")}</p>

      <WeeklyCalories />

      <Button asChild variant="outline" className="mt-4 h-auto w-full justify-start gap-3 rounded-lg px-4 py-4"><Link to="/fortschrittsfotos"><Camera className="h-6 w-6 shrink-0 text-primary" /><span className="min-w-0 flex-1 text-left"><span className="block font-semibold">{t("progressPhotosTitle")}</span><span className="block text-xs text-muted-foreground">{t("progressPhotosPreview")}</span></span><ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" /></Link></Button>

      <Card className="mt-4">
        <h2 className="font-bold text-foreground">{t("weightProgress")}</h2>
        {sorted.length > 0 ? (
          <>
            <div className="mt-4 grid grid-cols-3 text-center">
              <Stat label={t("start_w")} v={start} fmt={F.num} />
              <Stat label={t("current")} v={current} accent fmt={F.num} />
              <Stat label={t("goal")} v={target} fmt={F.num} />
            </div>
            {current !== undefined && (
              <p className="mt-3 text-center text-sm text-muted-foreground">
                {(goal === "lose" ? current <= target : goal === "gain" ? current >= target : Math.abs(current - target) < 0.5)
                  ? t("goalReached") : `${F.kg(Math.abs(current - target))} ${t("toGo")}`}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {PERIODS.map((p) => (
                <button key={String(p)} type="button" onClick={() => setPeriod(p)}
                  className={cn("rounded-full border px-3 py-1 text-xs font-semibold", period === p ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground")}>
                  {p === null ? t("periodAll") : `${F.num(p)} ${t("periodDays")}`}
                </button>
              ))}
            </div>
            {inPeriod.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{t("noWeighInsPeriod")}</p> : <WeightChart data={inPeriod} />}
          </>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">{t("noWeights")}</p>
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="mb-3 font-bold text-foreground">{t("logWeight")}</h2>
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-background px-4">
          <input
            inputMode="decimal"
            value={kg}
            onChange={(e) => setKg(e.target.value)}
            placeholder={current ? F.num(current, 1) : F.num(70, 1)}
            className="w-full bg-transparent py-3.5 text-xl font-bold text-foreground outline-none"
          />
          <span className="text-muted-foreground">kg</span>
        </div>
        <PrimaryButton className="mt-3" onClick={save}>{t("saveBtn")}</PrimaryButton>
      </Card>

      {sorted.length > 0 && (
        <Card className="mt-4">
          <h2 className="mb-2 font-bold text-foreground">{t("weighIns")}</h2>
          <ul className="divide-y divide-border">
            {[...sorted].reverse().map((w) => (
              <li key={w.date} className="flex items-center gap-2 py-2.5">
                <span className="flex-1 text-sm text-muted-foreground">{F.date(w.date)}</span>
                {editing === w.date ? (
                  <>
                    <input autoFocus inputMode="decimal" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={t("editWeight")}
                      className="w-20 rounded-lg border border-border bg-background px-2 py-1 text-right font-bold text-foreground outline-none" />
                    <button type="button" aria-label={t("saveBtn")} onClick={() => saveEdit(w.date)} className="p-1.5 text-primary"><Check className="h-4 w-4" /></button>
                    <button type="button" aria-label={t("cancel_w")} onClick={() => setEditing(null)} className="p-1.5 text-muted-foreground"><X className="h-4 w-4" /></button>
                  </>
                ) : (
                  <>
                    <span className="font-bold text-foreground">{F.kg(w.kg)}</span>
                    <button type="button" aria-label={t("editWeight")} onClick={() => { setEditing(w.date); setDraft(F.num(w.kg, 1)); }} className="p-1.5 text-primary"><Pencil className="h-4 w-4" /></button>
                    <button type="button" aria-label={t("deleteWeight")} onClick={() => remove(w.date)} className="p-1.5 text-muted-foreground"><Trash2 className="h-4 w-4" /></button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <BmiSummary />
    </Shell>
  );
}

const PERIODS: (number | null)[] = [7, 14, 30, 90, null];

function Stat({ label, v, accent, fmt }: { label: string; v?: number | undefined; accent?: boolean; fmt: (n: number, d?: number) => string }) {
  return (
    <div>
      <p className={cn("text-2xl font-bold", accent ? "text-primary" : "text-foreground")}>{v === undefined ? "–" : fmt(v, 1)}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

/** Points are spaced by real calendar distance between weigh-ins. */
function WeightChart({ data }: { data: { date: string; kg: number }[] }) {
  const w = 300, h = 100;
  const vals = data.map((d) => d.kg);
  const min = Math.min(...vals) - 1, max = Math.max(...vals) + 1;
  const time = data.map((d) => new Date(`${d.date}T12:00:00`).getTime());
  const t0 = time[0] ?? 0, span = ((time.at(-1) ?? t0) - t0) || 1;
  const pts = data.map((d, i) => [data.length === 1 ? w / 2 : (((time[i] ?? t0) - t0) / span) * w, h - ((d.kg - min) / (max - min)) * h]);
  return (
    <svg viewBox={`-5 -5 ${w + 10} ${h + 10}`} className="mt-4 w-full">
      {pts.length > 1 && <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="var(--primary)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="var(--primary)" />)}
    </svg>
  );
}
