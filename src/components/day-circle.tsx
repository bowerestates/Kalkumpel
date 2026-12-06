import { dayRing, ringColorVar, type DayRingColor } from "@/lib/day-ring";
import { cn } from "@/lib/utils";

/** Date number inside a ring coloured by the day's calorie result; dashed when nothing was logged. */
export function DayCircle({ date, kcal, target, today, size = 34, color }: {
  date?: Date | undefined; kcal?: number | undefined; target?: number | undefined; today?: boolean | undefined; size?: number | undefined; color?: DayRingColor | undefined;
}) {
  const c = color ?? dayRing(kcal ?? 0, target ?? 0);
  const empty = c === "grey";
  return (
    <span
      className={cn("flex items-center justify-center rounded-full text-[11px] leading-none",
        today ? "font-bold text-foreground" : "text-muted-foreground")}
      style={{ width: size, height: size, border: `2px ${empty ? "dashed" : "solid"} ${ringColorVar[c]}`, opacity: empty ? 0.7 : 1 }}
    >
      {date ? date.getDate() : null}
    </span>
  );
}
