"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Hand } from "lucide-react";
import { Bottle3D } from "@/components/brand/Bottle3D";
import { HeroStage, SplitReveal } from "@/components/motion/Depth";
import { HeroText } from "@/components/motion/Motion";
import { BottleSwatches } from "@/components/storefront/BottleSwatches";
import { useBottleColor } from "@/features/cart/bottleColor";
import { BOTTLE_COLORS } from "@/lib/bottle";
import { useI18n } from "@/i18n/client";

export function HomeHero({ title, text, ctaLabel, ctaUrl }: { title: string; text: string; ctaLabel: string; ctaUrl: string }) {
  const { t } = useI18n();
  const [color, setColor] = useBottleColor("amber");
  const glow = BOTTLE_COLORS[color].liquid;

  return (
    <section className="relative isolate overflow-hidden">
      {/* aurore : suit la couleur d'accent du site et celle du flacon choisi */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="animate-drift absolute -top-1/3 end-[-15%] size-[70vmax] rounded-full opacity-60 blur-3xl transition-[background] duration-700" style={{ background: `radial-gradient(circle, color-mix(in oklab, ${glow} 55%, transparent), transparent 62%)` }} />
        <div className="animate-drift absolute bottom-[-35%] start-[-20%] size-[60vmax] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold)_35%,transparent),transparent_62%)] opacity-50 blur-3xl [animation-delay:-7s]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--color-fg)_6%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--color-fg)_6%,transparent)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
        <p className="absolute inset-x-0 bottom-[-0.18em] text-center font-display text-[26vw] leading-none font-semibold tracking-tight text-transparent opacity-[0.07] [-webkit-text-stroke:2px_var(--color-fg)] select-none">ÉCLAT</p>
      </div>

      <div className="container-lux grid min-h-[calc(100svh-5rem)] items-center gap-6 pt-6 pb-16 md:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div className="relative z-10 max-w-2xl">
          <HeroText>
            <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium">
              <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-gold opacity-70" /><span className="size-2 rounded-full bg-gold" /></span>
              {t.home.eyebrow}
            </p>
          </HeroText>
          <SplitReveal as="h1" text={title} className="mt-6 font-display text-[2.8rem] leading-[1.02] font-medium text-balance sm:text-6xl lg:text-[5.4rem]" />
          <HeroText delay={0.25}>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg">{text}</p>
          </HeroText>
          <HeroText delay={0.35} className="mt-9 flex flex-wrap gap-3">
            <Link href={ctaUrl} className="btn-gold group">
              {ctaLabel}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
            </Link>
            <a href="#atelier" className="btn-ghost">{t.home.ctaCreate}</a>
          </HeroText>
          <HeroText delay={0.45}>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {t.home.badges.map((b) => (
                <li key={b} className="flex items-center gap-2"><span className="size-1.5 rotate-45 bg-gold" />{b}</li>
              ))}
            </ul>
          </HeroText>
        </div>

        <div id="atelier" className="relative flex scroll-mt-28 flex-col items-center">
          <HeroStage className="grid h-[min(62svh,560px)] w-full max-w-[520px] place-items-center" main={<div className="grid h-full place-items-center"><Bottle3D color={color} className="text-[clamp(13px,3.4vw,25px)]" /></div>} />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6 }} className="glass -mt-4 flex flex-col items-center gap-3 rounded-3xl px-5 py-4 shadow-xl">
            <p className="text-xs font-semibold">
              {t.bottle.color} : <span className="text-amber">{t.bottle.colors[color]}</span>
            </p>
            <BottleSwatches value={color} onChange={setColor} />
            <p className="flex items-center gap-1.5 text-[0.7rem] text-muted"><Hand className="size-3.5" /> {t.home.dragHint}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
