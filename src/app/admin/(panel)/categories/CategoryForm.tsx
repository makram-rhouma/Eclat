"use client";

import { useState } from "react";
import { saveCategory } from "@/features/admin/catalog-actions";
import { uploadMedia } from "@/features/admin/product-actions";
import type { ActionState } from "@/features/admin/helpers";
import { useFormAction } from "@/components/admin/useFormAction";
import { ActionMessage } from "@/components/admin/ui";
import { slugify } from "@/lib/validation";
import { useAdminI18n } from "@/i18n/admin/client";

type Category = { id: string; name: string; slug: string; description: string | null; theme: string; sort_order: number; is_active: boolean; image_path: string | null };

export function CategoryForm({ category }: { category?: Category }) {
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [imagePath, setImagePath] = useState(category?.image_path ?? "");
  const [upload, setUpload] = useState<ActionState>({});
  const [state, onSubmit, pending] = useFormAction(saveCategory, category ? undefined : (f) => { f.reset(); setSlug(""); setImagePath(""); });
  const p = category?.id ?? "new";
  const { t } = useAdminI18n();

  return (
    <form onSubmit={onSubmit} className="a-card space-y-3 p-5">
      <h2 className="text-sm font-semibold">{category ? category.name : t.cats.new}</h2>
      {category && <input type="hidden" name="id" value={category.id} />}
      <input type="hidden" name="image_path" value={imagePath} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label htmlFor={`n-${p}`} className="a-label">{t.common.name}</label><input id={`n-${p}`} name="name" required defaultValue={category?.name} onChange={(e) => !category && setSlug(slugify(e.target.value))} className="a-field" /></div>
        <div><label htmlFor={`s-${p}`} className="a-label">Slug</label><input id={`s-${p}`} name="slug" required value={slug} onChange={(e) => setSlug(slugify(e.target.value))} className="a-field" /></div>
        <div className="sm:col-span-2"><label htmlFor={`d-${p}`} className="a-label">{t.common.description}</label><input id={`d-${p}`} name="description" maxLength={300} defaultValue={category?.description ?? ""} className="a-field" /></div>
        <div><label htmlFor={`t-${p}`} className="a-label">{t.cats.mood}</label><select id={`t-${p}`} name="theme" defaultValue={category?.theme ?? "obsidian"} className="a-field">{(["obsidian", "amber", "ivory", "rose"] as const).map((th) => <option key={th} value={th}>{t.themes[th]}</option>)}</select></div>
        <div><label htmlFor={`o-${p}`} className="a-label">{t.common.order}</label><input id={`o-${p}`} name="sort_order" type="number" min={0} defaultValue={category?.sort_order ?? 10} className="a-field" /></div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="is_active" defaultChecked={category?.is_active ?? true} className="accent-gold" /> {t.common.active}</label>
        <label className="a-btn cursor-pointer">
          {imagePath ? t.cats.replaceVisual : t.cats.addVisual}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const data = new FormData();
            data.set("folder", "categories");
            data.set("file", file);
            const res = await uploadMedia(data);
            setUpload(res.ok ? { ok: true, message: "Visuel chargé — enregistrez pour l’appliquer." } : res);
            if (res.path) setImagePath(res.path);
          }} />
        </label>
        {imagePath && <button type="button" className="text-xs text-red-700 dark:text-red-300 underline" onClick={() => setImagePath("")}>{t.cats.removeVisual}</button>}
      </div>
      <ActionMessage state={upload} />
      <div className="flex items-center gap-3"><button className="a-btn-gold" disabled={pending}>{category ? t.common.save : t.common.create}</button><ActionMessage state={state} /></div>
    </form>
  );
}
