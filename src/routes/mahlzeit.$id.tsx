import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell } from "@/components/kk";
import { MealScoreReview } from "@/components/meal-score-review";
import { nutritionEvidence } from "@/lib/meal-score";
import { useT } from "@/lib/i18n";
import { calendarDate, useFormat } from "@/lib/format";
import { setState, useStore } from "@/lib/store";

export const Route = createFileRoute("/mahlzeit/$id")({
  head: () => ({
    meta: [
      { title: "Mahlzeit – Kalkumpel" },
      { name: "description", content: "Deine gespeicherte Mahlzeit ansehen und bearbeiten." },
      { property: "og:title", content: "Mahlzeit – Kalkumpel" },
      { property: "og:description", content: "Mahlzeit, Nährwerte und Mahlzeiten-Score im Detail." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MealDetail,
});

function MealDetail() {
  const { id } = Route.useParams();
  const t = useT();
  const F = useFormat();
  const navigate = useNavigate();
  const entry = useStore(s => s.entries.find(e => e.id === id && !e.correction));
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const back = () => navigate({ to: "/heute" });

  if (!entry) return <Shell>
    {ready && <div className="space-y-4 pt-10 text-center">
      <p className="text-foreground">{t("mealNotFound")}</p>
      <Link to="/heute" className="font-semibold text-primary">{t("back")}</Link>
    </div>}
  </Shell>;

  return <Shell>
    <p className="text-sm text-muted-foreground">{t(entry.meal)} · {F.dateLong(calendarDate(entry.date), { weekday: "long", day: "numeric", month: "long" })}</p>
    <h1 className="mb-5 text-3xl font-bold text-foreground">{t("mealReview")}</h1>
    <MealScoreReview key={entry.id} saved
      evidence={entry.mealEvidence ?? { source: "manual", meal: entry.meal, name: entry.name, ingredients: "", items: [{ name: entry.name, grams: null }], nutrition: nutritionEvidence(entry) }}
      score={entry.mealScore ?? null}
      onBack={back}
      onSave={(evidence, mealScore) => {
        setState(s => ({ entries: s.entries.map(item => item.id !== entry.id ? item : { ...item, name: evidence.name, kcal: evidence.nutrition.kcal ?? 0, protein: evidence.nutrition.protein ?? 0, carbs: evidence.nutrition.carbs ?? 0, fat: evidence.nutrition.fat ?? 0, mealEvidence: evidence, mealScore }) }));
        back();
      }} />
    <Button variant="ghost" className="mt-2 w-full text-destructive" onClick={() => {
      setState(s => ({ entries: s.entries.filter(x => x.id !== entry.id) }));
      back();
    }}><Trash2 className="h-4 w-4" />{t("deleteMeal")}</Button>
  </Shell>;
}
