// Private progress-photo diary (Pro). Online-only: nothing is stored in the local store.
// Access rules live in the database: owners read/delete their own; inserts require server-granted Pro.
import { supabase } from "@/integrations/supabase/client";

export type ProgressPhoto = { id: string; path: string; photoDate: string; weightDate: string | null; url: string | null };

const BUCKET = "progress-photos";
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function currentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

export async function hasPro(userId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_pro", { _user_id: userId });
  return !error && data === true;
}

export async function listProgressPhotos(): Promise<ProgressPhoto[]> {
  const { data, error } = await supabase.from("progress_photos").select("id, path, photo_date, weight_date").order("photo_date", { ascending: false }).order("created_at", { ascending: false });
  if (error) throw error;
  const rows = data ?? [];
  const signed = rows.length ? (await supabase.storage.from(BUCKET).createSignedUrls(rows.map(r => r.path), 3600)).data ?? [] : [];
  return rows.map(r => ({ id: r.id, path: r.path, photoDate: r.photo_date, weightDate: r.weight_date, url: signed.find(s => s.path === r.path)?.signedUrl ?? null }));
}

/** Count of photos per linked weigh-in date (for Weight History indicators). */
export async function photoCountsByWeightDate(): Promise<Record<string, number>> {
  const { data, error } = await supabase.from("progress_photos").select("weight_date").not("weight_date", "is", null);
  if (error) return {};
  const out: Record<string, number> = {};
  for (const r of data ?? []) if (r.weight_date) out[r.weight_date] = (out[r.weight_date] ?? 0) + 1;
  return out;
}

/** Re-encodes to JPEG (max 1600 px), which also strips embedded EXIF/location metadata. */
export async function optimiseImage(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return await new Promise<Blob>((res, rej) => canvas.toBlob(b => (b ? res(b) : rej(new Error("encode"))), "image/jpeg", 0.85));
}

export async function addProgressPhoto(userId: string, file: File, photoDate: string, weightDate: string | null): Promise<void> {
  if (!ACCEPTED_TYPES.includes(file.type)) throw new Error("type");
  if (!DATE.test(photoDate) || (weightDate && !DATE.test(weightDate))) throw new Error("date");
  const blob = await optimiseImage(file);
  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const up = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" });
  if (up.error) throw up.error;
  const ins = await supabase.from("progress_photos").insert({ user_id: userId, path, photo_date: photoDate, weight_date: weightDate });
  if (ins.error) { await supabase.storage.from(BUCKET).remove([path]); throw ins.error; }
}

export async function deleteProgressPhoto(photo: Pick<ProgressPhoto, "id" | "path">): Promise<void> {
  const rm = await supabase.storage.from(BUCKET).remove([photo.path]);
  if (rm.error) throw rm.error;
  const del = await supabase.from("progress_photos").delete().eq("id", photo.id);
  if (del.error) throw del.error;
}

/** Deleting a weigh-in keeps its photos but removes the association. */
export async function unlinkWeightDate(weightDate: string): Promise<void> {
  if (!(await currentUserId())) return;
  await supabase.from("progress_photos").update({ weight_date: null }).eq("weight_date", weightDate);
}
