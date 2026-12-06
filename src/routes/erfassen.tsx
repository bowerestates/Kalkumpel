import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Camera, PenLine, Plus, ScanBarcode, Search, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Card, PrimaryButton, Shell } from "@/components/kk";
import { MealScoreReview } from "@/components/meal-score-review";
import { nutritionEvidence, type MealEvidence, type SavedMealScore } from "@/lib/meal-score";
import { supabase } from "@/integrations/supabase/client";
import { parseOffProduct, sameGtin, searchStaples, stapleToProduct, scalePer100, type FoodProduct, type Staple } from "@/lib/food-data";
import { searchUsda } from "@/lib/food-data.functions";
import { ProductSheet } from "@/components/product-sheet";
import { useT } from "@/lib/i18n";
import { analyzeMeal } from "@/lib/meal-ai.functions";
import type { MealAnalysis } from "@/lib/meal-ai.server";
import { setState, todayKey, uid, useStore, type Meal } from "@/lib/store";
import { cn } from "@/lib/utils";
import { parseDecimal, useFormat } from "@/lib/format";
import { DecimalInput } from "@/components/decimal-input";

const FREE_LIMIT = 3;
interface Food { name: string; nameEn: string; kcal: number; protein: number; carbs: number; fat: number }
type LogFood = Omit<Food, "nameEn"> & { nameEn?: string; photoPath?: string | null; mealEvidence?: MealEvidence };

const MEALS: Meal[] = ["breakfast", "lunch", "dinner", "snacks"];

function defaultMeal(): Meal {
  const h = new Date().getHours();
  return h < 11 ? "breakfast" : h < 15 ? "lunch" : h < 21 ? "dinner" : "snacks";
}

export const Route = createFileRoute("/erfassen")({
  validateSearch: (s: Record<string, unknown>): { meal?: Meal } =>
    MEALS.includes(s["meal"] as Meal) ? { meal: s["meal"] as Meal } : {},
  head: () => ({
    meta: [
      { title: "Essen erfassen – Kalkumpel" },
      { name: "description", content: "Erfasse Mahlzeiten per Foto, Barcode oder von Hand." },
      { property: "og:title", content: "Essen erfassen – Kalkumpel" },
      { property: "og:description", content: "Foto, Barcode oder manuell – so schnell trägst Du Essen ein." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LogPage,
});

function LogPage() {
  const t = useT();
  const F = useFormat();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [meal, setMeal] = useState<Meal>(search.meal ?? defaultMeal());
  const [tab, setTab] = useState<"photo" | "manual" | "barcode">("photo");
  const [review, setReview] = useState<{ food: LogFood; evidence: MealEvidence } | null>(null);

  const add = (f: LogFood) => {
    setReview({ food: f, evidence: f.mealEvidence ?? { source: tab, meal, name: f.name, ingredients: "", items: [{ name: f.name, grams: null }], nutrition: nutritionEvidence(f) } });
  };
  const save = (evidence: MealEvidence, score: SavedMealScore | null) => {
    if (!review) return;
    const f = review.food;
    setState((s) => ({
      entries: [...s.entries, { id: uid(), date: todayKey(), meal: evidence.meal, name: evidence.name, kcal: evidence.nutrition.kcal ?? 0, protein: evidence.nutrition.protein ?? 0, carbs: evidence.nutrition.carbs ?? 0, fat: evidence.nutrition.fat ?? 0, photoPath: f.photoPath ?? null, mealEvidence: evidence, mealScore: score }],
    }));
    toast.success(t("added"));
    navigate({ to: "/heute" });
  };

  if (review) return <Shell><h1 className="mb-5 text-3xl font-bold text-foreground">{t("mealReview")}</h1><MealScoreReview evidence={review.evidence} onSave={save} onBack={() => setReview(null)} /></Shell>;

  const tabs = [
    { k: "photo" as const, icon: Camera, label: t("photo") },
    { k: "barcode" as const, icon: ScanBarcode, label: t("barcode") },
    { k: "manual" as const, icon: PenLine, label: t("manual") },
  ];

  return (
    <Shell>
      <h1 className="mb-4 text-3xl font-bold text-foreground">{t("log")}</h1>
      <p className="mb-2 text-sm text-muted-foreground">{t("mealFor")}</p>
      <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5">
        {MEALS.map((m) => (
          <button
            key={m}
            onClick={() => setMeal(m)}
            className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-medium", meal === m ? "bg-primary text-primary-foreground" : "bg-card text-foreground")}
          >
            {t(m)}
          </button>
        ))}
      </div>
      <div className="mb-5 grid grid-cols-3 gap-1 rounded-2xl bg-card p-1">
        {tabs.map(({ k, icon: Icon, label }) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={cn("flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium", tab === k ? "bg-muted text-foreground" : "text-muted-foreground")}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>
      {tab === "photo" && <PhotoTab onAdd={add} meal={meal} />}
      {tab === "barcode" && <BarcodeTab onAdd={add} meal={meal} />}
      {tab === "manual" && <ManualTab onAdd={add} meal={meal} />}
    </Shell>
  );
}


const GUEST_KEY = "kalkumpel-scans-v1";
function guestUsed(): number {
  try {
    const v = JSON.parse(localStorage.getItem(GUEST_KEY) ?? "null") as { date: string; count: number } | null;
    return v && v.date === todayKey() ? v.count : 0;
  } catch {
    return 0;
  }
}
function bumpGuest() {
  localStorage.setItem(GUEST_KEY, JSON.stringify({ date: todayKey(), count: guestUsed() + 1 }));
}

async function shrink(file: File): Promise<{ dataUrl: string; blob: Blob }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const context = c.getContext("2d");
  if (!context) throw new Error("Image unavailable");
  context.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((resolve, reject) => c.toBlob((b) => b ? resolve(b) : reject(new Error("Image unavailable")), "image/jpeg", 0.82));
  return { dataUrl: c.toDataURL("image/jpeg", 0.82), blob };
}

function PhotoTab({ onAdd, meal }: { onAdd: (f: LogFood) => void; meal: Meal }) {
  const t = useT();
  const F = useFormat();
  const lang = useStore((s) => s.lang);
  const navigate = useNavigate();
  const run = useServerFn(analyzeMeal);
  const ref = useRef<HTMLInputElement>(null);
  const [img, setImg] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<MealAnalysis | null>(null);
  const [items, setItems] = useState<EditItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [quotaHit, setQuotaHit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cameraDenied, setCameraDenied] = useState(false);

  useEffect(() => {
    let active = true;
    navigator.permissions
      ?.query?.({ name: "camera" as PermissionName })
      .then((s) => {
        if (active) setCameraDenied(s.state === "denied");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const onFile = async (file?: File) => {
    if (!file) return;
    setResult(null);
    setError(null);
    setQuotaHit(false);
    const { data: sess } = await supabase.auth.getSession();
    const token = sess.session?.access_token ?? null;
    if (!token && guestUsed() >= FREE_LIMIT) {
      setQuotaHit(true);
      return;
    }
    setImg(URL.createObjectURL(file));
    setBusy(true);
    try {
      const { dataUrl, blob } = await shrink(file);
      setBlob(blob);
      const r = await run({ data: { image: dataUrl, lang, accessToken: token } });
      if (r.ok) {
        if (!token) bumpGuest();
        setResult(r.result);
        setItems(r.result.items.map(toEdit));
      } else if (r.reason === "quota") setQuotaHit(true);
      else setError(t(r.reason === "notFood" ? "scanNotFood" : r.reason === "credits" ? "scanUnavailable" : r.message === "unauthorized" ? "scanSignedOut" : "scanError"));
    } catch {
      setError(t("scanError"));
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!result) return;
    setSaving(true);
    let photoPath: string | null = null;
    const { data: sess } = await supabase.auth.getSession();
    const user = sess.session?.user;
    if (user && blob) {
      const path = `${user.id}/${uid()}.jpg`;
      const { error: upErr } = await supabase.storage.from("meal-photos").upload(path, blob, { contentType: "image/jpeg" });
      if (!upErr) photoPath = path;
    }
    setSaving(false);
    const tot = totals(items);
    onAdd({ name: result.name, nameEn: result.name, kcal: Math.round(tot.kcal), protein: Math.round(tot.protein), carbs: Math.round(tot.carbs), fat: Math.round(tot.fat), photoPath,
      mealEvidence: { source: "photo", identificationConfidence: result.confidence, meal, name: result.name, ingredients: items.map(item => item.name).join(", "), items: items.map(item => ({ name: item.name, grams: item.grams })), nutrition: nutritionEvidence(tot) } });
  };

  if (quotaHit)
    return (
      <Card className="text-center">
        <p className="text-lg font-bold text-foreground">{t("scanQuotaTitle")}</p>
        <p className="mt-2 text-sm text-muted-foreground">{t("scanQuotaText", { n: FREE_LIMIT })}</p>
        <PrimaryButton className="mt-4" onClick={() => navigate({ to: "/paywall" })}>{t("scanQuotaCta")}</PrimaryButton>
      </Card>
    );

  return (
    <div className="space-y-4">
      <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
      <button
        disabled={busy}
        onClick={async () => {
          try {
            const s = await navigator.permissions?.query?.({ name: "camera" as PermissionName });
            setCameraDenied(s?.state === "denied");
          } catch {
            /* permission API unavailable – let the picker handle it */
          }
          ref.current?.click();
        }}
        className="relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-primary/50 bg-card text-center"
      >
        {img ? (
          <>
            <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />
            {busy && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/70">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="mt-3 font-medium text-foreground">{t("analyzing")}</p>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="rounded-full bg-primary/15 p-5 text-primary"><Camera className="h-10 w-10" /></div>
            <p className="mt-4 max-w-[16rem] text-muted-foreground">{t("photoHint")}</p>
            <span className="mt-4 rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">{t("choosePhoto")}</span>
          </>
        )}
      </button>
      {cameraDenied && (
        <Card>
          <p className="text-sm text-foreground">{t("cameraDenied")}</p>
        </Card>
      )}
      <p className="px-1 text-xs text-muted-foreground">{t("photoCameraHint")}</p>
      {error && <Card><p className="text-sm text-foreground">{error}</p></Card>}
      {result && (
        <Card>
          <p className="text-xs text-muted-foreground">{t("detected")}</p>
          <p className="mt-1 text-lg font-bold text-foreground">{result.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("reviewHint")}</p>
          <ItemEditor items={items} setItems={setItems} />
          <Macros f={{ name: result.name, nameEn: result.name, ...totals(items) }} />
          {items.some((it) => it.bls) && <p className="mt-3 text-xs text-muted-foreground">{t("groundedHint")}</p>}
          <p className="mt-3 text-xs text-muted-foreground">{t("aiDisclaimer")}</p>
          <PrimaryButton className="mt-4" disabled={saving || items.length === 0} onClick={() => void save()}>{t("addToLog")}</PrimaryButton>
        </Card>
      )}
    </div>
  );
}

interface EditItem { id: string; name: string; grams: number; bls?: string | undefined; per: { kcal: number; protein: number; carbs: number; fat: number } }
const toEdit = (it: MealAnalysis["items"][number]): EditItem => {
  const g = it.grams > 0 ? it.grams : 100;
  return { id: uid(), name: it.name, grams: Math.round(g), bls: it.bls?.name, per: { kcal: it.kcal / g, protein: it.protein / g, carbs: it.carbs / g, fat: it.fat / g } };
};
function totals(items: EditItem[]) {
  const r = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const it of items) for (const k of Object.keys(r) as (keyof typeof r)[]) r[k] += it.per[k] * it.grams;
  return r;
}

function ItemEditor({ items, setItems }: { items: EditItem[]; setItems: (f: (i: EditItem[]) => EditItem[]) => void }) {
  const t = useT();
  const F = useFormat();
  const [adding, setAdding] = useState(false);
  const [n, setN] = useState({ name: "", grams: "100", kcal: "" });
  const upd = (id: string, p: Partial<EditItem>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)));
  return (
    <div className="mt-3 space-y-2">
      {items.map((it) => (
        <div key={it.id} className="rounded-xl bg-muted p-3">
          <div className="flex items-center gap-2">
            <input value={it.name} onChange={(e) => upd(it.id, { name: e.target.value })} aria-label={t("foodName")} className="min-w-0 flex-1 bg-transparent font-medium text-foreground outline-none" />
            {it.bls && <span title={it.bls} className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">{t("blsTag")}</span>}
            <button aria-label={t("remove")} onClick={() => setItems((xs) => xs.filter((x) => x.id !== it.id))} className="text-muted-foreground"><Trash2 className="h-4 w-4" /></button>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <input type="range" min={5} max={Math.max(500, it.grams * 2)} step={5} value={it.grams} onChange={(e) => upd(it.id, { grams: Number(e.target.value) })} aria-label={t("portion")} className="flex-1 accent-primary" />
            <DecimalInput value={it.grams} onValueChange={(value) => upd(it.id, { grams: value ?? 0 })} aria-label={t("portion")} className="w-16 rounded-lg bg-card px-2 py-1 text-right text-sm text-foreground outline-none" />
            <span className="text-xs text-muted-foreground">g</span>
            <span className="w-16 text-right text-sm font-semibold text-primary">{F.kcal(it.per.kcal * it.grams)}</span>
          </div>
        </div>
      ))}
      {adding ? (
        <div className="space-y-2 rounded-xl border border-border p-3">
          <input value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} placeholder={t("foodName")} className="w-full rounded-lg bg-muted px-3 py-2 text-foreground outline-none placeholder:text-muted-foreground" />
          <div className="grid grid-cols-2 gap-2">
            <input type="text" inputMode="decimal" value={n.grams} onChange={(e) => setN({ ...n, grams: e.target.value })} placeholder="g" className="rounded-lg bg-muted px-3 py-2 text-foreground outline-none" />
            <input type="text" inputMode="decimal" value={n.kcal} onChange={(e) => setN({ ...n, kcal: e.target.value })} placeholder="kcal" className="rounded-lg bg-muted px-3 py-2 text-foreground outline-none" />
          </div>
          <button
            disabled={!n.name.trim() || !(parseDecimal(n.kcal) > 0) || !(parseDecimal(n.grams) > 0)}
            onClick={() => {
              const g = parseDecimal(n.grams);
              setItems((xs) => [...xs, { id: uid(), name: n.name.trim(), grams: g, per: { kcal: parseDecimal(n.kcal) / g, protein: 0, carbs: 0, fat: 0 } }]);
              setN({ name: "", grams: "100", kcal: "" });
              setAdding(false);
            }}
            className="w-full rounded-lg bg-primary py-2 font-semibold text-primary-foreground disabled:opacity-50"
          >
            {t("addItem")}
          </button>
        </div>
      ) : (
        <button onClick={() => setAdding(true)} className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2.5 text-sm font-medium text-foreground">
          <Plus className="h-4 w-4" /> {t("addSide")}
        </button>
      )}
    </div>
  );
}

function Macros({ f }: { f: Food }) {
  const t = useT();
  const F = useFormat();
  return (
    <div className="mt-3 grid grid-cols-4 gap-2 text-center">
      {[
        { l: "kcal", v: f.kcal, c: "text-primary" },
        { l: t("protein"), v: f.protein, c: "text-protein" },
        { l: t("carbs"), v: f.carbs, c: "text-carbs" },
        { l: t("fat"), v: f.fat, c: "text-fat" },
      ].map((m) => (
        <div key={m.l} className="rounded-xl bg-muted p-2">
          <p className={cn("font-bold", m.c)}>{m.l === "kcal" ? F.num(m.v) : F.decimal(m.v)}</p>
          <p className="truncate text-[10px] text-muted-foreground">{m.l}</p>
        </div>
      ))}
    </div>
  );
}

async function lookupOff(code: string): Promise<FoodProduct | null> {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_de,brands,nutriments,serving_quantity,ingredients_text,ingredients_text_de,nutriscore_grade`);
  if (!r.ok) return null;
  const j = (await r.json()) as { status?: number; product?: Record<string, unknown> };
  return j.status === 1 && j.product ? parseOffProduct(code, j.product) : null;
}

function productToFood(p: FoodProduct, grams: number, meal: Meal, label: string): LogFood {
  const s = scalePer100(p.per100, grams);
  const name = `${p.name} (${label})`;
  return { name, nameEn: name, kcal: Math.round(s.kcal), protein: Math.round(s.protein ?? 0), carbs: Math.round(s.carbs ?? 0), fat: Math.round(s.fat ?? 0),
    mealEvidence: { source: p.source === "off" ? "barcode" : "manual", meal, name: p.name, ingredients: p.ingredients, items: [{ name: p.name, grams }],
      // Total sugar is not added sugar, so addedSugar stays unknown.
      nutrition: { kcal: s.kcal, protein: s.protein, carbs: s.carbs, fat: s.fat, fiber: s.fiber, saturatedFat: s.satFat, salt: s.salt, addedSugar: null } } };
}

function BarcodeTab({ onAdd, meal }: { onAdd: (f: LogFood) => void; meal: Meal }) {
  const t = useT();
  const F = useFormat();
  const lang = useStore((s) => s.lang);
  const usda = useServerFn(searchUsda);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [prod, setProd] = useState<FoodProduct | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [staples, setStaples] = useState<Staple[]>([]);
  const [online, setOnline] = useState<{ query: string; foods: FoodProduct[] } | null>(null);
  const [onlineError, setOnlineError] = useState(false);
  const [scanning, setScanning] = useState(false);
  useEffect(() => { void import("@/data/bls-staples.json").then((m) => setStaples(m.default as Staple[])); }, []);
  const query = q.trim();
  const isCode = /^\d{8,14}$/.test(query);
  const results = isCode ? [] : searchStaples(staples, query, lang);
  const lookup = async (code = query) => {
    setBusy(true); setNotFound(false); setProd(null);
    try {
      let p = await lookupOff(code);
      if (!p) {
        const r = await usda({ data: { query: code } });
        p = r.ok ? r.foods.find((f) => f.gtin && sameGtin(f.gtin, code)) ?? null : null;
      }
      if (p) setProd(p); else setNotFound(true);
    } catch { setNotFound(true); } finally { setBusy(false); }
  };
  const searchOnline = async () => {
    setBusy(true); setOnlineError(false);
    try {
      const r = await usda({ data: { query } });
      if (r.ok) setOnline({ query, foods: r.foods }); else setOnlineError(true);
    } catch { setOnlineError(true); } finally { setBusy(false); }
  };
  if (prod) return <ProductSheet product={prod} onBack={() => setProd(null)} onAdd={(g) => onAdd(productToFood(prod, g, meal, `${F.decimal(g)} g`))} />;
  const row = (p: FoodProduct) => (
    <button key={p.id} onClick={() => setProd(p)} className="flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-left">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-foreground">{p.name}</p>
        <p className="text-xs text-muted-foreground">
          {p.brand ? `${p.brand} · ` : ""}{F.decimal(p.per100.protein ?? 0)} g {t("protein")} · {F.decimal(p.per100.carbs ?? 0)} g {t("carbs")} · {F.decimal(p.per100.fat ?? 0)} g {t("fat")}
        </p>
      </div>
      <div className="text-right"><p className="font-bold text-primary">{F.num(p.per100.kcal)}</p><p className="text-[10px] text-muted-foreground">{t("per100")}</p></div>
    </button>
  );
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{t("foodSearchHint")}</p>
      <button onClick={() => setScanning(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 font-semibold text-primary-foreground">
        <ScanBarcode className="h-5 w-5" /> {t("scanWithCamera")}
      </button>
      {scanning && <CameraScanner onClose={() => setScanning(false)} onCode={(code) => { setScanning(false); setQ(code); void lookup(code); }} />}
      <form onSubmit={(e) => { e.preventDefault(); if (isCode) void lookup(); else if (query.length >= 2) void searchOnline(); }} className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4">
        <Search className="h-5 w-5 text-muted-foreground" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setNotFound(false); setOnline(null); setOnlineError(false); }} inputMode="search" aria-label={t("search")} placeholder="Magerquark · 4001724819806" className="w-full bg-transparent py-3.5 text-foreground outline-none" />
        {isCode && <button type="submit" disabled={busy} className="shrink-0 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">{busy ? "…" : t("lookup")}</button>}
      </form>
      {notFound && <p className="text-center text-sm text-muted-foreground">{t("offNotFound")}</p>}
      {results.length > 0 && <p className="px-1 pt-2 text-xs text-muted-foreground">{t("blsResults")}</p>}
      {results.map((s) => row(stapleToProduct(s, lang)))}
      {!isCode && query.length >= 2 && !online && (
        <button disabled={busy} onClick={() => void searchOnline()} className="w-full rounded-2xl border border-dashed border-border py-3 text-sm font-medium text-primary">{busy ? "…" : t("usdaMore")}</button>
      )}
      {onlineError && <p className="text-center text-sm text-muted-foreground">{t("usdaError")}</p>}
      {online && <p className="px-1 pt-2 text-xs text-muted-foreground">{t("usdaResults")}</p>}
      {online?.foods.map(row)}
      {online && online.foods.length === 0 && results.length === 0 && <p className="py-6 text-center text-muted-foreground">{t("noResults")}</p>}
    </div>
  );
}

function CameraScanner({ onCode, onClose }: { onCode: (c: string) => void; onClose: () => void }) {
  const t = useT();
  const F = useFormat();
  const video = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState<"denied" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const onCodeRef = useRef(onCode);
  onCodeRef.current = onCode;
  useEffect(() => {
    let stop: (() => void) | undefined;
    let done = false;
    setRetrying(false);
    (async () => {
      try {
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        const reader = new BrowserMultiFormatReader();
        if (!video.current) return;
        const ctrl = await reader.decodeFromConstraints({ video: { facingMode: "environment" } }, video.current, (res) => {
          if (res && !done) {
            const text = res.getText();
            if (/^\d{8,14}$/.test(text)) { done = true; ctrl.stop(); navigator.vibrate?.(60); onCodeRef.current(text); }
          }
        });
        stop = () => ctrl.stop();
        if (done) ctrl.stop();
      } catch (e) {
        const name = e instanceof DOMException ? e.name : "";
        const denied = name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError";
        setErr(denied ? "denied" : "error");
      }
    })();
    return () => { done = true; stop?.(); };
  }, [attempt]);
  const retry = () => {
    setErr(null);
    setRetrying(true);
    setAttempt((a) => a + 1);
  };
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="flex items-center justify-between p-4">
        <p className="font-semibold text-foreground">{t("scanWithCamera")}</p>
        <button aria-label={t("close")} onClick={onClose} className="rounded-full bg-card p-2 text-foreground"><X className="h-5 w-5" /></button>
      </div>
      <div className="relative flex-1 overflow-hidden">
        <video ref={video} playsInline muted className="h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-x-8 top-1/2 h-40 -translate-y-1/2 rounded-2xl border-4 border-primary" />
      </div>
      <div className="p-5 text-center">
        <p className="text-sm text-muted-foreground">{err ? t(err === "denied" ? "cameraDenied" : "cameraError") : t("cameraHint")}</p>
        {err === "denied" && (
          <button onClick={retry} disabled={retrying} className="mt-3 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
            {retrying ? "…" : t("retry")}
          </button>
        )}
      </div>
    </div>
  );
}

function ManualTab({ onAdd, meal }: { onAdd: (f: LogFood) => void; meal: Meal }) {
  const t = useT();
  const F = useFormat();
  const [f, setF] = useState({ name: "", kcal: "", protein: "", carbs: "", fat: "" });
  const fields = [
    { k: "kcal", l: t("kcal"), u: "kcal" },
    { k: "protein", l: t("protein"), u: "g" },
    { k: "carbs", l: t("carbs"), u: "g" },
    { k: "fat", l: t("fat"), u: "g" },
  ] as const;
  const valid = f.name.trim() && parseDecimal(f.kcal) > 0 && fields.every(({ k }) => f[k].trim() === "" || (Number.isFinite(parseDecimal(f[k])) && parseDecimal(f[k]) >= 0));
  return (
    <div className="space-y-3">
      <input
        value={f.name}
        onChange={(e) => setF({ ...f, name: e.target.value })}
        placeholder={t("foodName")}
        className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-foreground outline-none placeholder:text-muted-foreground"
      />
      <div className="grid grid-cols-2 gap-3">
        {fields.map((x) => (
          <label key={x.k} className="rounded-2xl border border-border bg-card px-4 py-2">
            <span className="text-xs text-muted-foreground">{x.l}</span>
            <div className="flex items-center">
              <input
                type="text"
                inputMode="decimal"
                value={f[x.k]}
                onChange={(e) => setF({ ...f, [x.k]: e.target.value })}
                className="w-full bg-transparent text-xl font-bold text-foreground outline-none"
              />
              <span className="text-sm text-muted-foreground">{x.u}</span>
            </div>
          </label>
        ))}
      </div>
      <PrimaryButton
        disabled={!valid}
        onClick={() =>
          onAdd({ name: f.name.trim(), nameEn: f.name.trim(), kcal: parseDecimal(f.kcal), protein: parseDecimal(f.protein) || 0, carbs: parseDecimal(f.carbs) || 0, fat: parseDecimal(f.fat) || 0,
            mealEvidence: { source: "manual", meal, name: f.name.trim(), ingredients: "", items: [{ name: f.name.trim(), grams: null }], nutrition: { kcal: parseDecimal(f.kcal), protein: f.protein === "" ? null : parseDecimal(f.protein), carbs: f.carbs === "" ? null : parseDecimal(f.carbs), fat: f.fat === "" ? null : parseDecimal(f.fat), fiber: null, addedSugar: null, saturatedFat: null, salt: null } } })
        }
      >
        {t("addToLog")}
      </PrimaryButton>
    </div>
  );
}
