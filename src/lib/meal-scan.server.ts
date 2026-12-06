// Shared photo-scan flow (token check, daily quota, AI call) used by the web server function
// and the native-app HTTP route, so both enforce identical rules.
import type { AnalyzeResult } from "./meal-ai.functions";

export async function runMealScan(image: string, lang: "de" | "en", accessToken: string | null): Promise<AnalyzeResult> {
  const { analyzeMealImage, AiError, FREE_SCANS_PER_DAY } = await import("./meal-ai.server");
  const limit = FREE_SCANS_PER_DAY;
  let userId: string | null = null;
  let used: number | null = null;
  const today = new Date().toISOString().slice(0, 10);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  if (accessToken) {
    const { data: u, error } = await supabaseAdmin.auth.getUser(accessToken);
    if (error || !u.user) return { ok: false, reason: "error", message: "unauthorized", limit };
    userId = u.user.id;
    const { data: row } = await supabaseAdmin
      .from("meal_analysis_usage").select("count").eq("user_id", userId).eq("date", today).maybeSingle();
    const count = row?.count ?? 0;
    used = count;
    if (count >= limit) return { ok: false, reason: "quota", used: count, limit };
  }

  try {
    const result = await analyzeMealImage(image, lang);
    if (!result.isFood) return { ok: false, reason: "notFood", limit };
    if (userId) {
      used = (used ?? 0) + 1;
      await supabaseAdmin.from("meal_analysis_usage").upsert({ user_id: userId, date: today, count: used }, { onConflict: "user_id,date" });
    }
    return { ok: true, result, used, limit };
  } catch (e) {
    console.error("meal scan failed", e instanceof Error ? e.message : e);
    if (e instanceof AiError && (e.status === 402 || e.status === 403)) return { ok: false, reason: "credits", message: e.message, limit };
    return { ok: false, reason: "error", message: e instanceof AiError ? e.message : "", limit };
  }
}
