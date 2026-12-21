"use client";

import { useState, useTransition } from "react";
import { deleteContentBlock, saveContentBlock } from "@/features/admin/content-actions";
import { uploadMedia } from "@/features/admin/product-actions";
import type { ActionState } from "@/features/admin/helpers";
import { useFormAction } from "@/components/admin/useFormAction";
import { ActionMessage } from "@/components/admin/ui";
import { useAdminI18n } from "@/i18n/admin/client";

type Block = { id: string; title: string | null; body: string | null; image_path: string | null; cta_label: string | null; cta_url: string | null; is_active: boolean; sort_order: number };

export function ContentBlockForm({ title, blockKey, block, withCta, withImage, deletable }: { title: string; blockKey: string; block?: Block; withCta?: boolean; withImage?: boolean; deletable?: boolean }) {
  const [imagePath, setImagePath] = useState(block?.image_path ?? "");
  const [state, onSubmit, pending] = useFormAction(saveContentBlock, block ? undefined : (f) => { f.reset(); setImagePath(""); });
  const [msg, setMsg] = useState<ActionState>({});
  const [deleting, startDelete] = useTransition();
  const id = block?.id ?? `new-${blockKey}`;
  const { t } = useAdminI18n();

  return (
    <form onSubmit={onSubmit} className="a-card space-y-3 p-5">
      <h3 className="text-sm font-semibold">{title}</h3>
      <input type="hidden" name="id" value={block?.id ?? ""} />
      <input type="hidden" name="block_key" value={blockKey} />
      <input type="hidden" name="image_path" value={imagePath} />
      <div><label htmlFor={`t-${id}`} className="a-label">{t.common.title}</label><input id={`t-${id}`} name="title" defaultValue={block?.title ?? ""} className="a-field" /></div>
      <div><label htmlFor={`b-${id}`} className="a-label">{t.common.text}</label><textarea id={`b-${id}`} name="body" rows={blockKey.startsWith("page:") ? 8 : 3} defaultValue={block?.body ?? ""} className="a-field py-2" /></div>
      {withCta && (
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor={`cl-${id}`} className="a-label">{t.content.button}</label><input id={`cl-${id}`} name="cta_label" defaultValue={block?.cta_label ?? ""} className="a-field" /></div>
          <div><label htmlFor={`cu-${id}`} className="a-label">{t.content.link}</label><input id={`cu-${id}`} name="cta_url" defaultValue={block?.cta_url ?? ""} placeholder="/boutique" className="a-field" /></div>
        </div>
      )}
      {withImage && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="a-btn cursor-pointer">
            {imagePath ? t.content.replaceImage : t.content.addImage}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const data = new FormData();
              data.set("folder", "site");
              data.set("file", file);
              const res = await uploadMedia(data);
              setMsg(res.ok ? { ok: true, message: "Image chargée — enregistrez pour l’appliquer." } : res);
              if (res.path) setImagePath(res.path);
            }} />
          </label>
          {imagePath ? <button type="button" className="text-xs text-red-700 dark:text-red-300 underline" onClick={() => setImagePath("")}>{t.common.remove}</button> : <span className="text-xs text-fg/40">{t.content.noImage}</span>}
          <ActionMessage state={msg} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="is_active" defaultChecked={block?.is_active ?? true} className="accent-gold" /> {t.common.published}</label>
        {blockKey === "faq" && <label className="flex items-center gap-2">{t.common.order} <input name="sort_order" type="number" min={0} defaultValue={block?.sort_order ?? 10} className="a-field w-20" /></label>}
      </div>
      <div className="flex items-center gap-3">
        <button className="a-btn-gold" disabled={pending}>{t.common.save}</button>
        {deletable && block && <button type="button" className="a-btn text-red-700 dark:text-red-300" disabled={deleting} onClick={() => confirm(t.content.deleteAsk) && startDelete(async () => setMsg(await deleteContentBlock(block.id)))}>{t.common.delete}</button>}
        <ActionMessage state={state} />
      </div>
    </form>
  );
}
