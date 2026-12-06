import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseUsdaFood, type FoodProduct } from "./food-data";

export type UsdaResult = { ok: true; foods: (FoodProduct & { gtin?: string | undefined })[] } | { ok: false; status: number };

// Proxies public USDA FoodData Central search so the API key stays on the server.
export const searchUsda = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ query: z.string().trim().min(2).max(80) }).parse(d))
  .handler(async ({ data }): Promise<UsdaResult> => {
    const key = process.env["USDA_API_KEY"] || "DEMO_KEY";
    const url = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
    url.searchParams.set("api_key", key);
    url.searchParams.set("query", data.query);
    url.searchParams.set("pageSize", "15");
    url.searchParams.set("dataType", "Foundation,SR Legacy,Branded");
    try {
      const r = await fetch(url);
      if (!r.ok) return { ok: false, status: r.status };
      const j = (await r.json()) as { foods?: Parameters<typeof parseUsdaFood>[0][] };
      return { ok: true, foods: (j.foods ?? []).map(parseUsdaFood).filter((f) => f.per100.kcal > 0) };
    } catch {
      return { ok: false, status: 502 };
    }
  });
