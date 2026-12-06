import { z } from "zod";

export const preferencesSchema = z.object({
  appearance: z.enum(["system", "light", "dark"]).default("light"),
  badgeCelebrations: z.boolean().default(true),
  autoAdjustMacros: z.boolean().default(false),
});
export type Preferences = z.infer<typeof preferencesSchema>;
export const readPreferences = (value: unknown): Preferences => preferencesSchema.safeParse(value).data ?? { appearance: "light", badgeCelebrations: true, autoAdjustMacros: false };
export const resolveAppearance = (appearance: Preferences["appearance"], systemDark: boolean) => appearance === "system" ? (systemDark ? "dark" : "light") : appearance;