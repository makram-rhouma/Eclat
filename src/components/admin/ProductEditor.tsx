"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Sparkles, Star, Trash2 } from "lucide-react";
import { addPlaceholderImage, saveProduct, uploadProductImage } from "@/features/admin/product-actions";
import type { ActionState } from "@/features/admin/helpers";
import { FormSection, ActionMessage } from "@/components/admin/ui";
import { CutoutStage, ProductImage } from "@/components/brand/ProductImage";
import { THEME_STYLES } from "@/components/brand/BottleArt";
import { PriceDisplay } from "@/components/storefront/ProductBits";
import { PRODUCT_THEMES, placeholderTheme, type ProductTheme } from "@/lib/images";
import { slugify } from "@/lib/validation";
import { fmt } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";

type Gender = "femme" | "homme" | "mixte";
type Category = { id: string; name: string; gender: Gender | null; theme: ProductTheme };
type VariantRow = { id?: string; volume_ml: number | null; sku: string; price_tnd: number | string; compare_at_price_tnd: number | string | null; low_stock_threshold: number; stock_qty?: number; initial_stock?: number; is_default: boolean; is_active: boolean };
type ImageRow = { id: string; storage_path: string; alt_text: string; is_primary: boolean };
type NoteType = "top" | "heart" | "base";

export type ProductInitial = {
  id: string;
  name: string;
  slug: string;
  sku_base: string | null;
  short_description: string | null;
  description: string | null;
  category_id: string | null;
  gender: Gender | null;
  product_type: "inspired_profile" | "original_creation";
  scent_family: string | null;
  inspiration_profile: string | null;
  status: "draft" | "published" | "archived";
  is_featured: boolean;
  theme: ProductTheme;
  seo_title: string | null;
  seo_description: string | null;
  variants: VariantRow[];
  notes: { note_type: NoteType; note_name: string }[];
  images: ImageRow[];
};

const NOTE_TYPES: NoteType[] = ["top", "heart", "base"];

const FLASH_KEY = "eclat-product-flash";

export function ProductEditor({ initial, categories }: { initial?: ProductInitial; categories: Category[] }) {
  const router = useRouter();
  const { t: d } = useAdminI18n();
  const [pending, startTransition] = useTransition();
  // Le résultat survit au remontage (key=updated_at) qui suit chaque enregistrement.
  const [state, setState] = useState<ActionState>({});
  useEffect(() => {
    const flash = sessionStorage.getItem(FLASH_KEY);
    if (!flash) return;
    sessionStorage.removeItem(FLASH_KEY);
    const { productId, res } = JSON.parse(flash) as { productId?: string; res: ActionState };
    if (productId === initial?.id) setState(res); // eslint-disable-line react-hooks/set-state-in-effect -- lecture unique au montage
  }, [initial?.id]);
  const [p, setP] = useState(() => ({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    sku_base: initial?.sku_base ?? "",
    short_description: initial?.short_description ?? "",
    description: initial?.description ?? "",
    category_id: initial?.category_id ?? "",
    gender: (initial?.gender ?? "") as Gender | "",
    product_type: initial?.product_type ?? "original_creation",
    scent_family: initial?.scent_family ?? "",
    inspiration_profile: initial?.inspiration_profile ?? "",
    is_featured: initial?.is_featured ?? false,
    theme: initial?.theme ?? ("obsidian" as ProductTheme),
    seo_title: initial?.seo_title ?? "",
    seo_description: initial?.seo_description ?? "",
  }));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [variants, setVariants] = useState<VariantRow[]>(initial?.variants ?? [{ volume_ml: 50, sku: "", price_tnd: "", compare_at_price_tnd: "", low_stock_threshold: 3, initial_stock: 0, is_default: true, is_active: true }]);
  const [notes, setNotes] = useState<Record<NoteType, string>>(() => {
    const by = (t: NoteType) => (initial?.notes ?? []).filter((n) => n.note_type === t).map((n) => n.note_name).join(", ");
    return { top: by("top"), heart: by("heart"), base: by("base") };
  });
  const [images, setImages] = useState<ImageRow[]>(initial?.images ?? []);
  const [uploadMsg, setUploadMsg] = useState<ActionState>({});
  // Nouveau produit : photos choisies avant le premier enregistrement, envoyées juste après sa création.
  const [queued, setQueued] = useState<{ file: File; url: string; cutout: boolean }[]>([]);
  const [aiCutout, setAiCutout] = useState(true);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const setVariant = (i: number, patch: Partial<VariantRow>) => setVariants((vs) => vs.map((v, j) => (j === i ? { ...v, ...patch } : patch.is_default ? { ...v, is_default: false } : v)));

  // SKU proposé quand le champ est laissé vide (unicité vérifiée par la base).
  const suggestedSku = (v: { volume_ml: number | null }) => `${(p.sku_base || p.slug).toUpperCase()}-${v.volume_ml ?? "STD"}`;
  const save = (status: "draft" | "published" | "archived") => {
    if (status === "archived" && !confirm(d.editor.archiveAsk)) return;
    const payload = {
      id: initial?.id,
      ...p,
      category_id: p.category_id || null,
      gender: p.gender || null,
      status,
      variants: variants.map((v) => ({ ...v, sku: v.sku.trim() || suggestedSku(v), compare_at_price_tnd: v.compare_at_price_tnd || null, volume_ml: v.volume_ml || null })),
      notes: (Object.keys(notes) as NoteType[]).flatMap((t) => notes[t].split(",").map((n) => n.trim()).filter(Boolean).map((note_name) => ({ note_type: t, note_name }))),
      images: images.map(({ id, alt_text, is_primary }) => ({ id, alt_text, is_primary })),
    };
    startTransition(async () => {
      const res = await saveProduct(payload);
      if (res.ok && res.id && !initial?.id && queued.length) await uploadFiles(res.id, queued);
      setState(res);
      sessionStorage.setItem(FLASH_KEY, JSON.stringify({ productId: initial?.id ?? res.id, res }));
      if (res.id && !initial?.id) router.push(`/admin/produits/${res.id}`);
      else router.refresh();
    });
  };

  const uploadFiles = async (productId: string, files: { file: File; cutout: boolean }[]) => {
    for (const { file, cutout } of files) {
      const fd = new FormData();
      fd.set("product_id", productId);
      fd.set("file", file);
      if (cutout) fd.set("cutout", "1");
      fd.set("alt_text", `${p.name} — flacon`);
      const res = await uploadProductImage(fd);
      setUploadMsg(res);
      if (res.ok && res.id && res.path) setImages((imgs) => [...imgs, { id: res.id!, storage_path: res.path!, alt_text: `${p.name} — flacon`, is_primary: imgs.length === 0 }]);
    }
  };

  // Détourage IA dans le navigateur (modèle téléchargé une fois puis mis en cache) ; photo d'origine en cas d'échec.
  const cutoutFile = async (file: File): Promise<{ file: File; cutout: boolean }> => {
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(file, {
        output: { format: "image/webp", quality: 0.85 },
        progress: (key, cur, total) => setAiStatus(fmt(key.startsWith("fetch") ? d.editor.aiDownloading : d.editor.aiWorking, { n: total ? Math.round((cur / total) * 100) : 0 })),
      });
      return { file: new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" }), cutout: true };
    } catch (e) {
      console.error("Détourage IA impossible", e);
      setUploadMsg({ error: d.editor.aiFailed });
      return { file, cutout: false };
    }
  };

  const onUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    const raw = Array.from(files);
    if (fileRef.current) fileRef.current.value = "";
    const list: { file: File; cutout: boolean }[] = [];
    for (const f of raw) list.push(aiCutout ? await cutoutFile(f) : { file: f, cutout: false });
    setAiStatus(null);
    if (initial?.id) await uploadFiles(initial.id, list);
    else setQueued((ps) => [...ps, ...list.map((x) => ({ ...x, url: URL.createObjectURL(x.file) }))]);
  };
  const addPhotosButton = (
    <label className="a-btn cursor-pointer"><ImagePlus className="size-4" /> {d.editor.addPhotos}<input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={aiStatus !== null} className="sr-only" onChange={(e) => onUpload(e.target.files)} /></label>
  );
  const aiControls = (
    <div className="space-y-1">
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={aiCutout} onChange={(e) => setAiCutout(e.target.checked)} className="accent-gold" /> <Sparkles className="size-4 text-amber" /> {d.editor.aiCutout}</label>
      <p className="text-xs text-fg/40">{d.editor.aiCutoutHint}</p>
      {aiStatus && <p role="status" className="text-sm text-amber">{aiStatus}</p>}
    </div>
  );

  const moveImage = (i: number, d: -1 | 1) => setImages((imgs) => {
    const next = [...imgs];
    const [it] = next.splice(i, 1);
    next.splice(i + d, 0, it!);
    return next;
  });

  // Aperçu live (aucun rechargement) : carte catalogue + en-tête de fiche.
  const def = variants.find((v) => v.is_default) ?? variants[0];
  const price = Number(def?.price_tnd) || 0;
  const compare = Number(def?.compare_at_price_tnd) || null;
  const primary = images.find((i) => i.is_primary) ?? images[0];
  // Photo pas encore envoyée (nouveau produit) : aperçu depuis le fichier local.
  const localImg = (x: { url: string; cutout: boolean }) => x.cutout
    ? <CutoutStage><img src={x.url} alt="" className="size-full object-contain" /></CutoutStage> // eslint-disable-line @next/next/no-img-element -- blob: local
    : <img src={x.url} alt="" className="absolute inset-0 size-full object-cover" />; // eslint-disable-line @next/next/no-img-element -- blob: local
  const previewImg = (sizes: string) => !primary && queued[0]
    ? localImg(queued[0])
    : <ProductImage path={primary?.storage_path} alt="" theme={p.theme} sizes={sizes} />;
  const t = THEME_STYLES[p.theme];

  const preview = (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg" style={{ background: `linear-gradient(160deg, ${t.bg}, ${t.bg2})` }}>
        <div className="relative mx-auto aspect-[4/5] w-3/4">{previewImg("300px")}</div>
        <div className={`p-4 ${t.text === "light" ? "text-ivory" : "text-ink"}`}>
          <p className="text-[0.65rem] tracking-[0.2em] uppercase opacity-70">{[p.gender && d.editor.genders[p.gender], p.scent_family].filter(Boolean).join(" · ") || d.editor.family}</p>
          <p className="mt-1 font-display text-3xl leading-tight">{p.name || d.editor.namePh}</p>
          {p.short_description && <p className="mt-1 text-sm opacity-80">{p.short_description}</p>}
          <div className="mt-2"><PriceDisplay price={price} compareAt={compare} /></div>
          <p className="mt-2 text-[0.7rem] opacity-70">{p.product_type === "original_creation" ? d.editor.typeOriginal : d.editor.typeInspired}</p>
        </div>
      </div>
      <div className="rounded-lg bg-ivory p-3 text-ink">
        <p className="text-[0.65rem] tracking-widest text-muted uppercase">{d.editor.catalogCard}</p>
        <div className="mt-2 flex gap-3">
          <div className="relative h-24 w-20 overflow-hidden rounded bg-sand">{previewImg("80px")}</div>
          <div className="min-w-0">
            <p className="truncate font-display text-xl">{p.name || d.editor.namePh}</p>
            <p className="text-xs text-muted">{def?.volume_ml ? `${def.volume_ml} ml` : ""}</p>
            <PriceDisplay price={price} compareAt={compare} from={variants.length > 1} />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <FormSection title={d.editor.identity}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="name" className="a-label">{d.editor.name}</label>
              <input id="name" value={p.name} maxLength={120} onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} className="a-field" />
            </div>
            <div>
              <label htmlFor="slug" className="a-label">{d.editor.slug}</label>
              <input id="slug" value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} className="a-field" />
              <p dir="ltr" className="mt-1 text-start text-xs text-fg/40">/parfum/{p.slug || "…"}</p>
            </div>
            <div><label htmlFor="sku_base" className="a-label">{d.editor.skuBase}</label><input id="sku_base" value={p.sku_base} onChange={(e) => set("sku_base", e.target.value.toUpperCase())} className="a-field" /></div>
            <div className="sm:col-span-2"><label htmlFor="short" className="a-label">{d.editor.short}</label><input id="short" value={p.short_description} maxLength={240} onChange={(e) => set("short_description", e.target.value)} className="a-field" /></div>
            <div className="sm:col-span-2"><label htmlFor="desc" className="a-label">{d.editor.long}</label><textarea id="desc" rows={5} value={p.description} maxLength={5000} onChange={(e) => set("description", e.target.value)} className="a-field py-2" /></div>
          </div>
        </FormSection>

        <FormSection title={d.editor.classification} description={d.editor.classificationHint}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="a-label">{d.common.category}</label>
              <select id="category" value={p.category_id} onChange={(e) => { const c = categories.find((x) => x.id === e.target.value); set("category_id", e.target.value); if (c?.gender && !p.gender) set("gender", c.gender); }} className="a-field">
                <option value="">—</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="gender" className="a-label">{d.editor.gender}</label>
              <select id="gender" value={p.gender} onChange={(e) => set("gender", e.target.value as Gender | "")} className="a-field"><option value="">—</option>{(["femme", "homme", "mixte"] as const).map((g) => <option key={g} value={g}>{d.editor.genders[g]}</option>)}</select>
            </div>
            <div>
              <label htmlFor="type" className="a-label">{d.common.type}</label>
              <select id="type" value={p.product_type} onChange={(e) => set("product_type", e.target.value as typeof p.product_type)} className="a-field"><option value="original_creation">{d.editor.typeOriginal}</option><option value="inspired_profile">{d.editor.typeInspired}</option></select>
            </div>
            <div><label htmlFor="family" className="a-label">{d.editor.family}</label><input id="family" value={p.scent_family} maxLength={60} placeholder={d.editor.familyPh} onChange={(e) => set("scent_family", e.target.value)} className="a-field" /></div>
            {p.product_type === "inspired_profile" && (
              <div className="sm:col-span-2">
                <label htmlFor="insp" className="a-label">{d.editor.inspiration}</label>
                <input id="insp" value={p.inspiration_profile} maxLength={300} placeholder={d.editor.inspirationPh} onChange={(e) => set("inspiration_profile", e.target.value)} className="a-field" />
                <p className="mt-1 text-xs text-fg/40">{d.editor.noBrand}</p>
              </div>
            )}
          </div>
        </FormSection>

        <FormSection title={d.editor.variants} description={d.editor.variantsHint}>
          {variants.map((v, i) => (
            <fieldset key={v.id ?? `new-${i}`} className={`grid gap-3 rounded-md border border-fg/8 p-3 sm:grid-cols-6 ${v.is_active ? "" : "opacity-60"}`}>
              <legend className="sr-only">{fmt(d.editor.variant, { n: i + 1 })}</legend>
              <div><label className="a-label" htmlFor={`vol-${i}`}>{d.editor.volume}</label><input id={`vol-${i}`} type="number" min={1} value={v.volume_ml ?? ""} onChange={(e) => setVariant(i, { volume_ml: e.target.value ? Number(e.target.value) : null })} className="a-field" /></div>
              <div className="sm:col-span-2"><label className="a-label" htmlFor={`sku-${i}`}>SKU</label><input id={`sku-${i}`} value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value.toUpperCase() })} placeholder={suggestedSku(v)} className="a-field" /></div>
              <div><label className="a-label" htmlFor={`price-${i}`}>{d.editor.priceReq}</label><input id={`price-${i}`} inputMode="decimal" value={v.price_tnd} onChange={(e) => setVariant(i, { price_tnd: e.target.value.replace(",", ".") })} className="a-field" /></div>
              <div><label className="a-label" htmlFor={`cmp-${i}`}>{d.editor.compare}</label><input id={`cmp-${i}`} inputMode="decimal" value={v.compare_at_price_tnd ?? ""} onChange={(e) => setVariant(i, { compare_at_price_tnd: e.target.value.replace(",", ".") })} className="a-field" /></div>
              <div><label className="a-label" htmlFor={`low-${i}`}>{d.editor.lowThreshold}</label><input id={`low-${i}`} type="number" min={0} value={v.low_stock_threshold} onChange={(e) => setVariant(i, { low_stock_threshold: Number(e.target.value) })} className="a-field" /></div>
              <div className="flex flex-wrap items-center gap-4 text-sm sm:col-span-6">
                {v.id ? (
                  <span className="text-fg/60">{d.editor.stockIs} <strong className="text-fg">{v.stock_qty ?? 0}</strong> <Link href="/admin/stock" className="ms-1 text-xs text-amber underline">{d.editor.adjust}</Link></span>
                ) : (
                  <label className="flex items-center gap-2">{d.editor.initialStock} <input type="number" min={0} value={v.initial_stock ?? 0} onChange={(e) => setVariant(i, { initial_stock: Number(e.target.value) })} className="a-field w-24" /></label>
                )}
                <label className="flex items-center gap-2"><input type="radio" name="default-variant" checked={v.is_default} onChange={() => setVariant(i, { is_default: true })} className="accent-gold" /> {d.editor.default}</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={v.is_active} onChange={(e) => setVariant(i, { is_active: e.target.checked })} className="accent-gold" /> {d.common.active}</label>
                {variants.length > 1 && <button type="button" onClick={() => setVariants((vs) => vs.filter((_, j) => j !== i))} className="ms-auto inline-flex items-center gap-1 text-xs text-red-700 dark:text-red-300 hover:underline"><Trash2 className="size-3.5" /> {d.common.remove}</button>}
              </div>
            </fieldset>
          ))}
          <button type="button" className="a-btn" onClick={() => setVariants((vs) => [...vs, { volume_ml: null, sku: "", price_tnd: "", compare_at_price_tnd: "", low_stock_threshold: 3, initial_stock: 0, is_default: false, is_active: true }])}><Plus className="size-4" /> {d.editor.addVariant}</button>
        </FormSection>

        <FormSection title={d.editor.notes} description={d.editor.notesHint}>
          {NOTE_TYPES.map((nt) => (
            <div key={nt}><label htmlFor={`note-${nt}`} className="a-label">{d.editor.noteLabels[nt]}</label><input id={`note-${nt}`} value={notes[nt]} onChange={(e) => setNotes((n) => ({ ...n, [nt]: e.target.value }))} className="a-field" /></div>
          ))}
        </FormSection>

        <FormSection title={d.editor.gallery} description={d.editor.galleryHint}>
          {!initial?.id ? (
            <>
              {queued.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {queued.map((x) => (
                    <li key={x.url} className="relative h-24 w-20 overflow-hidden rounded border border-fg/8">
                      {localImg(x)}
                      <button type="button" aria-label={d.editor.removeImage} onClick={() => { URL.revokeObjectURL(x.url); setQueued((ps) => ps.filter((y) => y.url !== x.url)); }} className="absolute end-1 top-1 grid size-7 place-items-center rounded-full bg-bg/80 text-red-700 dark:text-red-300"><Trash2 className="size-3.5" /></button>
                    </li>
                  ))}
                </ul>
              )}
              {aiControls}
              <div>{addPhotosButton}</div>
              <p className="text-xs text-fg/40">{d.editor.saveFirst}</p>
              <ActionMessage state={uploadMsg} />
            </>
          ) : (
            <>
              {images.length > 0 && (
                <ul className="space-y-2">
                  {images.map((img, i) => (
                    <li key={img.id} className="flex items-center gap-3 rounded-md border border-fg/8 p-2">
                      <span className="relative h-16 w-13 shrink-0 overflow-hidden rounded bg-fg/5"><ProductImage path={img.storage_path} alt="" theme={p.theme} sizes="52px" /></span>
                      <div className="min-w-0 flex-1">
                        <label htmlFor={`alt-${img.id}`} className="sr-only">{d.editor.alt}</label>
                        <input id={`alt-${img.id}`} value={img.alt_text} maxLength={200} placeholder={d.editor.alt} onChange={(e) => setImages((imgs) => imgs.map((x) => (x.id === img.id ? { ...x, alt_text: e.target.value } : x)))} className="a-field" />
                        {placeholderTheme(img.storage_path) && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{d.editor.tempIllustration}</p>}
                      </div>
                      <button type="button" aria-label={d.editor.makePrimary} aria-pressed={img.is_primary} onClick={() => setImages((imgs) => imgs.map((x) => ({ ...x, is_primary: x.id === img.id })))} className={`grid size-9 place-items-center rounded ${img.is_primary ? "text-gold" : "text-fg/40 hover:text-fg"}`}><Star className={`size-4 ${img.is_primary ? "fill-current" : ""}`} /></button>
                      <button type="button" aria-label={d.editor.up} disabled={i === 0} onClick={() => moveImage(i, -1)} className="grid size-9 place-items-center text-fg/50 disabled:opacity-20"><ArrowUp className="size-4" /></button>
                      <button type="button" aria-label={d.editor.down} disabled={i === images.length - 1} onClick={() => moveImage(i, 1)} className="grid size-9 place-items-center text-fg/50 disabled:opacity-20"><ArrowDown className="size-4" /></button>
                      <button type="button" aria-label={d.editor.removeImage} onClick={() => setImages((imgs) => imgs.filter((x) => x.id !== img.id))} className="grid size-9 place-items-center text-red-700 dark:text-red-300"><Trash2 className="size-4" /></button>
                    </li>
                  ))}
                </ul>
              )}
              {aiControls}
              <div className="flex flex-wrap gap-2">
                {addPhotosButton}
                <button type="button" className="a-btn" onClick={async () => { const res = await addPlaceholderImage(initial.id, p.theme); setUploadMsg(res); if (res.ok && res.id && res.path) setImages((imgs) => [...imgs, { id: res.id!, storage_path: res.path!, alt_text: "Illustration temporaire du flacon", is_primary: imgs.length === 0 }]); }}>
                  <Sparkles className="size-4" /> {d.editor.addTemp}
                </button>
              </div>
              <p className="text-xs text-fg/40">{d.editor.appliedOnSave}</p>
              <ActionMessage state={uploadMsg} />
            </>
          )}
        </FormSection>

        <FormSection title={d.editor.seo}>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.is_featured} onChange={(e) => set("is_featured", e.target.checked)} className="accent-gold" /> {d.editor.feature}</label>
          <div><label htmlFor="seo_title" className="a-label">{fmt(d.editor.seoTitle, { n: p.seo_title.length })}</label><input id="seo_title" value={p.seo_title} maxLength={70} placeholder={p.name} onChange={(e) => set("seo_title", e.target.value)} className="a-field" /></div>
          <div><label htmlFor="seo_desc" className="a-label">{fmt(d.editor.seoDesc, { n: p.seo_description.length })}</label><textarea id="seo_desc" rows={2} value={p.seo_description} maxLength={170} placeholder={p.short_description} onChange={(e) => set("seo_description", e.target.value)} className="a-field py-2" /></div>
        </FormSection>
      </div>

      <aside className="space-y-5 xl:sticky xl:top-8 xl:self-start">
        <section className="a-card p-4">
          <p className="text-xs text-fg/50">{d.editor.statusIs} <strong className="text-fg">{d.products.statusOpt[initial?.status ?? "draft"]}</strong></p>
          <div className="mt-3 grid gap-2">
            {initial?.status === "published" ? (
              <>
                <button type="button" disabled={pending} onClick={() => save("published")} className="a-btn-gold">{d.common.save}</button>
                <button type="button" disabled={pending} onClick={() => save("draft")} className="a-btn">{d.editor.unpublish}</button>
              </>
            ) : (
              <>
                <button type="button" disabled={pending} onClick={() => save("published")} className="a-btn-gold">{d.editor.publish}</button>
                <button type="button" disabled={pending} onClick={() => save("draft")} className="a-btn">{d.editor.saveDraft}</button>
              </>
            )}
            {initial && initial.status !== "archived" && <button type="button" disabled={pending} onClick={() => save("archived")} className="a-btn text-red-700 dark:text-red-200">{d.editor.archive}</button>}
            <Link href="/admin/produits" className="a-btn">{d.common.cancel}</Link>
          </div>
          <div className="mt-3" aria-live="polite">{pending ? <p className="text-sm text-fg/50">{d.common.saving}</p> : <ActionMessage state={state} />}</div>
        </section>

        <section className="a-card p-4">
          <p className="a-label">{d.editor.mood}</p>
          <div className="flex gap-2" role="radiogroup" aria-label={d.editor.moodAria}>
            {PRODUCT_THEMES.map((th) => (
              <button key={th} type="button" role="radio" aria-checked={p.theme === th} onClick={() => set("theme", th)} className={`flex flex-1 flex-col items-center gap-1 rounded-md border p-2 text-[0.7rem] ${p.theme === th ? "border-gold text-fg" : "border-fg/10 text-fg/50"}`}>
                <span className="size-6 rounded-full border border-fg/20" style={{ background: THEME_STYLES[th].swatch }} />
                {d.themes[th]}
              </button>
            ))}
          </div>
        </section>

        <details className="a-card p-4 xl:open" open>
          <summary className="cursor-pointer text-xs font-semibold tracking-wide text-fg/60">{d.editor.preview}</summary>
          <div className="mt-3">{preview}</div>
        </details>
      </aside>
    </div>
  );
}
