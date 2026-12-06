import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Card, Shell } from "@/components/kk";
import { DayCircle } from "@/components/day-circle";
import { dayRing, weekDays, type DayRingColor } from "@/lib/day-ring";
import { useFormat } from "@/lib/format";
import { useT, type TKey } from "@/lib/i18n";
import { todayKey, useStore } from "@/lib/store";
import { cn, useMounted } from "@/lib/utils";

export const Route = createFileRoute("/ringfarben")({
  head: () => ({
    meta: [
      { title: "Ringfarben erklärt – Kalkumpel" },
      { name: "description", content: "So zeigen die farbigen Ringe, wie nah Du Deinem Kalorienziel warst." },
      { property: "og:title", content: "Ringfarben erklärt – Kalkumpel" },
      { property: "og:description", content: "Grün, Gelb, Rot und gestrichelt – was die Tagesringe bedeuten." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RingColors,
});

/** Used only while the current week has no entries yet; values are relative to the
 * person's own target so all four ring colours are always visible. */
const SAMPLE_KCAL = (target: number) => [target - 100, target + 150, 0, target + 400, target - 50, target + 30, 0];


const ROWS: { c: DayRingColor; title: TKey; desc: TKey; sample: (target: number) => number }[] = [
  { c: "green", title: "ringGreen", desc: "ringGreenDesc", sample: (target) => target - 50 },
  { c: "yellow", title: "ringYellow", desc: "ringYellowDesc", sample: (target) => target + 150 },
  { c: "red", title: "ringRed", desc: "ringRedDesc", sample: (target) => target + 400 },
  { c: "grey", title: "ringGrey", desc: "ringGreyDesc", sample: () => 0 },
];

function RingColors() {
  const t = useT();
  const F = useFormat();
  const entries = useStore((s) => s.entries);
  const target = useStore((s) => s.targets.kcal);
  const mounted = useMounted();
  const today = todayKey();

  const perDay = new Map<string, number>();
  for (const e of entries) perDay.set(e.date, (perDay.get(e.date) ?? 0) + e.kcal);
  const week = weekDays();
  const hasData = week.some((d) => (perDay.get(todayKey(d)) ?? 0) > 0);
  // Clock-dependent: only fill in after mount so server (UTC) and device dates never disagree during hydration.
  const days = mounted
    ? week.map((date, i) => {
        const key = todayKey(date);
        const kcal = hasData ? (perDay.get(key) ?? 0) : SAMPLE_KCAL(target)[i] ?? 0;
        return { key, date, kcal, color: dayRing(kcal, target) };
      })
    : Array.from({ length: 7 }, () => null);

  /** Prefer a real day from the week that already shows this colour; otherwise a plausible recent date. */
  const exampleFor = (color: DayRingColor, sampleKcal: number) => {
    const day = days.find((d) => d !== null && d.color === color);
    if (day) return { date: day.date, kcal: day.kcal };
    const date = new Date();
    date.setDate(date.getDate() - 3);
    return { date, kcal: sampleKcal };
  };

  const weekday = new Intl.DateTimeFormat(F.locale, { weekday: "short" });

  return (
    <Shell>
      <Link to="/fortschritt" aria-label={t("back")} className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-foreground">
        <ArrowLeft className="h-5 w-5" />
      </Link>
      <h1 className="mt-5 text-3xl font-extrabold text-foreground">{t("ringTitle")}</h1>
      <p className="mt-5 text-muted-foreground">{t("ringIntro")}</p>

      <Card className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("ringWhere")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("ringWhereDesc")}</p>
        <div className="mt-4 flex items-start justify-between gap-1">
          {days.map((d, i) => {
            const isToday = d ? d.key === today : false;
            return (
              <div key={d ? d.key : `ph-${i}`} className="flex flex-1 flex-col items-center gap-1.5">
                <DayCircle date={d ? d.date : undefined} kcal={d ? d.kcal : undefined} target={target} today={isToday} size={40} />
                <span className={cn("text-[11px]", isToday ? "font-bold text-primary" : "text-muted-foreground")}>
                  {d ? weekday.format(d.date).replace(".", "") : ""}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{hasData ? t("ringReal") : t("ringSample")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/heute" className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-primary">{t("today")}</Link>
          <Link to="/fortschritt" className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-primary">{t("progress")}</Link>
        </div>
      </Card>

      <ul className="mt-5 space-y-5">
        {(mounted ? ROWS : []).map((r) => {
          const sampleKcal = r.sample(target);
          const { date, kcal } = exampleFor(r.c, sampleKcal);
          return (
            <li key={r.c} className="flex items-center gap-4">
              <DayCircle date={date} kcal={kcal} target={target} size={40} />
              <div>
                <p className="font-bold text-foreground">{t(r.title)}</p>
                <p className="text-sm text-muted-foreground">{t(r.desc)}</p>
                {r.c !== "grey" && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t("ringExample")} {F.date(date)}: {F.kcal(kcal)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}
