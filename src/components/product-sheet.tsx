import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Card, PrimaryButton } from "@/components/kk";
import { DecimalInput } from "@/components/decimal-input";
import { scalePer100, type FoodProduct } from "@/lib/food-data";
import { useFormat } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Product detail sheet: brand, Nutri-Score, values per 100 g and a portion picker. */
export function ProductSheet({ product, onAdd, onBack }: { product: FoodProduct; onAdd: (grams: number) => void; onBack: () => void }) {
  const t = useT();
  const F = useFormat();
  const [grams, setGrams] = useState(Math.round(product.servingGrams ?? 100));
  const p = product.per100;
  const s = scalePer100(p, grams);
  const presets = [
    ...(product.servingGrams ? [{ label: t("portionServing", { g: F.decimal(product.servingGrams) }), g: product.servingGrams }] : []),
    ...[0.5, 1, 2].map((m) => ({ label: `${F.decimal(m)}× 100 g`, g: 100 * m })),
  ];
  const rows: { l: string; v: number | null; u: string; sub?: boolean }[] = [
    { l: t("kcal"), v: p.kcal, u: "kcal" }, { l: t("protein"), v: p.protein, u: "g" }, { l: t("carbs"), v: p.carbs, u: "g" },
    { l: t("sugarLabel"), v: p.sugar, u: "g", sub: true }, { l: t("fat"), v: p.fat, u: "g" }, { l: t("satFatLabel"), v: p.satFat, u: "g", sub: true },
    { l: t("fiberLabel"), v: p.fiber, u: "g" }, { l: t("saltLabel"), v: p.salt, u: "g" },
  ];
  return (
    <Card>
      <button onClick={onBack} aria-label={t("back")} className="mb-3 flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" />{t("back")}</button>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold text-foreground">{product.name}</p>
          {product.brand && <p className="text-xs text-muted-foreground">{product.brand}</p>}
        </div>
        {product.nutriScore && (
          <div className="shrink-0 rounded-xl bg-muted px-3 py-1.5 text-center" aria-label={`Nutri-Score ${product.nutriScore.toUpperCase()}`}>
            <p className="text-[10px] text-muted-foreground">Nutri-Score</p>
            <p className="text-xl font-extrabold text-primary">{product.nutriScore.toUpperCase()}</p>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs font-semibold text-muted-foreground">{t("nutritionPer100")}</p>
      <div className="mt-1 divide-y divide-border rounded-xl bg-muted px-3">
        {rows.map((r) => (
          <div key={r.l} className={cn("flex justify-between py-1.5 text-sm", r.sub && "pl-3 text-xs")}>
            <span className="text-muted-foreground">{r.l}</span>
            <span className="font-medium text-foreground">{r.v === null ? t("unknownValue") : `${r.u === "kcal" ? F.num(r.v) : F.decimal(r.v)} ${r.u}`}</span>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs font-semibold text-muted-foreground">{t("portion")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {presets.map((x) => (
          <button key={x.label} onClick={() => setGrams(Math.round(x.g))} className={cn("rounded-full px-3 py-1.5 text-xs font-medium", Math.round(x.g) === grams ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>{x.label}</button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <input type="range" min={5} max={Math.max(500, grams * 2)} step={5} value={grams} onChange={(e) => setGrams(Number(e.target.value))} aria-label={t("portion")} className="flex-1 accent-primary" />
        <DecimalInput value={grams} onValueChange={(v) => setGrams(v ?? 0)} aria-label={t("portion")} className="w-16 rounded-lg bg-muted px-2 py-1 text-right text-sm text-foreground outline-none" />
        <span className="text-xs text-muted-foreground">g</span>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        {[
          { l: "kcal", v: s.kcal, c: "text-primary" }, { l: t("protein"), v: s.protein, c: "text-protein" },
          { l: t("carbs"), v: s.carbs, c: "text-carbs" }, { l: t("fat"), v: s.fat, c: "text-fat" },
        ].map((m) => (
          <div key={m.l} className="rounded-xl bg-muted p-2">
            <p className={cn("font-bold", m.c)}>{m.v === null ? "–" : m.l === "kcal" ? F.num(m.v) : F.decimal(m.v)}</p>
            <p className="truncate text-[10px] text-muted-foreground">{m.l}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        {t(product.source === "bls" ? "sourceBls" : product.source === "usda" ? "sourceUsda" : "offAttribution")}{" "}
        <Link to="/lizenzen" className="underline">{t("licencesTitle")}</Link>
      </p>
      <PrimaryButton className="mt-4" disabled={!(grams > 0)} onClick={() => onAdd(grams)}>{t("addToLog")}</PrimaryButton>
    </Card>
  );
}
