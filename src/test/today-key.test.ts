import { describe, expect, it } from "vitest";
import { todayKey } from "@/lib/store";
describe("todayKey", () => {
  it("uses the local calendar day", () => {
    expect(todayKey(new Date(2026, 9, 12, 0, 30))).toBe("2026-10-12");
    expect(todayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});
