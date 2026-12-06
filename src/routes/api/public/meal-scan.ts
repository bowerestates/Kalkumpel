// Native-app endpoint: POST JSON { image: "data:image/...", lang: "de"|"en" }
// with header Authorization: Bearer <Supabase anonymous-device access token>. Token is required.
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({ image: z.string().startsWith("data:image/").max(4_000_000), lang: z.enum(["de", "en"]) });
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

export const Route = createFileRoute("/api/public/meal-scan")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: cors }),
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
        if (!token) return Response.json({ ok: false, reason: "error", message: "unauthorized" }, { status: 401, headers: cors });
        let body: z.infer<typeof Body>;
        try { body = Body.parse(await request.json()); }
        catch { return Response.json({ ok: false, reason: "error", message: "invalid request" }, { status: 400, headers: cors }); }
        const { runMealScan } = await import("@/lib/meal-scan.server");
        const result = await runMealScan(body.image, body.lang, token);
        const status = result.ok ? 200 : result.message === "unauthorized" ? 401 : result.reason === "quota" ? 429 : result.reason === "notFood" ? 422 : result.reason === "credits" ? 402 : 502;
        return Response.json(result, { status, headers: { ...cors, "Cache-Control": "no-store" } });
      },
    },
  },
});
