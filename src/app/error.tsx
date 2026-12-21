"use client";

import { useI18n } from "@/i18n/client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <main className="grid min-h-[70svh] place-items-center px-6 text-center">
      <div>
        <h1 className="font-display text-4xl">{t.error.title}</h1>
        <p className="mt-3 text-muted">{t.error.text}</p>
        <button type="button" onClick={reset} className="btn-dark mt-6">{t.common.retry}</button>
      </div>
    </main>
  );
}
