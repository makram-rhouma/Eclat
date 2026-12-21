import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContentBlocks, getPublicSettings, whatsappLink } from "@/lib/content";
import { getActiveGovernorates } from "@/lib/shipping";
import { formatTnd } from "@/lib/money";
import { Reveal } from "@/components/motion/Motion";
import { getI18n } from "@/i18n/server";

const PAGES = ["a-propos", "contact", "faq", "livraison-retours", "confidentialite", "conditions-generales"] as const;
type Slug = (typeof PAGES)[number];
type T = Awaited<ReturnType<typeof getI18n>>["t"];

export const dynamicParams = false;
export const revalidate = 300;
export const generateStaticParams = () => PAGES.map((page) => ({ page }));

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const { page } = await params;
  const { t } = await getI18n();
  const meta = t.pages[page as Slug];
  return meta ? { title: meta.title, description: meta.description, alternates: { canonical: `/${page}` } } : {};
}

/** Texte saisi dans l'admin : paragraphes séparés par une ligne vide, "## " pour un intertitre. Rendu en texte (pas de HTML). */
function RichText({ body }: { body: string }) {
  return (
    <div className="space-y-4 leading-relaxed text-fg/80" lang="fr" dir="ltr">
      {body.split(/\n{2,}/).map((block, i) =>
        block.startsWith("## ") ? <h2 key={i} className="pt-4 font-display text-2xl text-fg">{block.slice(3)}</h2> : <p key={i} className="whitespace-pre-line">{block}</p>,
      )}
    </div>
  );
}

function Pending({ t }: { t: T }) {
  return (
    <p className="rounded-3xl border border-dashed border-line p-6 text-muted">
      {t.info.pending} <Link href="/contact" className="underline">{t.info.contactUs}</Link>.
    </p>
  );
}

export default async function InfoPage({ params }: PageProps<"/[page]">) {
  const slug = (await params).page as Slug;
  if (!PAGES.includes(slug)) notFound();
  const [blocks, { store }, { t, locale }] = await Promise.all([getContentBlocks(slug === "faq" ? "faq" : `page:${slug}`), getPublicSettings(), getI18n()]);
  const meta = t.pages[slug];
  const main = slug === "faq" ? undefined : blocks[0];
  // Contenus saisis dans l'admin (français) : signalés comme tels dans les autres langues.
  const frenchNote = locale !== "fr" && blocks.length > 0 && <p className="mb-6 text-sm text-muted">{t.info.frenchOnly}</p>;

  return (
    <div className="container-lux max-w-3xl py-16 lg:py-24">
      <Reveal>
        <p className="eyebrow text-amber">{meta.eyebrow}</p>
        <h1 className="mt-3 font-display text-5xl sm:text-6xl">{locale === "fr" ? main?.title || meta.title : meta.title}</h1>
      </Reveal>
      <div className="mt-10 space-y-10">
        {frenchNote}
        {slug === "faq" ? (
          blocks.length ? (
            <div className="divide-y divide-line border-y border-line">
              {blocks.map((b) => (
                <details key={b.id} className="group py-5">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-xl" lang="fr" dir="ltr">
                    {b.title}
                    <span aria-hidden className="text-2xl text-gold transition-transform duration-200 group-open:rotate-45">+</span>
                  </summary>
                  {b.body && <div className="mt-3"><RichText body={b.body} /></div>}
                </details>
              ))}
            </div>
          ) : <Pending t={t} />
        ) : main?.body ? (
          <RichText body={main.body} />
        ) : slug !== "contact" && slug !== "livraison-retours" ? (
          <Pending t={t} />
        ) : null}

        {slug === "contact" && <ContactDetails store={store} t={t} />}
        {slug === "livraison-retours" && <ShippingTable t={t} />}
      </div>
    </div>
  );
}

function ContactDetails({ store, t }: { store: Awaited<ReturnType<typeof getPublicSettings>>["store"]; t: T }) {
  const wa = whatsappLink(store.whatsapp, t.info.waHello);
  const rows = [
    store.phone && { label: t.info.phone, value: <a href={`tel:${store.phone.replace(/\s/g, "")}`} dir="ltr" className="underline">{store.phone}</a> },
    store.email && { label: t.info.email, value: <a href={`mailto:${store.email}`} className="underline">{store.email}</a> },
    store.address && { label: t.info.store, value: store.address },
    store.hours && { label: t.info.hours, value: store.hours },
  ].filter(Boolean) as { label: string; value: React.ReactNode }[];
  if (!rows.length && !wa) return <Pending t={t} />;
  return (
    <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <dl className="space-y-4">
        {rows.map((r) => <div key={r.label}><dt className="eyebrow text-muted">{r.label}</dt><dd className="mt-1 text-lg">{r.value}</dd></div>)}
      </dl>
      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-gold mt-6">{t.info.waWrite}</a>}
    </div>
  );
}

async function ShippingTable({ t }: { t: T }) {
  const zones = await getActiveGovernorates();
  if (!zones.length) return <p className="text-muted">{t.info.zonesSoon}</p>;
  return (
    <section aria-labelledby="zones-title">
      <h2 id="zones-title" className="font-display text-3xl">{t.info.zonesTitle}</h2>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-line">
        <table className="w-full text-start text-sm">
          <thead className="bg-surface-2"><tr><th className="px-4 py-3 text-start">{t.info.gov}</th><th className="px-4 py-3 text-start">{t.info.fee}</th><th className="px-4 py-3 text-start">{t.info.freeFrom}</th><th className="px-4 py-3 text-start">{t.info.eta}</th></tr></thead>
          <tbody className="divide-y divide-line bg-surface">
            {zones.map((z) => (
              <tr key={z.governorate}>
                <td className="px-4 py-2.5">{z.governorate}</td>
                <td className="px-4 py-2.5">{z.fee_tnd > 0 ? formatTnd(z.fee_tnd) : t.summary.free}</td>
                <td className="px-4 py-2.5">{z.free_from_tnd ? formatTnd(z.free_from_tnd) : "—"}</td>
                <td className="px-4 py-2.5">{z.eta_text ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
