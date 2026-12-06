import { Card, Ring } from "@/components/kk";
import { dayRing, ringColorVar, weekDays } from "@/lib/day-ring";
import { useFormat } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { todayKey, type Entry } from "@/lib/store";
import { cn, useMounted } from "@/lib/utils";

/** Current week (Mon–Sun) with coloured day rings: green/yellow/red/grey. */
export function WeekStrip({ entries, kcalTarget }: { entries: Entry[]; kcalTarget: number }) {
  const F = useFormat();
  const t = useT();
  const mounted = useMounted();
  const today = todayKey();
  const perDay = new Map<string, number>();
  for (const e of entries) perDay.set(e.date, (perDay.get(e.date) ?? 0) + e.kcal);
  const weekday = new Intl.DateTimeFormat(F.locale, { weekday: "short" });
  return (
    <Card className="mt-3 px-3 py-4">
      <div className="mb-3 px-1"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("week")}</p></div>
      <div className="flex items-start justify-between gap-1">
        {(mounted ? weekDays() : Array.from({ length: 7 }, () => null)).map((day, i) => {
          const key = day ? todayKey(day) : `ph-${i}`;
          const kcal = day ? (perDay.get(key) ?? 0) : 0;
          const color = ringColorVar[dayRing(kcal, kcalTarget)];
          const isToday = day ? key === today : false;
          return (
            <div key={key} className="flex flex-1 flex-col items-center gap-1.5">
              <Ring value={kcal} max={kcalTarget} size={40} stroke={4} color={color}>
                <span className={cn("text-[11px] leading-none", isToday ? "font-bold text-foreground" : "text-muted-foreground")}>
                  {day ? day.getDate() : ""}
                </span>
              </Ring>
              <span className={cn("text-[11px]", isToday ? "font-bold text-primary" : "text-muted-foreground")}>
                {day ? weekday.format(day).replace(".", "") : ""}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
