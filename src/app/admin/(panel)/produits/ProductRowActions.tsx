"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { deleteProduct } from "@/features/admin/product-actions";
import { ActionMessage } from "@/components/admin/ui";
import type { ActionState } from "@/features/admin/helpers";
import { fmt } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";

/** Modifier / voir sur le site / supprimer, sur chaque ligne de la liste des produits. */
export function ProductRowActions({ id, name, slug, published }: { id: string; name: string; slug: string; published: boolean }) {
  const { t } = useAdminI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [state, setState] = useState<ActionState>({});
  const btn = "grid size-9 place-items-center rounded-full border border-fg/10 transition-colors";
  const onDelete = () => {
    if (!confirm(fmt(t.products.deleteAsk, { name }))) return;
    start(async () => {
      const res = await deleteProduct(id);
      setState(res);
      if (res.ok) router.refresh();
    });
  };
  return (
    <div className="flex items-center justify-end gap-1.5">
      <Link href={`/admin/produits/${id}`} aria-label={`${t.products.edit} — ${name}`} title={t.products.edit} className={`${btn} hover:border-amber hover:text-amber`}><Pencil className="size-4" /></Link>
      {published && <a href={`/parfum/${slug}`} target="_blank" rel="noreferrer" aria-label={`${t.products.viewOnSite} — ${name}`} title={t.products.viewOnSite} className={`${btn} hover:text-amber`}><Eye className="size-4" /></a>}
      <button type="button" onClick={onDelete} disabled={pending} aria-label={`${t.products.delete} — ${name}`} title={t.products.delete} className={`${btn} text-red-700 hover:border-red-500 hover:bg-red-500/10 disabled:opacity-40 dark:text-red-300`}><Trash2 className="size-4" /></button>
      {state.error || state.message ? <span className="sr-only sm:not-sr-only"><ActionMessage state={state} /></span> : null}
    </div>
  );
}
