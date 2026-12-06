export type DayRingColor = "green" | "yellow" | "red" | "grey";

/** Week-strip ring rules (Design-guidelines §6): green when a day stays within
 * its calorie target or is at most 100 kcal over; yellow 101–250 over; red more
 * than 250 over; grey when nothing was logged. */
export function dayRing(kcal: number, target: number): DayRingColor {
  if (!(kcal > 0)) return "grey";
  const over = kcal - target;
  if (over <= 100) return "green";
  if (over <= 250) return "yellow";
  return "red";
}

export const ringColorVar: Record<DayRingColor, string> = {
  green: "var(--primary)",
  yellow: "var(--warning)",
  red: "var(--destructive)",
  grey: "var(--muted-foreground)",
};

/** Monday-based calendar week containing the anchor date (device time zone). */
export function weekDays(anchor = new Date()): Date[] {
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    return day;
  });
}
