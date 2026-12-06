import { useState } from "react";
import { Info } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card } from "@/components/kk";
import { DayCircle } from "@/components/day-circle";
import { dayRing, ringColorVar } from "@/lib/day-ring";
import { adultBmi, weeklyCalories, type BmiCategory } from "@/lib/progress-insights";
import { useT, type TKey } from "@/lib/i18n";
import { useFormat } from "@/lib/format";
import { todayKey, useStore } from "@/lib/store";
import { cn, useMounted } from "@/lib/utils";

function InsightInfo({ label, description }: { label: string; description: string }) {
  const t = useT();
  return <Dialog>
    <DialogTrigger asChild><Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground" aria-label={label} title={label}><Info className="h-4 w-4" /></Button></DialogTrigger>
    <DialogContent className="max-w-[min(90vw,28rem)] rounded-lg">
      <DialogTitle className="pr-6 leading-normal">{label}</DialogTitle>
      <DialogDescription className="leading-relaxed">{description}</DialogDescription>
      <DialogClose asChild><Button>{t("insightClose")}</Button></DialogClose>
    </DialogContent>
  </Dialog>;
}

const WEEKS: TKey[] = ["weekThis", "weekLast", "weekTwo", "weekThree"];
export function WeeklyCalories() {
  const t = useT(), F = useFormat(), mounted = useMounted();
  const entries = useStore(s => s.entries), target = useStore(s => s.targets.kcal);
  const [offset, setOffset] = useState(0);
  const week = mounted ? weeklyCalories(entries, offset, new Date()) : null;
  const max = Math.max(target, ...week?.days.map(d => d.kcal ?? 0) ?? [], 1);
  const weekday = new Intl.DateTimeFormat(F.locale, { weekday: "short" });
  return <Card className="mt-4">
    <div className="flex items-center justify-between gap-2"><h2 className="font-bold text-foreground">{t("weeklyCaloriesTitle")}</h2><InsightInfo label={t("weeklyInfo")} description={t("weeklyExplanation")} /></div>
    <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="group" aria-label={t("weeklyCaloriesTitle")}>
      {WEEKS.map((key, i) => <Button key={key} variant="ghost" aria-pressed={offset === i} className={cn("h-10 whitespace-normal px-2 text-xs", offset === i ? "bg-card text-primary shadow-sm" : "text-muted-foreground")} onClick={() => setOffset(i)}>{t(key)}</Button>)}
    </div>
    <div className="my-4 text-center" aria-live="polite">
      <p className="text-xs text-muted-foreground">{t("weeklyAverage")}</p>
      <p className="mt-1 text-3xl font-extrabold text-foreground">{week?.average == null ? "–" : F.kcal(week.average)}</p>
      <p className="mt-1 text-xs text-muted-foreground">{t("weeklyLogged", { n: F.num(week?.loggedDays ?? 0), total: F.num(7) })}</p>
      <p className="mt-1 min-h-4 text-xs text-muted-foreground">{week && `${F.date(week.days[0]?.key ?? "")} – ${F.date(week.days[6]?.key ?? "")}`}</p>
    </div>
    <div className="grid grid-cols-7 gap-1.5">
      {(week?.days ?? Array.from({ length: 7 }, () => null)).map((d, i) => {
        const ring = d?.kcal == null ? "grey" : dayRing(d.kcal, target);
        const label = d ? `${F.date(d.key)}: ${d.kcal == null ? t(d.future ? "weeklyFuture" : "weeklyMissing") : F.kcal(d.kcal)}` : undefined;
        return <div key={d?.key ?? i} className="flex min-w-0 flex-col items-center gap-1.5" title={label} aria-label={label}>
          <span className="text-[10px] text-muted-foreground">{d?.kcal == null ? "–" : F.num(Math.round(d.kcal))}</span>
          <svg viewBox="0 0 24 96" className="h-24 w-full" aria-hidden="true">
            <rect width="24" height="96" rx="4" fill="var(--muted)" />
            {d?.kcal != null && <rect y={96 - d.kcal / max * 96} width="24" height={d.kcal / max * 96} rx="4" fill={ringColorVar[ring]} />}
          </svg>
          <DayCircle date={d?.date} kcal={d?.kcal ?? undefined} target={target} today={d ? d.key === todayKey() : false} />
          <span className="text-[10px] text-muted-foreground">{d ? weekday.format(d.date).replace(".", "") : ""}</span>
        </div>;
      })}
    </div>
    {week?.average == null && <p className="mt-3 text-center text-sm text-muted-foreground">{t("weeklyNoData")}</p>}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <span>{t("weeklyMissing")} · –</span><Link to="/ringfarben" className="font-semibold text-primary">{t("ringInfoLink")}</Link>
    </div>
  </Card>;
}

const BMI_LABELS: Record<BmiCategory, TKey> = { under: "bmiUnder", standard: "bmiStandard", over: "bmiOver", high: "bmiHigh" };
const BMI_COLORS: Record<BmiCategory, string> = { under: "text-fat", standard: "text-primary", over: "text-carbs", high: "text-protein" };
export function BmiSummary() {
  const t = useT(), F = useFormat(), mounted = useMounted();
  const profile = useStore(s => s.profile);
  const bmi = mounted ? adultBmi(profile, new Date()) : null;
  return <Card className="mt-4">
    <div className="flex items-center justify-between gap-2"><h2 className="font-bold text-foreground">{t("bmiTitle")}</h2><InsightInfo label={t("bmiInfo")} description={t("bmiExplanation")} /></div>
    {bmi ? <>
      <div className="mt-3 text-center"><p className="text-4xl font-extrabold text-foreground">{F.num(bmi.value, 1)}</p><p className={cn("mt-1 text-sm font-semibold", BMI_COLORS[bmi.category])}>{t(BMI_LABELS[bmi.category])}</p></div>
      <svg viewBox="-3 0 306 30" role="img" aria-label={`${t(BMI_LABELS[bmi.category])}: ${F.num(bmi.value, 1)}`} className="mt-4 w-full">
        <rect x="0" y="12" width="75" height="10" rx="3" fill="var(--fat)" /><rect x="75" y="12" width="75" height="10" fill="var(--primary)" /><rect x="150" y="12" width="75" height="10" fill="var(--carbs)" /><rect x="225" y="12" width="75" height="10" rx="3" fill="var(--protein)" />
        <path d={`M ${bmi.position * 3 - 4} 2 L ${bmi.position * 3 + 4} 2 L ${bmi.position * 3} 9 Z`} fill="var(--foreground)" />
      </svg>
      <div className="grid grid-cols-4 gap-1 text-center text-[10px] text-muted-foreground"><span>{`< ${F.decimal(18.5)}`}</span><span>{`${F.decimal(18.5)} – < ${F.num(25)}`}</span><span>{`${F.num(25)} – < ${F.num(30)}`}</span><span>{`≥ ${F.num(30)}`}</span></div>
      <p className="mt-4 text-center text-xs text-muted-foreground">{t("bmiBasis", { weight: F.kg(profile.weight), height: F.decimal(profile.height) })}</p>
    </> : <p className="mt-3 text-sm text-muted-foreground">{mounted ? t("bmiUnavailable") : "–"}</p>}
  </Card>;
}