import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Permanently deletes the caller's account: meal photos, all owned rows and the auth user.
 * The caller is verified from their own access token; nobody can delete another account.
 */
export const deleteAccount = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ accessToken: z.string().min(10) }).parse(data))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: u, error } = await supabaseAdmin.auth.getUser(data.accessToken);
    if (error || !u.user) return { ok: false };
    const id = u.user.id;
    try {
      // Photos live under "<userId>/" in the private meal-photos bucket.
      for (const bucket of ["meal-photos", "progress-photos"]) {
        for (;;) {
          const { data: files, error: listErr } = await supabaseAdmin.storage.from(bucket).list(id, { limit: 100 });
          if (listErr) throw listErr;
          if (!files?.length) break;
          const { error: rmErr } = await supabaseAdmin.storage.from(bucket).remove(files.map((f) => `${id}/${f.name}`));
          if (rmErr) throw rmErr;
          if (files.length < 100) break;
        }
      }
      for (const table of ["progress_photos", "user_entitlements", "entries", "weights", "water_logs", "user_badges", "meal_analysis_usage"] as const) {
        const { error: e } = await supabaseAdmin.from(table).delete().eq("user_id", id);
        if (e) throw e;
      }
      const r1 = await supabaseAdmin.from("referrals").delete().eq("inviter_id", id);
      if (r1.error) throw r1.error;
      const r2 = await supabaseAdmin.from("referrals").delete().eq("invitee_id", id);
      if (r2.error) throw r2.error;
      const p = await supabaseAdmin.from("profiles").delete().eq("id", id);
      if (p.error) throw p.error;
      const { error: delErr } = await supabaseAdmin.auth.admin.deleteUser(id);
      if (delErr) throw delErr;
      return { ok: true };
    } catch (e) {
      console.error("deleteAccount failed", e instanceof Error ? e.message : e);
      return { ok: false };
    }
  });
