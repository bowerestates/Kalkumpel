export const reminderIds = ["breakfast", "lunch", "snacks", "dinner", "endOfDay"] as const;
export type ReminderId = (typeof reminderIds)[number];
export type ReminderPreferences = Record<ReminderId, { time: string; enabled: boolean }>;

/** Device-local wall-clock times, not UTC instants. */
export const defaultReminders: ReminderPreferences = {
  breakfast: { time: "08:30", enabled: false },
  lunch: { time: "12:30", enabled: false },
  snacks: { time: "16:00", enabled: false },
  dinner: { time: "19:00", enabled: false },
  endOfDay: { time: "21:00", enabled: false },
};
export const validReminderTime = (value: unknown): value is string =>
  typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export function readReminders(value: unknown): ReminderPreferences {
  const source = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return Object.fromEntries(reminderIds.map((id) => {
    const item = source[id];
    const row = item && typeof item === "object" ? item as Record<string, unknown> : {};
    return [id, { time: validReminderTime(row['time']) ? row['time'] : defaultReminders[id].time, enabled: row['enabled'] === true }];
  })) as ReminderPreferences;
}