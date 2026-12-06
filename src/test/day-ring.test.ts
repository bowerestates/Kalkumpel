import { describe, expect, it } from "vitest";
import { dayRing, weekDays } from "@/lib/day-ring";

describe("week strip day rings", () => {
  it("classifies days by the agreed green/yellow/red/grey rules", () => {
    expect(dayRing(0, 2000)).toBe("grey");
    expect(dayRing(1500, 2000)).toBe("green");
    expect(dayRing(2000, 2000)).toBe("green");
    expect(dayRing(2100, 2000)).toBe("green");
    expect(dayRing(2101, 2000)).toBe("yellow");
    expect(dayRing(2250, 2000)).toBe("yellow");
    expect(dayRing(2251, 2000)).toBe("red");
    expect(dayRing(3200, 2000)).toBe("red");
  });
  it("builds a Monday-based week around the anchor date", () => {
    const week = weekDays(new Date(2026, 9, 11)); // Sunday
    expect(week).toHaveLength(7);
    expect(week[0]?.getDay()).toBe(1);
    expect(week[0]?.getDate()).toBe(5);
    expect(week[6]?.getDate()).toBe(11);
    expect(week.every((d) => d.getMonth() === 9)).toBe(true);
  });
});
