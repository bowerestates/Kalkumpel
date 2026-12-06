// Keeps the browser store in sync with the signed-in user's Supabase data.
// Guest data (localStorage) is uploaded into the account on first sign-in.
import { supabase } from "@/integrations/supabase/client";
import { storedEvidence, storedScore } from "./meal-score";
import { readOnboardingDetails, readDataConsent } from "./profile-details";
import type { Json } from "@/integrations/supabase/types";
import { redeemInvite } from "./invite.functions";
import { getState, resetStore, setState, subscribeStore, uid, type Entry, type State, type WeightLog } from "./store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let userId: string | null = null;
let last: State | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let applying = false;
let started = false;

function profileRow(s: State) {
  const p = s.profile;
  return {
    id: userId ?? "",
    name: p.name,
    goal: p.goal,
    gender: p.gender,
    age: p.age,
    height: p.height,
    weight: p.weight,
    target_weight: p.targetWeight,
    activity: p.activity,
    diet: p.diet,
    pace: p.pace,
    kcal_target: s.targets.kcal,
    protein_target: s.targets.protein,
    carbs_target: s.targets.carbs,
    fat_target: s.targets.fat,
    preferred_language: s.lang,
    onboarded: s.onboarded,
    onboarding_details: p.onboardingDetails ? JSON.parse(JSON.stringify(p.onboardingDetails)) as NonNullable<Json> : {},
    data_consent: p.dataConsent ? JSON.parse(JSON.stringify(p.dataConsent)) as NonNullable<Json> : {},
  };
}
const entryRow = (e: Entry) => ({
  id: e.id, user_id: userId ?? "", date: e.date, meal: e.meal, name: e.name,
  kcal: e.kcal, protein: e.protein, carbs: e.carbs, fat: e.fat,
  photo_path: e.photoPath ?? null,
  is_correction: e.correction ?? false,
  meal_evidence: e.mealEvidence ? JSON.parse(JSON.stringify(e.mealEvidence)) as Json : null,
  meal_score: e.mealScore ? JSON.parse(JSON.stringify(e.mealScore)) as Json : null,
});
const weightRow = (w: WeightLog) => ({ user_id: userId ?? "", date: w.date, kg: w.kg });

function apply(patch: Partial<State>) {
  applying = true;
  setState(patch);
  applying = false;
  last = getState();
}

async function initialSync() {
  const owner = userId;
  if (!owner) return false;
  const local = getState();
  // Old guest entries used short ids; give them proper ids before upload.
  const localEntries = local.entries.map((e) => (UUID.test(e.id) ? e : { ...e, id: uid() }));

  await redeemPendingInvite();
  const [{ data: prof }, { data: ents }, { data: ws }, { data: wl }, { data: bs }, { count: inviteCount }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", owner).maybeSingle(),
    supabase.from("entries").select("*").eq("user_id", owner),
    supabase.from("weights").select("*").eq("user_id", owner),
    supabase.from("water_logs").select("date, ml").eq("user_id", owner),
    supabase.from("user_badges").select("badge_id, earned_at").eq("user_id", owner),
    supabase.from("referrals").select("invitee_id", { count: "exact", head: true }).eq("inviter_id", owner),
  ]);

  // Water: keep the larger amount per day; upload days where this device has more.
  const remoteWater = Object.fromEntries((wl ?? []).map((w) => [w.date, w.ml]));
  const water: Record<string, number> = { ...remoteWater };
  const waterUp: { user_id: string; date: string; ml: number }[] = [];
  for (const [date, ml] of Object.entries(local.water ?? {})) {
    if (ml > (remoteWater[date] ?? -1)) { water[date] = ml; waterUp.push({ user_id: owner, date, ml }); }
  }
  // Badges: union, keeping the earliest unlock date; upload ones the account doesn't have yet.
  const remoteBadges = Object.fromEntries((bs ?? []).map((b) => [b.badge_id, b.earned_at]));
  const badgeUp = Object.entries(local.badges ?? {}).filter(([id]) => !remoteBadges[id]).map(([badge_id, earned_at]) => ({ user_id: owner, badge_id, earned_at }));
  const badges = { ...(local.badges ?? {}), ...remoteBadges };

  const remoteEntries: Entry[] = (ents ?? []).map((e) => ({
    id: e.id, date: e.date, meal: e.meal as Entry["meal"], name: e.name,
    kcal: Number(e.kcal), protein: Number(e.protein), carbs: Number(e.carbs), fat: Number(e.fat),
    photoPath: e.photo_path,
    correction: !!e.is_correction,
    mealEvidence: storedEvidence(e.meal_evidence), mealScore: storedScore(e.meal_score),
  }));
  const remoteIds = new Set(remoteEntries.map((e) => e.id));
  const newEntries = localEntries.filter((e) => !remoteIds.has(e.id));

  const remoteWeights: WeightLog[] = (ws ?? []).map((w) => ({ date: w.date, kg: Number(w.kg) }));
  const remoteDates = new Set(remoteWeights.map((w) => w.date));
  const newWeights = local.weights.filter((w) => !remoteDates.has(w.date));

  const useRemoteProfile = !!prof?.onboarded;
  let merged: Partial<State> = {
    entries: [...remoteEntries, ...newEntries],
    weights: [...remoteWeights, ...newWeights].sort((a, b) => a.date.localeCompare(b.date)),
    water, badges, invites: inviteCount ?? 0, inviteCode: prof?.invite_code ?? undefined,
  };
  if (useRemoteProfile && prof) {
    merged = {
      ...merged,
      onboarded: true,
      lang: prof.preferred_language === "en" ? "en" : "de",
      profile: {
        name: prof.name, goal: prof.goal as State["profile"]["goal"], gender: prof.gender as State["profile"]["gender"],
        age: prof.age, height: Number(prof.height), weight: Number(prof.weight), targetWeight: Number(prof.target_weight),
        activity: prof.activity as State["profile"]["activity"], diet: prof.diet as State["profile"]["diet"], pace: prof.pace as State["profile"]["pace"],
        onboardingDetails: readOnboardingDetails(prof.onboarding_details),
        dataConsent: readDataConsent(prof.data_consent),
        weeklyKg: readOnboardingDetails(prof.onboarding_details)?.weeklyKg,
      },
      targets: { kcal: prof.kcal_target, protein: prof.protein_target, carbs: prof.carbs_target, fat: prof.fat_target },
    };
  }

  const uploads: PromiseLike<unknown>[] = [];
  if (!useRemoteProfile && local.onboarded) uploads.push(supabase.from("profiles").upsert(profileRow(local)));
  if (newEntries.length) uploads.push(supabase.from("entries").insert(newEntries.map(entryRow)));
  if (newWeights.length) uploads.push(supabase.from("weights").upsert(newWeights.map(weightRow), { onConflict: "user_id,date" }));
  if (waterUp.length) uploads.push(supabase.from("water_logs").upsert(waterUp, { onConflict: "user_id,date" }));
  if (badgeUp.length) uploads.push(supabase.from("user_badges").upsert(badgeUp, { onConflict: "user_id,badge_id", ignoreDuplicates: true }));
  await Promise.all(uploads);

  apply(merged);
  return uploads.length > 0;
}

async function push() {
  const owner = userId;
  if (!owner || !last) return;
  const prev = last;
  const cur = getState();
  last = cur;
  const ops: PromiseLike<unknown>[] = [];

  if (prev.profile !== cur.profile || prev.targets !== cur.targets || prev.lang !== cur.lang || prev.onboarded !== cur.onboarded) {
    ops.push(supabase.from("profiles").upsert(profileRow(cur)));
  }
  if (prev.entries !== cur.entries) {
    const before = new Map(prev.entries.map((e) => [e.id, e]));
    const now = new Set(cur.entries.map((e) => e.id));
    const changed = cur.entries.filter((e) => before.get(e.id) !== e);
    const removed = prev.entries.filter((e) => !now.has(e.id)).map((e) => e.id);
    if (changed.length) ops.push(supabase.from("entries").upsert(changed.map(entryRow)));
    if (removed.length) ops.push(supabase.from("entries").delete().in("id", removed));
  }
  if (prev.weights !== cur.weights) {
    const before = new Map(prev.weights.map((w) => [w.date, w.kg]));
    const now = new Set(cur.weights.map((w) => w.date));
    const changed = cur.weights.filter((w) => before.get(w.date) !== w.kg);
    const removed = prev.weights.filter((w) => !now.has(w.date)).map((w) => w.date);
    if (changed.length) ops.push(supabase.from("weights").upsert(changed.map(weightRow), { onConflict: "user_id,date" }));
    if (removed.length) ops.push(supabase.from("weights").delete().eq("user_id", owner).in("date", removed));
  }
  if (prev.water !== cur.water) {
    const changed = Object.entries(cur.water ?? {}).filter(([d, ml]) => prev.water?.[d] !== ml).map(([date, ml]) => ({ user_id: owner, date, ml }));
    if (changed.length) ops.push(supabase.from("water_logs").upsert(changed, { onConflict: "user_id,date" }));
  }
  if (prev.badges !== cur.badges) {
    const fresh = Object.entries(cur.badges ?? {}).filter(([id]) => !prev.badges?.[id]).map(([badge_id, earned_at]) => ({ user_id: owner, badge_id, earned_at }));
    if (fresh.length) ops.push(supabase.from("user_badges").upsert(fresh, { onConflict: "user_id,badge_id", ignoreDuplicates: true }));
  }
  const results = await Promise.all(ops);
  for (const r of results as { error?: { message: string } | null }[]) if (r?.error) console.error("[sync]", r.error.message);
}

export const REF_KEY = "kalkumpel-ref";

/** Redeem an invite code captured from a ?ref= link (once, after sign-in). */
async function redeemPendingInvite() {
  const code = localStorage.getItem(REF_KEY);
  if (!code) return;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return;
  try { await redeemInvite({ data: { code, accessToken: token } }); } catch (e) { console.error("[sync] invite", e); }
  localStorage.removeItem(REF_KEY);
}

/** Re-read how many friends joined with this account's link. */
export async function refreshInvites() {
  if (!userId) return;
  const { count } = await supabase.from("referrals").select("invitee_id", { count: "exact", head: true }).eq("inviter_id", userId);
  if (count !== null) apply({ invites: count });
}

export function startSync(onMigrated?: () => void) {
  if (started) return;
  started = true;

  subscribeStore(() => {
    if (applying || !userId || !last) return;
    clearTimeout(timer);
    timer = setTimeout(push, 500);
  });

  supabase.auth.onAuthStateChange((event, session) => {
    const id = session?.user?.id ?? null;
    if (event === "SIGNED_OUT") {
      userId = null;
      last = null;
      clearTimeout(timer);
      applying = true;
      resetStore(); // don't leave personal data on a shared device
      applying = false;
      setTimeout(() => void ensureDeviceIdentity(), 0); // fresh anonymous device ID
      return;
    }
    if (id && id !== userId) {
      userId = id;
      last = null;
      // Defer: never await Supabase calls inside the auth callback.
      setTimeout(() => {
        initialSync()
          .then((uploaded) => uploaded && onMigrated?.())
          .catch((e) => console.error("[sync] initial", e));
      }, 0);
    }
  });
  void ensureDeviceIdentity();
}

/** Every device gets an anonymous Supabase identity on first launch — no email or account needed. */
let ensuring: Promise<void> | null = null;
export function ensureDeviceIdentity(): Promise<void> {
  ensuring ??= (async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) return;
    const { error } = await supabase.auth.signInAnonymously();
    if (error) console.error("[sync] anonymous sign-in", error.message);
  })().finally(() => { ensuring = null; });
  return ensuring;
}
