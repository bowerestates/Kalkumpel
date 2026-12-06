import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Bell } from "lucide-react";
import { Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { TimePicker } from "@/components/time-picker";
import { useT } from "@/lib/i18n";
import { reminderIds, validReminderTime, type ReminderId } from "@/lib/reminders";
import { setState, useStore } from "@/lib/store";

export const Route = createFileRoute("/erinnerungen")({
  head: () => ({ meta: [
    { title: "Erinnerungen ans Erfassen – Kalkumpel" },
    { name: "description", content: "Speichere Deine bevorzugten Zeiten für Mahlzeiten und den Tagesabschluss." },
    { property: "og:title", content: "Erinnerungen ans Erfassen – Kalkumpel" },
    { property: "og:description", content: "Deine persönlichen Mahlzeiten-Zeiten für Kalkumpel." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Reminders,
});

function Reminders() {
  const t = useT();
  const preferences = useStore((s) => s.reminders);
  const update = (id: ReminderId, patch: Partial<{ time: string; enabled: boolean }>) => {
    if (patch.time !== undefined && !validReminderTime(patch.time)) return;
    setState((s) => ({ reminders: { ...s.reminders, [id]: { ...s.reminders[id], ...patch } } }));
  };
  const row = (id: ReminderId) => {
    const label = id === "endOfDay" ? t("reminderEndOfDay") : t(id);
    const preference = preferences[id];
    return <div key={id} className="flex min-h-24 items-center gap-3 border-b border-border py-5 last:border-0">
      <label htmlFor={`time-${id}`} className="min-w-0 flex-1 text-sm font-semibold text-foreground">{label}</label>
      <TimePicker
        id={`time-${id}`}
        value={preference.time}
        onChange={(time) => update(id, { time })}
        ariaLabel={t("reminderTime", { meal: label })}
      />
      <Switch checked={preference.enabled} onCheckedChange={(enabled) => update(id, { enabled })}
        aria-label={t("reminderEnabled", { meal: label })} />
    </div>;
  };

  return <Shell>
    <Button variant="ghost" size="icon" className="mb-5 rounded-full bg-muted text-primary" asChild>
      <Link to="/einstellungen" aria-label={t("back")}><ArrowLeft /></Link>
    </Button>
    <h1 className="mb-7 text-3xl font-bold text-foreground">{t("remindersTitle")}</h1>
    <section className="border-y border-border" aria-label={t("mealFor")}>
      {reminderIds.filter((id) => id !== "endOfDay").map(row)}
    </section>
    <section className="mt-6 border-y border-border pb-5">
      {row("endOfDay")}
      <p className="text-sm text-muted-foreground">{t("reminderEndNote")}</p>
    </section>
    <p role="note" className="mt-6 flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
      <Bell className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{t("reminderNativeNote")}
    </p>
  </Shell>;
}