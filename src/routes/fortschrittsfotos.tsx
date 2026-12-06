import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Camera, ImagePlus, LockKeyhole, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import samplePhoto from "@/assets/progress-photo-example.jpg";
import { Shell } from "@/components/kk";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n";
import { useFormat } from "@/lib/format";
import { todayKey, useStore } from "@/lib/store";
import { useMounted } from "@/lib/utils";
import { ACCEPTED_TYPES, addProgressPhoto, currentUserId, deleteProgressPhoto, hasPro, listProgressPhotos } from "@/lib/progress-photos";

export const Route = createFileRoute("/fortschrittsfotos")({
  validateSearch: z.object({ weight: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }),
  head: () => ({ meta: [
    { title: "Fortschrittsfotos – Kalkumpel" },
    { name: "description", content: "Dein privates Pro-Fototagebuch mit Fotodatum und optionalem Gewichtseintrag." },
    { property: "og:title", content: "Fortschrittsfotos – Kalkumpel" },
    { property: "og:description", content: "Das private Kalkumpel-Fototagebuch für Deinen Fortschritt." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: ProgressPhotos,
});

type Photo = { id: string; path: string; photoDate: string; weightDate: string | null; url: string | null; sample?: boolean };

function ProgressPhotos() {
  const t = useT(); const F = useFormat(); const mounted = useMounted();
  const { weight: weightFilter } = Route.useSearch();
  const weights = useStore(s => s.weights);
  const [userId, setUserId] = useState<string | null>(null);
  const [pro, setPro] = useState(false);
  const [ready, setReady] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([{ id: "s1", path: "", photoDate: "2026-10-22", weightDate: null, url: samplePhoto, sample: true }]);
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState<Photo | null>(null);
  const [deleting, setDeleting] = useState<Photo | null>(null);
  const [date, setDate] = useState("");
  const [weightDate, setWeightDate] = useState("none");
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const live = userId !== null;

  const reload = useCallback(async () => {
    try { setPhotos(await listProgressPhotos()); } catch { toast.error(t("progressPhotosLoadError")); }
  }, [t]);

  useEffect(() => {
    (async () => {
      const id = await currentUserId();
      setUserId(id);
      if (id) { setPro(await hasPro(id)); await reload(); }
      setReady(true);
    })();
  }, [reload]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const weightLabel = (photo: Photo) => {
    const linked = weights.find(w => w.date === photo.weightDate);
    return linked ? `${F.kg(linked.kg)} · ${F.date(linked.date)}` : t("progressPhotosNoWeight");
  };
  const openAdd = () => { setAdding(true); setConsent(false); setFile(null); setPreview(null); setDate(todayKey()); setWeightDate(weightFilter ?? "none"); };
  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!ACCEPTED_TYPES.includes(f.type)) { toast.error(t("progressPhotosTypeError")); return; }
    setFile(f); setPreview(URL.createObjectURL(f));
  };
  const save = async () => {
    const wd = weightDate === "none" ? null : weightDate;
    if (!live) {
      setPhotos(p => [...p, { id: `s${p.length + 1}-${Date.now()}`, path: "", photoDate: date, weightDate: wd, url: samplePhoto, sample: true }]);
      setAdding(false); return;
    }
    if (!file || !userId) return;
    setBusy(true);
    try { await addProgressPhoto(userId, file, date, wd); setAdding(false); toast.success(t("saved")); await reload(); }
    catch (e) { toast.error(e instanceof Error && e.message === "type" ? t("progressPhotosTypeError") : t("progressPhotosUploadError")); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    if (!deleting) return;
    if (deleting.sample) { setPhotos(p => p.filter(x => x.id !== deleting.id)); setDeleting(null); return; }
    setBusy(true);
    try { await deleteProgressPhoto(deleting); setPhotos(p => p.filter(x => x.id !== deleting.id)); toast.success(t("progressPhotosDelete")); }
    catch { toast.error(t("progressPhotosUploadError")); }
    finally { setBusy(false); setDeleting(null); }
  };

  const shown = photos.filter(p => !weightFilter || p.weightDate === weightFilter).sort((a, b) => b.photoDate.localeCompare(a.photoDate));
  const canAdd = !live || pro;
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);

  return <Shell>
    <header className="mb-6 flex items-center gap-3">
      <Button asChild variant="secondary" size="icon" className="h-11 w-11 shrink-0 rounded-full">
        {weightFilter ? <Link to="/profil/gewicht" aria-label={t("weightHistoryTitle")}><ArrowLeft /></Link> : <Link to="/fortschritt" aria-label={t("progressPhotosBack")}><ArrowLeft /></Link>}
      </Button>
      <div className="min-w-0"><h1 className="text-2xl font-bold text-foreground">{t("progressPhotosTitle")}</h1><p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><LockKeyhole className="h-3.5 w-3.5" />{t("progressPhotosPrivate")}</p></div>
    </header>
    {ready && (live ? (!pro && <section className="mb-6 border-y border-border bg-accent/40 py-4"><p className="text-sm leading-relaxed text-muted-foreground">{t("progressPhotosNeedPro")}</p><Link to="/paywall" className="mt-2 inline-block text-sm font-semibold text-primary">Kumpel+ Pro</Link></section>)
      : <section className="mb-6 border-y border-border bg-accent/40 py-4">
        <p className="text-sm font-semibold text-primary">{t("progressPhotosPreview")}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("progressPhotosPreviewNote")}</p>
      </section>)}
    {weightFilter && <p className="mb-3 text-sm font-medium text-foreground">{F.date(weightFilter)}</p>}
    <div className="mb-4 flex items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{t(live ? "progressPhotosLiveCount" : "progressPhotosCount", { n: F.num(shown.length) })}</p><Camera className="h-5 w-5 text-primary" /></div>
    {shown.length ? <div className="grid grid-cols-2 gap-3">
      {shown.map(photo => <Button key={photo.id} variant="outline" onClick={() => setViewing(photo)} className="h-auto min-w-0 flex-col items-stretch gap-0 overflow-hidden rounded-lg p-0 text-left">
        {photo.url ? <img src={photo.url} loading="lazy" width={768} height={1024} alt={photo.sample ? t("progressPhotosAlt") : t("progressPhotosPhoto")} className="aspect-[3/4] w-full object-cover" /> : <div className="aspect-[3/4] w-full bg-muted" />}
        <span className="flex flex-col gap-1 p-3">{photo.sample && <span className="text-xs font-medium text-primary">{t("progressPhotosExample")}</span>}<span className="text-sm font-semibold text-foreground">{F.date(photo.photoDate)}</span><span className="whitespace-normal text-xs leading-relaxed text-muted-foreground">{weightLabel(photo)}</span></span>
      </Button>)}
    </div> : <div className="flex flex-col items-center gap-4 border-y border-border py-12 text-center"><ImagePlus className="h-12 w-12 text-primary" /><h2 className="font-semibold text-foreground">{t("progressPhotosEmpty")}</h2></div>}
    {ready && canAdd && <Button className="mt-6 h-12 w-full rounded-full" disabled={!mounted} onClick={openAdd}><Plus />{t("progressPhotosAdd")}</Button>}

    <Dialog open={adding} onOpenChange={v => { if (!busy) setAdding(v); }}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto">
      <DialogTitle className="pr-6">{t("progressPhotosAddTitle")}</DialogTitle><DialogDescription>{live ? t("progressPhotosRetention") : t("progressPhotosSampleNote")}</DialogDescription>
      {live ? <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-primary/50 p-4 text-sm font-semibold text-primary">
        {preview ? <img src={preview} alt={t("progressPhotosPhoto")} className="aspect-[3/4] w-28 rounded-lg object-cover" /> : <ImagePlus className="h-8 w-8" />}
        {t("progressPhotosChoose")}
        <input type="file" accept={ACCEPTED_TYPES.join(",")} className="sr-only" onChange={e => pick(e.target.files?.[0])} />
      </label> : <img src={samplePhoto} loading="lazy" width={768} height={1024} alt={t("progressPhotosAlt")} className="mx-auto aspect-[3/4] w-28 rounded-lg object-cover" />}
      <label className="space-y-2 text-sm font-medium text-foreground">{t("progressPhotosDate")}<input type="date" value={date} required onChange={e => setDate(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground" /></label>
      <div><p className="mb-2 text-sm font-medium text-foreground">{t("progressPhotosWeight")}</p><Select value={weightDate} onValueChange={setWeightDate}><SelectTrigger aria-label={t("progressPhotosWeight")}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">{t("progressPhotosNoWeight")}</SelectItem>{[...weights].sort((a, b) => b.date.localeCompare(a.date)).map(w => <SelectItem key={w.date} value={w.date}>{F.date(w.date)} · {F.kg(w.kg)}</SelectItem>)}</SelectContent></Select></div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-foreground"><Checkbox checked={consent} onCheckedChange={v => setConsent(v === true)} className="mt-1 shrink-0" />{t("progressPhotosConsent")}</label>
      <div className="grid grid-cols-2 gap-3"><Button variant="outline" disabled={busy} onClick={() => setAdding(false)}>{t("cancel_w")}</Button><Button disabled={busy || !consent || !validDate || (live && !file)} onClick={save}>{busy ? t("progressPhotosUploading") : live ? t("progressPhotosSave") : t("progressPhotosSampleSave")}</Button></div>
    </DialogContent></Dialog>

    <Dialog open={viewing !== null} onOpenChange={v => { if (!v) setViewing(null); }}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto">
      <DialogTitle>{viewing?.sample ? t("progressPhotosExample") : t("progressPhotosPhoto")}</DialogTitle><DialogDescription>{viewing ? `${F.date(viewing.photoDate)} · ${weightLabel(viewing)}` : ""}</DialogDescription>
      {viewing?.url && <img src={viewing.url} alt={t("progressPhotosPhoto")} className="max-h-[55dvh] w-full object-contain" />}
      <Button variant="destructive" onClick={() => { setDeleting(viewing); setViewing(null); }}><Trash2 />{t("progressPhotosDelete")}</Button>
    </DialogContent></Dialog>

    <Dialog open={deleting !== null} onOpenChange={v => { if (!v && !busy) setDeleting(null); }}><DialogContent className="w-[calc(100%-2rem)] max-w-sm">
      <DialogTitle className="pr-6 leading-snug">{t("progressPhotosDeleteQuestion")}</DialogTitle><DialogDescription>{deleting?.sample ? t("progressPhotosDeleteNote") : t("progressPhotosLiveDeleteNote")}</DialogDescription>
      <div className="grid grid-cols-2 gap-3"><Button variant="outline" disabled={busy} onClick={() => setDeleting(null)}>{t("cancel_w")}</Button><Button variant="destructive" disabled={busy} onClick={remove}>{t("progressPhotosDelete")}</Button></div>
    </DialogContent></Dialog>
  </Shell>;
}
