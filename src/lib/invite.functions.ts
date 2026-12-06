import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Records that the signed-in user joined via a friend's invite code. Caller is verified from their token. */
export const redeemInvite = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ code: z.string().regex(/^[0-9a-f]{8}$/i), accessToken: z.string().min(10) }).parse(data))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: u, error } = await supabaseAdmin.auth.getUser(data.accessToken);
    if (error || !u.user) return { ok: false };
    const { data: ok, error: rpcError } = await supabaseAdmin.rpc("redeem_invite", { _code: data.code, _invitee: u.user.id });
    if (rpcError) { console.error("redeem_invite failed", rpcError.message); return { ok: false }; }
    return { ok: !!ok };
  });
