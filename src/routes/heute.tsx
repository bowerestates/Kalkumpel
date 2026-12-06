import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame, Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import emptyPlate from "@/assets/empty-plate.png";
import { Button } from "@/components/ui/button";
import { DecimalInput } from "@/components/decimal-input";
import { WeekStrip } from "@/components/week-strip";
import { WaterTab } from "@/components/water-card";
import { ScanGuide } from "@/components/scan-guide";
import { Card, PrimaryButton, Ring, Shell, macroColors } from "@/components/kk";
import { useT } from "@/lib/i18n";
import { parseDecimal, useFormat } from "@/lib/format";
import { calcStreak, setState, todayKey, uid, useStore, type Entry, type Meal } from "@/lib/store";
import { cn, useMounted } from "@/lib/utils";

export const Route = createFileRoute("/heute")({
  head: () => ({
    meta: [
      { title: "Heute – Kalkumpel" },
      { name: "description", content: "Dein Tagesüberblick: Kalorien, Makros und Mahlzeiten." },
      { property: "og:title", content: "Heute – Kalkumpel" },
      { property: "og:description", content: "Kalorien und Makros auf einen Blick." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Today,
});

const meals: { k: Meal; icon: string }[] = [
  { k: "breakfast", icon: "🥐" },
  { k: "lunch", icon: "🥗" },
  { k: "dinner", icon: "🍝" },
  { k: "snacks", icon: "🍎" },
];

function Today() {
  const t = useT();
  const targets = useStore((s) => s.targets);
  const name = useStore((s) => s.profile.name);
  const F = useFormat();
  const mounted = useMounted();
  const allEntries = useStore((s) => s.entries);
  const today = todayKey();
  const entries = allEntries.filter((e) => e.date === today);
  const streak = calcStreak(allEntries);
  const sum = entries.reduce(
    (a, e) => ({ kcal: a.kcal + e.kcal, protein: a.protein + e.protein, carbs: a.carbs + e.carbs, fat: a.fat + e.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const remaining = targets.kcal - Math.round(sum.kcal);
  const correction = entries.find((e) => e.correction);
  const [corOpen, setCorOpen] = useState(false);
  const [corSign, setCorSign] = useState<"+" | "-">("+");
  const [corValue, setCorValue] = useState<number | null>(null);

  function saveCorrection() {
    if (corValue === null || !(corValue > 0)) return;
    const kcal = (corSign === "+" ? 1 : -1) * Math.round(corValue);
    setState((s) => {
      const existing = s.entries.find((e) => e.date === today && e.correction);
      if (existing) return { entries: s.entries.map((e) => (e.id === existing.id ? { ...e, kcal, name: t("correction") } : e)) };
      const created: Entry = { id: uid(), date: today, meal: "snacks" as Meal, name: t("correction"), kcal, protein: 0, carbs: 0, fat: 0, correction: true };
      return { entries: [...s.entries, created] };
    });
    setCorOpen(false);
    setCorValue(null);
  }

  return (
    <Shell
      brand
      brandRight={
        <Link to="/fortschritt" className="flex items-center gap-1 rounded-full bg-card px-3 py-1.5 text-sm font-bold text-foreground">
          <Flame className="h-4 w-4 text-protein" /> {F.num(streak)}
        </Link>
      }
    >
      <header className="mb-6">
        <p className="text-sm text-muted-foreground">
          {mounted ? F.dateLong(new Date(), { weekday: "long", day: "numeric", month: "long" }) : ""}
        </p>
        <h1 className="text-xl font-bold text-foreground">{name ? t("hello", { name }) : t("helloAnon")}</h1>
      </header>

      <WeekStrip entries={allEntries} kcalTarget={targets.kcal} />

      <Card className="flex flex-col items-center">
        <Ring value={sum.kcal} max={targets.kcal} size={200} stroke={16}>
          <span className="text-5xl font-extrabold text-foreground">{F.num(Math.abs(remaining))}</span>
          <span className="text-sm text-muted-foreground">{remaining >= 0 ? `kcal ${t("remaining")}` : "kcal +"}</span>
        </Ring>
        <div className="mt-5 grid w-full grid-cols-2 text-center">
          <div>
            <p className="text-xl font-bold text-foreground">{F.num(sum.kcal)}</p>
            <p className="text-xs text-muted-foreground">{t("consumed")}</p>
          </div>
          <div>
            <p className="text-xl font-bold text-foreground">{F.num(targets.kcal)}</p>
            <p className="text-xs text-muted-foreground">{t("goal")}</p>
          </div>
        </div>
      </Card>

      <div className="mt-3 grid grid-cols-3 gap-3">
        {(["protein", "carbs", "fat"] as const).map((k) => (
          <Card key={k} className="flex flex-col items-center p-3">
            <Ring value={sum[k]} max={targets[k]} size={68} stroke={7} color={macroColors[k]}>
              <span className="text-sm font-bold text-foreground">{F.num(sum[k])}</span>
            </Ring>
            <p className="mt-2 text-xs font-medium text-foreground">{t(k)}</p>
            <p className="text-xs text-muted-foreground">/ {F.num(targets[k])} g</p>
          </Card>
        ))}
      </div>

      <WaterTab />

      <div className="mt-6">
        <ScanGuide />
      </div>

      <Card className="mt-6 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-foreground">{t("quickCorrection")}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("quickCorrectionSub")}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => { setCorOpen(!corOpen); setCorValue(null); }}>
            {corOpen ? t("close") : t("adjust")}
          </Button>
        </div>
        {correction && (
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-secondary px-3 py-2 text-sm">
            <span className="font-medium text-foreground">
              {t("correctionToday", { n: correction.kcal > 0 ? `+${F.kcal(correction.kcal)}` : F.kcal(correction.kcal) })}
            </span>
            <button
              aria-label={t("deleteCorrection")}
              onClick={() => setState((s) => ({ entries: s.entries.filter((e) => e.id !== correction.id) }))}
              className="p-1 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
        {corOpen && (
          <div className="mt-3 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex overflow-hidden rounded-full border border-border text-xs">
                <button
                  type="button"
                  aria-pressed={corSign === "+"}
                  onClick={() => setCorSign("+")}
                  className={cn("flex items-center gap-1 px-3 py-2 font-medium", corSign === "+" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
                >
                  <Plus className="h-3.5 w-3.5" /> {t("moreEaten")}
                </button>
                <button
                  type="button"
                  aria-pressed={corSign === "-"}
                  onClick={() => setCorSign("-")}
                  className={cn("flex items-center gap-1 px-3 py-2 font-medium", corSign === "-" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
                >
                  <Minus className="h-3.5 w-3.5" /> {t("tooMuch")}
                </button>
              </div>
              <div className="flex flex-1 items-center gap-1.5 rounded-2xl border border-border px-3">
                <DecimalInput
                  value={corValue}
                  onValueChange={setCorValue}
                  aria-label={t("quickCorrection")}
                  placeholder="0"
                  className="w-full bg-transparent py-2 text-sm outline-none"
                />
                <span className="text-xs text-muted-foreground">kcal</span>
              </div>
            </div>
            <PrimaryButton onClick={saveCorrection} disabled={corValue === null}>{t("applyCorrection")}</PrimaryButton>
          </div>
        )}
      </Card>

      {!entries.some((e) => !e.correction) && (
        <Card className="mt-6 flex flex-col items-center p-6 text-center">
          <img src={emptyPlate} alt="" loading="lazy" width={816} height={816} className="h-32 w-32 object-contain" />
          <h2 className="mt-2 text-lg font-bold text-foreground">{t("emptyMealsTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("emptyMealsText")}</p>
          <Link to="/erfassen" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground"><Plus className="h-5 w-5" />{t("emptyMealsAction")}</Link>
        </Card>
      )}

      <div className="mt-6 space-y-3">
        {meals.map(({ k, icon }) => {
          const list = entries.filter((e) => e.meal === k && !e.correction);
          const kcal = Math.round(list.reduce((a, e) => a + e.kcal, 0));
          return (
            <Card key={k} className="p-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{t(k)}</p>
                  <p className="text-xs text-muted-foreground">{F.kcal(kcal)}</p>
                </div>
                <Link
                  to="/erfassen"
                  search={{ meal: k }}
                  aria-label={t("addFood")}
                  className="rounded-full bg-primary p-2 text-primary-foreground"
                >
                  <Plus className="h-5 w-5" />
                </Link>
              </div>
              {list.length > 0 ? (
                <ul className="mt-3 divide-y divide-border border-t border-border">
                  {list.map((e) => (
                    <li key={e.id} className="flex items-center gap-2 py-2 text-sm">
                      <Link to="/mahlzeit/$id" params={{ id: e.id }} className="min-w-0 flex-1 text-left text-foreground hover:text-primary">{e.name}</Link>
                      <span className="text-muted-foreground">{F.kcal(e.kcal)}</span>
                      <button
                        aria-label={t("delete")}
                        onClick={() => setState((s) => ({ entries: s.entries.filter((x) => x.id !== e.id) }))}
                        className="p-1 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">{t("nothingYet")}</p>
              )}
            </Card>
          );
        })}
      </div>
    </Shell>
  );
}
