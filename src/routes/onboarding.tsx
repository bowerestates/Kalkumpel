import { useFormat } from "@/lib/format";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowDown, ArrowUp, Minus, Camera, LayoutGrid, Mars, Venus, LineChart, ScanBarcode, Star, Users, Tv, Facebook, Instagram, Youtube, Music2, Search, ThumbsUp, ThumbsDown, Utensils, Salad, Sprout, Fish, WheatOff, BarChart3, Sandwich, Handshake, CalendarDays, Apple, Sun, Dumbbell, PersonStanding, UserRound, HeartHandshake, Check, Flame, Beef, Wheat, Droplet } from "lucide-react";
import { DecimalInput } from "@/components/decimal-input";
import { TrendChart, HeightPicker, WeightRuler } from "@/components/onboarding-widgets";
import { HealthOnboarding } from "@/components/health-onboarding";
import { detectHealthPlatform, emptyHealthSetup, type HealthSetup } from "@/lib/health-setup";

const SOURCES = [["friends", Users], ["tv", Tv], ["facebook", Facebook], ["tiktok", Music2], ["instagram", Instagram], ["google", Search], ["youtube", Youtube]] as const;
import { useEffect, useRef, useState } from "react";
import { Card, Choice, Logo, PrimaryButton, Ring, Shell, macroColors } from "@/components/kk";
import { useT } from "@/lib/i18n";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { MIN_AGE } from "@/lib/personal-details";
import { calcTargets, defaultProfile, getState, setState, type Activity, type Diet, type Gender, type Goal, type Pace, type Profile, paceGuide, todayKey } from "@/lib/store";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Dein Plan – Kalkumpel" },
      { name: "description", content: "Beantworte ein paar Fragen und erhalte Dein persönliches Kalorienziel." },
      { property: "og:title", content: "Dein Plan – Kalkumpel" },
      { property: "og:description", content: "In wenigen Schritten zu Deinem persönlichen Kalorien- und Makroziel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

const QUESTIONS = 20;

function Onboarding() {
  const t = useT();
  const F = useFormat();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(defaultProfile);
  const [genderPicked, setGenderPicked] = useState(false);
  const [goalPicked, setGoalPicked] = useState(false);
  const [workouts, setWorkouts] = useState<Workouts | null>(null);
  const [birth, setBirth] = useState({ d: 1, m: 0, y: 1995 });
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [ageBlocked, setAgeBlocked] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [tried, setTried] = useState<boolean | null>(null);
  const [unit, setUnit] = useState<"kg" | "lbs">("kg");
  const [obstacle, setObstacle] = useState<string | null>(null);
  const [accomplish, setAccomplish] = useState<string | null>(null);
  const [healthStage, setHealthStage] = useState(false);
  const [healthSetup, setHealthSetup] = useState<HealthSetup>(emptyHealthSetup());
  useEffect(() => { setHealthSetup(emptyHealthSetup(detectHealthPlatform(navigator.userAgent, navigator.maxTouchPoints))); }, []);
  const up = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const next = () => setStep((s) => s + 1);

  const finish = () => {
    const profile = { ...p, onboardingDetails: {
      birthDate: `${birth.y}-${String(birth.m + 1).padStart(2, "0")}-${String(birth.d).padStart(2, "0")}`,
      workouts, source, triedOtherApps: tried, obstacle, accomplishment: accomplish, weightUnit: unit, weeklyKg: p.weeklyKg, healthSetup,
    } };
    setState({ profile, targets: calcTargets(p), onboarded: true, weights: [{ date: todayKey(), kg: p.weight }] });
    navigate({ to: "/konto" });
  };

  return (
    <Shell nav={false} brand={false}>
      {step < QUESTIONS && !healthStage && (
        <div className="mb-8 flex items-center gap-3">
          <button
            aria-label={t("back")}
            onClick={() => (step === 0 ? navigate({ to: "/" }) : setStep(step - 1))}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((step + 1) / QUESTIONS) * 100}%` }} />
          </div>
        </div>
      )}

      {step === 0 && (
        <Q title={t("qGender")} subtitle={t("qGenderSub")} centered canNext={genderPicked} onNext={next}>
          {(["male", "female", "diverse"] as Gender[]).map((g) => (
            <Choice
              key={g}
              icon={g === "male" ? <Mars className="h-6 w-6" /> : g === "female" ? <Venus className="h-6 w-6" /> : <LayoutGrid className="h-6 w-6" />}
              title={t(`gender_${g}`)}
              selected={genderPicked && p.gender === g}
              onClick={() => { up({ gender: g }); setGenderPicked(true); }}
            />
          ))}
        </Q>
      )}
      {step === 1 && (
        <Q title={t("qWorkouts")} subtitle={t("qWorkoutsSub")} centered canNext={workouts !== null} onNext={next}>
          {(["low", "mid", "high"] as Workouts[]).map((w) => (
            <Choice
              key={w}
              icon={<Dots n={w} />}
              title={t(`wk_${w}`)}
              desc={t(`wk_${w}_d`)}
              selected={workouts === w}
              onClick={() => { setWorkouts(w); up({ activity: WORKOUT_ACTIVITY[w] }); }}
            />
          ))}
        </Q>
      )}
      {step === 2 && (
        <Q title={t("qBirth")} subtitle={t("qBirthSub")} centered canNext={ageConfirmed} onNext={() => { if (ageFrom(birth) < MIN_AGE) setAgeBlocked(true); else next(); }}>
          <BirthPicker value={birth} onChange={(d) => { setBirth(d); up({ age: ageFrom(d) }); if (ageFrom(d) < MIN_AGE) setAgeBlocked(true); }} />
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-border p-4 text-left text-sm text-foreground">
            <Checkbox className="mt-0.5" checked={ageConfirmed} onCheckedChange={(v) => { const on = v === true; if (on && ageFrom(birth) < MIN_AGE) { setAgeConfirmed(false); setAgeBlocked(true); } else setAgeConfirmed(on); }} />
            <span>{t("ageConfirm")}</span>
          </label>
          <AlertDialog open={ageBlocked} onOpenChange={setAgeBlocked}>
            <AlertDialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-2xl">
              <AlertDialogTitle>{t("ageTooYoungTitle")}</AlertDialogTitle>
              <AlertDialogDescription>{t("ageTooYoung")}</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => navigate({ to: "/" })}>{t("ageExit")}</AlertDialogCancel>
                <AlertDialogAction onClick={() => { setAgeConfirmed(false); setAgeBlocked(false); }}>{t("ageChangeDate")}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Q>
      )}
      {step === 3 && (
        <Q title={t("qSource")} canNext={source !== null} onNext={next}>
          {SOURCES.map(([k, Icon]) => (
            <Choice key={k} icon={<Icon className="h-6 w-6" />} title={t(`src_${k}`)} selected={source === k} onClick={() => setSource(k)} />
          ))}
        </Q>
      )}
      {step === 4 && (
        <Q title={t("qTried")} centered canNext={tried !== null} onNext={next}>
          <Choice icon={<ThumbsUp className="h-6 w-6" />} title={t("yes")} selected={tried === true} onClick={() => setTried(true)} />
          <Choice icon={<ThumbsDown className="h-6 w-6" />} title={t("no")} selected={tried === false} onClick={() => setTried(false)} />
        </Q>
      )}
      {step === 5 && (
        <Q title={t("qTrack")} centered onNext={next}>
          <TrendChart />
        </Q>
      )}
      {step === 6 && (
        <Q title={t("qHeight")} subtitle={t("qHeightSub")} centered onNext={next}>
          <HeightPicker cm={p.height} onChange={(v) => up({ height: v })} />
        </Q>
      )}
      {step === 7 && (
        <Q title={t("qWeight")} subtitle={t("qWeightSub")} centered onNext={next}>
          <WeightRuler kg={p.weight} label={t("currentWeight")} unit={unit} onUnitChange={setUnit} onChange={(v: number) => up({ weight: v })} />
        </Q>
      )}
      {step === 8 && (
        <Q title={t("qGoal")} subtitle={t("qGoalSub")} centered canNext={goalPicked} onNext={next}>
          {(["lose", "maintain", "gain"] as Goal[]).map((goal) => (
            <Choice
              key={goal}
              icon={goal === "lose" ? <ArrowDown className="h-6 w-6" /> : goal === "maintain" ? <Minus className="h-6 w-6" /> : <ArrowUp className="h-6 w-6" />}
              title={t(`goal_${goal}`)}
              selected={goalPicked && p.goal === goal}
              onClick={() => { up({ goal }); setGoalPicked(true); }}
            />
          ))}
        </Q>
      )}
      {step === 9 && (
        <Q title={t("qTarget")} centered onNext={next}>
          <WeightRuler kg={p.targetWeight} label={t("targetWeight")} unit={unit} onUnitChange={setUnit} onChange={(v: number) => up({ targetWeight: v })} />
        </Q>
      )}
      {step === 10 && <PlanStatement p={p} unit={unit} onNext={next} />}
      {step === 11 && (
        <Q title={t("qPace")} onNext={next}>
          <PaceSlider p={p} unit={unit} onChange={(kg) => up(kg === undefined ? {} : { weeklyKg: kg, pace: paceGuide(p).classify(kg) })} />
        </Q>
      )}
      {step === 12 && (
        <Q title={t("qActivity")} onNext={next}>
          {(["sedentary", "light", "moderate", "active", "very"] as Activity[]).map((a) => (
            <Choice key={a} title={t(`act_${a}`)} desc={t(`act_${a}_d`)} selected={p.activity === a} onClick={() => up({ activity: a })} />
          ))}
        </Q>
      )}
      {step === 13 && (
        <Q title={t("qDiet")} subtitle={t("qDietSub")} onNext={next}>
          {(["none", "vegetarian", "vegan", "pescetarian", "lowcarb"] as Diet[]).map((d) => {
            const Icon = DIET_ICONS[d];
            return <Choice key={d} icon={<Icon className="h-6 w-6" />} title={t(`diet_${d}`)} selected={p.diet === d} onClick={() => up({ diet: d })} />;
          })}
        </Q>
      )}
      {step === 14 && (
        <Q title={t("qStay")} subtitle={t("qStaySub")} centered onNext={next}>
          <StayVisual />
        </Q>
      )}
      {step === 15 && (
        <Q title={t("qObstacle")} centered canNext={obstacle !== null} onNext={next}>
          {OBSTACLES.map(([k, Icon]) => (
            <Choice key={k} icon={<Icon className="h-6 w-6" />} title={t(`obs_${k}`)} selected={obstacle === k} onClick={() => setObstacle(k)} />
          ))}
        </Q>
      )}
      {step === 16 && (
        <Q title={t("qAccomplish")} centered canNext={accomplish !== null} onNext={next}>
          {ACCOMPLISH.map(([k, Icon]) => (
            <Choice key={k} icon={<Icon className="h-6 w-6" />} title={t(`acc_${k}`)} selected={accomplish === k} onClick={() => setAccomplish(k)} />
          ))}
        </Q>
      )}
      {step === 17 && (
        <Q title={t("qPotential")} centered onNext={next}>
          <PotentialChart />
        </Q>
      )}
      {step === 18 && (
        <Q title={t("qCommunity")} centered onNext={next}>
          <CommunityVisual />
        </Q>
      )}
      {step === 19 && !healthStage && <Thanks onNext={() => setHealthStage(true)} />}
      {step === 19 && healthStage && <HealthOnboarding value={healthSetup} budget={calcTargets(p).kcal} onChange={setHealthSetup} onBack={() => setHealthStage(false)} onDone={() => { setHealthStage(false); next(); }} />}
      {step === 20 && <Calculating onDone={next} />}
      {step === 21 && <Reveal p={p} onNext={next} />}
      {step === 22 && <Features onNext={finish} />}
    </Shell>
  );
}

type Birth = { d: number; m: number; y: number };
function ageFrom(b: Birth) {
  const now = new Date();
  let a = now.getFullYear() - b.y;
  if (now.getMonth() < b.m || (now.getMonth() === b.m && now.getDate() < b.d)) a--;
  return Math.max(1, a);
}

const ROW = 44;
function Wheel({ items, index, onChange, className }: { items: string[]; index: number; onChange: (i: number) => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [cur, setCur] = useState(index);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ROW;
    setCur(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ROW)));
    setCur(i);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(i), 120);
  };
  return (
    <div
      ref={ref}
      onScroll={onScroll}
      className={`relative z-10 h-[220px] snap-y snap-mandatory overflow-y-scroll [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className ?? ""}`}
      style={{ maskImage: "linear-gradient(to bottom, transparent, black 35%, black 65%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, transparent, black 35%, black 65%, transparent)" }}
    >
      <div style={{ height: ROW * 2 }} />
      {items.map((it, i) => (
        <button
          type="button"
          key={it}
          onClick={() => ref.current?.scrollTo({ top: i * ROW, behavior: "smooth" })}
          className={`flex w-full snap-center items-center justify-center text-xl transition-colors ${i === cur ? "font-semibold text-foreground" : "text-muted-foreground"}`}
          style={{ height: ROW }}
        >
          {it}
        </button>
      ))}
      <div style={{ height: ROW * 2 }} />
    </div>
  );
}

function BirthPicker({ value, onChange }: { value: Birth; onChange: (b: Birth) => void }) {
  const F = useFormat();
  const t = useT();
  const months = Array.from({ length: 12 }, (_, i) => F.dateLong(new Date(2000, i, 1), { month: "long" }));
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: thisYear - 1920 + 1 }, (_, i) => String(1920 + i));
  const daysIn = new Date(value.y, value.m + 1, 0).getDate();
  const days = Array.from({ length: daysIn }, (_, i) => String(i + 1));
  const set = (patch: Partial<Birth>) => {
    const n = { ...value, ...patch };
    n.d = Math.min(n.d, new Date(n.y, n.m + 1, 0).getDate());
    onChange(n);
  };
  return (
    <div className="relative flex items-center gap-2" aria-label={t("qBirth")}>
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-11 -translate-y-1/2 rounded-full bg-muted" />
      <Wheel className="flex-[1.6]" items={months} index={value.m} onChange={(m) => set({ m })} />
      <Wheel className="flex-[0.7]" items={days} index={value.d - 1} onChange={(i) => set({ d: i + 1 })} />
      <Wheel className="flex-1" items={years} index={value.y - 1920} onChange={(i) => set({ y: 1920 + i })} />
    </div>
  );
}

type Workouts = "low" | "mid" | "high";
const WORKOUT_ACTIVITY: Record<Workouts, Activity> = { low: "light", mid: "moderate", high: "active" };

const DIET_ICONS: Record<Diet, typeof Utensils> = { none: Utensils, vegetarian: Salad, vegan: Sprout, pescetarian: Fish, lowcarb: WheatOff };

function Dots({ n }: { n: Workouts }) {
  const pts =
    n === "low" ? [[12, 12, 3.5]] :
    n === "mid" ? [[12, 7, 2.6], [7, 16, 2.6], [17, 16, 2.6]] :
    [[9, 5, 1.8], [15, 5, 1.8], [9, 12, 1.8], [15, 12, 1.8], [9, 19, 1.8], [15, 19, 1.8]];
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      {pts.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="currentColor" />)}
    </svg>
  );
}

function Person({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="12" cy="6.6" r="3.8" />
      <path d="M12 12.3c-3.9 0-7 3.1-7 7V20h14v-.7c0-3.9-3.1-7-7-7z" />
    </svg>
  );
}

function MedalPerson({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="12" cy="6.6" r="3.8" />
      <path d="M12 12.3c-3.9 0-7 3.1-7 7V20h14v-.7c0-3.9-3.1-7-7-7z" />
      <path d="M8.2 12.3 12 18.3 15.8 12.3 14 12.3 12 15.6 10 12.3z" style={{ fill: "var(--foreground)" }} />
      <circle cx="12" cy="17.6" r="2.1" style={{ fill: "var(--foreground)" }} />
    </svg>
  );
}

function StayVisual() {
  const t = useT();
  const F = useFormat();
  return (
    <div className="w-full max-w-sm rounded-4xl bg-muted p-6">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <p className="pt-4 text-center text-sm font-semibold text-foreground">{t("stayWithout")}</p>
          <div className="flex flex-1 items-center justify-center px-3 pb-4">
            <div className="flex w-full items-center justify-center rounded-2xl bg-muted py-8 text-muted-foreground">
              <Person className="h-10 w-10" />
            </div>
          </div>
        </div>
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <p className="pt-4 text-center text-sm font-semibold text-foreground">{t("stayWith")}</p>
          <div className="flex flex-1 items-center justify-center px-3 pb-4">
            <div className="flex w-full items-center justify-center rounded-2xl bg-foreground py-8 text-primary">
              <MedalPerson className="h-10 w-10" />
            </div>
          </div>
        </div>
      </div>
      <p className="mt-5 text-center text-sm text-muted-foreground">✓ {t("stayCaption")}</p>
    </div>
  );
}

const OBSTACLES = [["consistency", BarChart3], ["habits", Sandwich], ["support", Handshake], ["busy", CalendarDays], ["inspiration", Apple]] as const;
const ACCOMPLISH = [["healthy", Apple], ["energy", Sun], ["motivated", Dumbbell], ["body", PersonStanding]] as const;

function PotentialChart() {
  const t = useT();
  const F = useFormat();
  return (
    <div className="rounded-3xl border border-primary/40 bg-card p-5">
      <p className="mb-3 text-xl font-medium text-foreground">{t("potTitle")}</p>
      <svg viewBox="0 0 300 150" className="w-full" aria-hidden="true">
        <defs>
          <linearGradient id="potFill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--muted)" />
            <stop offset="1" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <line x1="10" y1="62" x2="290" y2="62" stroke="var(--border)" strokeDasharray="3 4" />
        <line x1="10" y1="100" x2="290" y2="100" stroke="var(--border)" strokeDasharray="3 4" />
        <path d="M12 102 L84 96 C100 92 130 70 150 62 C200 35 240 20 272 15 L272 140 L12 140 Z" fill="url(#potFill)" />
        {[84, 150, 272].map((x) => <line key={x} x1={x} y1="20" x2={x} y2="140" stroke="var(--border)" strokeDasharray="2 3" />)}
        <path d="M12 102 L84 96 C100 92 130 70 150 62 C200 35 240 20 272 15" fill="none" stroke="var(--primary)" strokeWidth="2.5" />
        <line x1="10" y1="140" x2="290" y2="140" stroke="var(--foreground)" />
        {[[12, 102], [84, 96], [150, 62]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />)}
        <circle cx="272" cy="15" r="12" fill="var(--primary)" />
        <g transform="translate(264 7)" stroke="var(--primary-foreground)" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 3h6v4a3 3 0 0 1-6 0z M5 4H3.5a1.5 1.5 0 0 0 0 3H5 M11 4h1.5a1.5 1.5 0 0 1 0 3H11 M8 10v3 M5.5 14h5" />
        </g>
      </svg>
      <div className="mt-1 grid grid-cols-[1fr_1fr_2fr] text-center text-sm text-muted-foreground">
        <span>{t("potDays3")}</span><span>{t("potDays7")}</span><span>{t("potDays30")}</span>
      </div>
      <p className="mt-5 text-center text-base text-muted-foreground">{t("potSub")}</p>
    </div>
  );
}

function CommunityVisual() {
  const t = useT();
  const F = useFormat();
  // Crowd of people, grouped like a photo from behind – three depth rows.
  const crowd = [
    { size: "h-9 w-9", icon: "h-4 w-4", overlap: "-space-x-2", n: 7 },
    { size: "h-11 w-11", icon: "h-5 w-5", overlap: "-space-x-3", n: 8 },
    { size: "h-14 w-14", icon: "h-7 w-7", overlap: "-space-x-3.5", n: 6 },
  ];
  let k = 0;
  return (
    <div className="flex min-h-[420px] w-full flex-col justify-center rounded-4xl bg-muted px-5 py-10">
      <div className="flex flex-col items-center gap-1.5">
        {crowd.map((row, r) => (
          <div key={r} className={`flex ${row.overlap}`}>
            {Array.from({ length: row.n }, (_, i) => {
              const idx = k++;
              return (
                <span
                  key={i}
                  className={`flex items-center justify-center rounded-full border-2 border-muted text-primary ${row.size} ${idx % 2 ? "bg-accent" : "bg-card"}`}
                >
                  <Person className={row.icon} />
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-9 text-center text-xl font-semibold text-foreground">{t("communityTitle")}</p>
      <p className="mx-auto mt-3 max-w-xs text-center text-base leading-relaxed text-muted-foreground">{t("communitySub")}</p>
    </div>
  );
}

function Thanks({ onNext }: { onNext: () => void }) {
  const t = useT();
  const F = useFormat();
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative flex h-56 w-56 items-center justify-center rounded-full bg-accent">
          <div className="flex h-40 w-40 items-center justify-center rounded-full bg-card">
            <HeartHandshake className="h-20 w-20 text-primary" strokeWidth={1.25} />
          </div>
        </div>
        <h1 className="mt-8 text-3xl font-bold tracking-tight text-foreground">{t("thanksTitle")}</h1>
        <p className="mt-2 text-base text-muted-foreground">{t("thanksSub")}</p>
        <div className="relative mt-10 w-full max-w-sm rounded-2xl bg-muted px-5 pb-5 pt-7">
          <div className="absolute left-1/2 top-0 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent">
            <UserRound className="h-5 w-5 text-primary" />
          </div>
          <p className="font-semibold text-foreground">{t("thanksCard")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("thanksCardSub")}</p>
        </div>
      </div>
      <PrimaryButton className="mt-6" onClick={onNext}>{t("next")}</PrimaryButton>
    </div>
  );
}

function Q({
  title,
  subtitle,
  centered = false,
  canNext = true,
  children,
  onNext,
}: {
  title: string;
  subtitle?: string;
  centered?: boolean;
  canNext?: boolean;
  children: React.ReactNode;
  onNext: () => void;
}) {
  const t = useT();
  const F = useFormat();
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
      {subtitle && <p className="mt-2 text-base text-muted-foreground">{subtitle}</p>}
      <div className={centered ? "flex flex-1 flex-col justify-center space-y-3 py-8" : "mt-6 flex-1 space-y-3"}>{children}</div>
      <PrimaryButton className="mt-6" disabled={!canNext} onClick={onNext}>{t("next")}</PrimaryButton>
    </div>
  );
}

function PlanStatement({ p, unit, onNext }: { p: Profile; unit: "kg" | "lbs"; onNext: () => void }) {
  const t = useT();
  const F = useFormat();
  const diffKg = Math.abs(p.weight - p.targetWeight);
  const amount = unit === "kg" ? diffKg : diffKg * 2.20462;
  const aKey = p.goal === "lose" ? "planLoseA" as const : p.goal === "gain" ? "planGainA" as const : "planMaintainA" as const;
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col">
      <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
        <h1 className="max-w-md text-3xl font-bold leading-snug tracking-tight text-foreground">
          {t(aKey)} <span className="text-primary">{F.num(amount, 1)} {unit}</span> {t("planB")}
        </h1>
        <p className="mt-4 max-w-sm text-base text-muted-foreground">{t("planSub")}</p>
      </div>
      <PrimaryButton onClick={onNext}>{t("next")}</PrimaryButton>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function Num({ label, unit, value, onChange }: { label: string; unit: string; value: number; onChange: (v: number) => void }) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4">
        <DecimalInput
          value={value}
          onValueChange={(next) => { if (next !== null) onChange(next); }}
          className="w-full bg-transparent py-4 text-2xl font-bold text-foreground outline-none"
        />
        <span className="text-muted-foreground">{unit}</span>
      </div>
    </Field>
  );
}

function Calculating({ onDone }: { onDone: () => void }) {
  const t = useT();
  const F = useFormat();
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPct((x) => Math.min(100, x + 1)), 45);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (pct >= 100) {
      const id = setTimeout(onDone, 500);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [pct, onDone]);
  const phases = [t("calcPh1"), t("calcPh2"), t("calcPh3"), t("calcPh4")];
  const phase = phases[Math.min(phases.length - 1, Math.floor(pct / 25))];
  const items = [t("kcalLabel"), t("carbs"), t("protein"), t("fat")];
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col justify-center">
      <p className="text-center text-7xl font-bold tracking-tight text-foreground">{F.num(pct)}%</p>
      <h2 className="mx-auto mt-6 max-w-xs text-center text-3xl font-bold leading-tight text-foreground">{t("calcTitle")}</h2>
      <div className="mt-8 h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-[width] duration-100" style={{ width: `${pct}%` }} />
      </div>
      <p key={phase} className="mt-5 animate-in fade-in text-center text-muted-foreground">{phase}</p>
      <div className="mt-8 rounded-3xl border border-border bg-card p-5">
        <p className="font-semibold text-foreground">{t("calcFor")}</p>
        <ul className="mt-3 space-y-3">
          {items.map((it, i) => {
            const done = pct >= ((i + 1) / items.length) * 100 - 2;
            return (
              <li key={it} className="flex items-center justify-between text-foreground">
                <span>• {it}</span>
                {done && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" strokeWidth={3} /></span>}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Reveal({ p, onNext }: { p: Profile; onNext: () => void }) {
  const t = useT();
  const F = useFormat();
  const tg = calcTargets(p);
  const diff = Math.abs(p.weight - p.targetWeight);
  const perWeek = p.weeklyKg ?? { slow: 0.25, normal: 0.5, fast: 0.75 }[p.pace];
  const date = new Date();
  date.setDate(date.getDate() + Math.max(1, Math.ceil(diff / perWeek)) * 7);
  const dateStr = F.dateLong(date);
  const kg = (n: number) => F.kg(Math.round(n * 10) / 10);
  const moving = p.goal !== "maintain" && diff > 0;
  const title = moving
    ? t(p.goal === "lose" ? "revealLose" : "revealGain", { amount: kg(diff), date: dateStr })
    : t("revealMaintain");
  const macros = [
    { k: "protein" as const, g: tg.protein, I: Beef },
    { k: "carbs" as const, g: tg.carbs, I: Wheat },
    { k: "fat" as const, g: tg.fat, I: Droplet },
  ];
  const down = p.goal === "lose";
  const curve = down ? "M10 14 C 90 14, 110 20, 160 50 S 230 86, 250 86" : "M10 86 C 90 86, 110 80, 160 50 S 230 14, 250 14";
  const endY = down ? 86 : 14;
  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-6 w-6" strokeWidth={3} /></span>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-foreground">{title}</h1>
      </div>
      {moving && (
        <div className="rounded-3xl border border-border bg-card p-5">
          <p className="text-lg font-semibold text-foreground">{t("revealProgress")}</p>
          <svg viewBox="0 0 270 110" className="mt-3 w-full text-primary">
            <defs><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".18" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
            <path d={`${curve} L250 92 L10 92 Z`} fill="url(#rv)" />
            <line x1="10" y1="92" x2="260" y2="92" stroke="var(--border)" strokeWidth="1.5" />
            <path d={curve} fill="none" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="10" cy={down ? 14 : 86} r="5" fill="var(--card)" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="250" cy={endY} r="5" fill="var(--card)" stroke="currentColor" strokeWidth="2.5" />
            <text x="250" y={down ? 62 : 40} textAnchor="end" fontSize="11" fontWeight="600" fill="var(--foreground)">{t("revealTarget")} {kg(p.targetWeight)}</text>
          </svg>
          <div className="mt-1 flex justify-between text-sm text-foreground"><span>{t("revealNow")}</span><span>{dateStr}</span></div>
        </div>
      )}
      <div className="rounded-3xl border border-border bg-card p-5">
        <p className="text-lg font-semibold text-foreground">{t("revealDaily")}</p>
        <p className="text-sm text-muted-foreground">{t("revealEdit")}</p>
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-border p-4">
          <span className="rounded-2xl bg-accent p-3 text-primary"><Flame className="h-6 w-6" /></span>
          <div><p className="text-4xl font-bold text-foreground">{F.num(tg.kcal)}</p><p className="text-sm text-muted-foreground">{t("kcalLabel")}</p></div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {macros.map(({ k, g, I }) => (
            <div key={k} className="rounded-2xl border border-border p-3">
              <I className="h-5 w-5" style={{ color: macroColors[k] }} />
              <p className="mt-2 text-xl font-bold text-foreground">{F.decimal(g)} g</p>
              <p className="text-xs text-muted-foreground">{t(k)}</p>
            </div>
          ))}
        </div>
      </div>
      <PrimaryButton onClick={onNext}>{t("revealGo")}</PrimaryButton>
    </div>
  );
}

const reviews = [
  { n: "Lena, 29", txt: "Endlich eine App, die nicht nervt. Foto machen – fertig. Schon 6 kg leichter!" },
  { n: "Tobias, 34", txt: "Die Makro-Ringe motivieren mich jeden Tag. Super einfach." },
  { n: "Mira, 41", txt: "Der Barcode-Scanner spart mir so viel Zeit beim Einkaufen." },
];

function Features({ onNext }: { onNext: () => void }) {
  const t = useT();
  const F = useFormat();
  const f = [
    { i: Camera, t: t("f1"), d: t("f1d") },
    { i: ScanBarcode, t: t("f2"), d: t("f2d") },
    { i: LineChart, t: t("f3"), d: t("f3d") },
  ];
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Logo size={40} />
        <h1 className="text-2xl font-bold text-foreground">{t("whyTitle")}</h1>
      </div>
      <div className="space-y-3">
        {f.map(({ i: Icon, t: title, d }) => (
          <Card key={title} className="flex items-start gap-4 p-4">
            <div className="rounded-2xl bg-primary/15 p-3 text-primary"><Icon className="h-6 w-6" /></div>
            <div>
              <p className="font-semibold text-foreground">{title}</p>
              <p className="text-sm text-muted-foreground">{d}</p>
            </div>
          </Card>
        ))}
      </div>
      <h2 className="pt-2 text-lg font-bold text-foreground">{t("reviews")}</h2>
      <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
        {reviews.map((r) => (
          <Card key={r.n} className="w-64 shrink-0 snap-start p-4">
            <div className="mb-2 flex gap-0.5 text-carbs">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
            </div>
            <p className="text-sm text-foreground">„{r.txt}“</p>
            <p className="mt-3 text-xs text-muted-foreground">{r.n}</p>
          </Card>
        ))}
      </div>
      <PrimaryButton onClick={onNext}>{t("next")}</PrimaryButton>
    </div>
  );
}

function PaceSlider({ p, unit, onChange }: { p: Profile; unit: "kg" | "lbs"; onChange: (kg: number | undefined) => void }) {
  const t = useT();
  const F = useFormat();
  const g = paceGuide(p);
  const kg = p.weeklyKg && p.weeklyKg >= g.min && p.weeklyKg <= g.max ? p.weeklyKg : g.rec;
  useEffect(() => { if (p.goal !== "maintain" && p.weeklyKg !== kg) onChange(kg); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  if (p.goal === "maintain") return <p className="rounded-2xl bg-muted p-5 text-foreground">{t("paceMaintain")}</p>;
  const cls = g.classify(kg);
  const shown = unit === "kg" ? kg : kg * 2.20462;
  const weeks = Math.max(1, Math.ceil(Math.abs(p.weight - p.targetWeight) / kg));
  const months = Math.round(weeks / 4.345);
  const span = months >= 2 ? `${F.num(months)} ${t("paceMonths")}` : months === 1 ? `1 ${t("paceMonth")}` : `${F.num(weeks)} ${t("paceWeeks")}`;
  const kcal = calcTargets({ ...p, weeklyKg: kg }).kcal;
  const labels = [["slow", "🐢", t("pace_slow")], ["normal", "🐇", t("paceRec")], ["fast", "🐆", t("pace_fast")]] as const;
  return (
    <div className="space-y-8 pt-4">
      <div className="text-center">
        <p className="text-base text-foreground">{t(p.goal === "gain" ? "paceSpeedGain" : "paceSpeedLose")}</p>
        <p className="mt-3 text-5xl font-bold text-foreground">{F.num(shown, 1)} {unit}</p>
      </div>
      <div className="grid grid-cols-3 text-center">
        {labels.map(([k, icon, label]) => (
          <div key={k} className={cls === k ? "text-primary" : "text-muted-foreground"}>
            <div className={`text-3xl ${cls === k ? "" : "grayscale opacity-60"}`} aria-hidden>{icon}</div>
            <p className="mt-1 text-sm font-medium">{label}</p>
          </div>
        ))}
      </div>
      <input
        type="range" aria-label={t("qPace")} min={g.min} max={g.max} step={0.1} value={kg}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
      <div className="rounded-2xl border border-primary/30 p-5">
        <p className="text-lg text-foreground">{t("paceReach")} <span className="font-semibold text-primary">{span}</span></p>
        <p className="mt-2 text-sm text-muted-foreground">{t(`paceInfo_${cls}`)}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("paceDaily")} {F.kcal(kcal)}</p>
      </div>
    </div>
  );
}
