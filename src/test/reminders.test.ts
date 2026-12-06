import { describe, expect, it } from "vitest";
import { defaultReminders, readReminders, reminderIds, validReminderTime } from "../lib/reminders";
import { getState, hydrateStore, resetStore, setState } from "../lib/store";

describe("meal reminder preferences", () => {
  it("supports four meals and end of day independently", () => {
    expect(reminderIds).toEqual(["breakfast", "lunch", "snacks", "dinner", "endOfDay"]);
    const preferences = readReminders({ breakfast: { time: "07:45", enabled: true }, endOfDay: { time: "22:15", enabled: true } });
    expect(preferences.breakfast).toEqual({ time: "07:45", enabled: true });
    expect(preferences.endOfDay).toEqual({ time: "22:15", enabled: true });
    expect(preferences.lunch.enabled).toBe(false);
  });
  it("accepts only valid local minute times", () => {
    expect(validReminderTime("00:00")).toBe(true);
    expect(validReminderTime("23:59")).toBe(true);
    for (const time of ["24:00", "12:60", "8:30", "", "08:30Z"]) expect(validReminderTime(time)).toBe(false);
  });
  it("persists preferences and resets them", () => {
    resetStore();
    setState({ reminders: readReminders({ dinner: { time: "18:15", enabled: true } }) });
    hydrateStore();
    expect(getState().reminders.dinner).toEqual({ time: "18:15", enabled: true });
    resetStore();
    expect(getState().reminders).toEqual(defaultReminders);
  });
  it("repairs missing or invalid old preferences", () => {
    expect(readReminders(undefined)).toEqual(defaultReminders);
    expect(readReminders({ breakfast: { time: "25:00", enabled: "true" } }).breakfast).toEqual(defaultReminders.breakfast);
  });
  it("saves every meal time independently without enabling its reminder", () => {
    resetStore();
    const times = ["07:15", "13:20", "15:45", "20:10", "22:30"];
    reminderIds.forEach((id, index) => {
      const time = times[index];
      if (time === undefined) throw new Error("Missing time");
      setState(s => ({ reminders: { ...s.reminders, [id]: { ...s.reminders[id], time } } }));
      hydrateStore();
      expect(getState().reminders[id]).toEqual({ time, enabled: false });
      reminderIds.slice(index + 1).forEach(other => expect(getState().reminders[other]).toEqual(defaultReminders[other]));
    });
    resetStore();
  });
});