"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Fragment, useRef, type PointerEvent } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { stiffness: 120, damping: 18, mass: 0.6 };

/** Position du pointeur normalisée (-0.5…0.5), lissée par ressort ; inactive au tactile et en mouvement réduit. */
function usePointerTilt() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, SPRING);
  const y = useSpring(my, SPRING);
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
  };
  return { x, y, onPointerMove, onPointerLeave };
}

const shift = (px: number) => (n: number) => `${n * px}px`;

// Positions fixes (pas d'aléatoire au rendu : pas d'écart serveur/client).
const SPARKLES = Array.from({ length: 16 }, (_, i) => ({
  left: `${((i * 37) % 86) + 7}%`,
  bottom: `${(i * 23) % 45}%`,
  size: 3 + (i % 4) * 2,
  dur: `${6 + (i % 5)}s`,
  delay: `${-i * 0.85}s`,
  dx: `${((i % 3) - 1) * 24}px`,
}));
const SMOKE = [
  { left: "18%", bottom: "18%", w: 180, h: 260, dur: "13s", delay: "0s" },
  { left: "52%", bottom: "12%", w: 220, h: 300, dur: "15s", delay: "-5s" },
  { left: "34%", bottom: "24%", w: 160, h: 240, dur: "11s", delay: "-9s" },
];

/**
 * Scène 3D du hero : perspective, inclinaison suivant la souris, calques à profondeurs différentes
 * (flacons secondaires, flacon principal, particules), flottement et parallaxe au scroll.
 */
export function HeroStage({ main, back, className }: { main: React.ReactNode; back?: [React.ReactNode, React.ReactNode]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { x, y, onPointerMove, onPointerLeave } = usePointerTilt();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scrollY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "16%"]);

  const rotateY = useTransform(x, (n) => n * 22);
  const rotateX = useTransform(y, (n) => n * -16);
  const backX = useTransform(x, shift(-36));
  const backY = useTransform(y, shift(-24));
  const frontX = useTransform(x, shift(18));
  const glowX = useTransform(x, (n) => `${50 + n * 24}%`);
  const glowY = useTransform(y, (n) => `${42 + n * 24}%`);
  const glow = useTransform([glowX, glowY], ([gx, gy]) => `radial-gradient(ellipse 34% 30% at ${gx} ${gy}, rgba(232,207,154,0.38), transparent)`);

  return (
    <motion.div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{ y: scrollY, perspective: 1100 }}
      className={`relative ${className ?? ""}`}
      initial={{ opacity: 0, scale: reduce ? 1 : 1.08 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      <motion.div aria-hidden className="pointer-events-none absolute inset-[-12%]" style={{ background: glow }} />

      {SMOKE.map((s, i) => (
        <span key={i} aria-hidden className="smoke" style={{ left: s.left, bottom: s.bottom, width: s.w, height: s.h, ["--dur" as string]: s.dur, ["--delay" as string]: s.delay }} />
      ))}

      <motion.div className="relative h-full w-full" style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
        {back && (
          <motion.div aria-hidden className="absolute inset-0" style={{ x: backX, y: backY, transformStyle: "preserve-3d" }}>
            <motion.div className="absolute bottom-[8%] left-[-14%] w-[46%] opacity-80 blur-[1px]" style={{ translateZ: -140 }} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 0.8, x: 0 }} transition={{ duration: 1.2, delay: 0.5, ease: EASE }}>
              {back[0]}
            </motion.div>
            <motion.div className="absolute right-[-12%] bottom-[10%] w-[40%] opacity-75 blur-[1.5px]" style={{ translateZ: -180 }} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 0.75, x: 0 }} transition={{ duration: 1.2, delay: 0.65, ease: EASE }}>
              {back[1]}
            </motion.div>
          </motion.div>
        )}

        {/* podium doré */}
        <div aria-hidden className="absolute bottom-[3%] left-1/2 h-[9%] w-[78%] rounded-[50%] border border-gold/45 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.35),rgba(11,10,9,0.2)_60%,transparent_72%)] shadow-[0_0_60px_rgba(212,175,55,0.25)]" style={{ transform: "translateX(-50%) translateZ(-20px)" }} />

        <motion.div className="relative h-full w-full" style={{ x: frontX, translateZ: 60 }}>
          <motion.div className="h-full w-full" animate={reduce ? undefined : { y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
            {main}
          </motion.div>
        </motion.div>
      </motion.div>

      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {SPARKLES.map((s, i) => (
          <span key={i} className="sparkle" style={{ left: s.left, bottom: s.bottom, width: s.size, height: s.size, ["--dur" as string]: s.dur, ["--delay" as string]: s.delay, ["--dx" as string]: s.dx }} />
        ))}
      </div>
    </motion.div>
  );
}

/** Carte inclinable en 3D avec reflet qui suit le pointeur (souris uniquement). */
export function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const { x, y, onPointerMove, onPointerLeave } = usePointerTilt();
  const rotateY = useTransform(x, (n) => n * 16);
  const rotateX = useTransform(y, (n) => n * -16);
  const glare = useTransform([x, y], ([gx, gy]) => `radial-gradient(circle at ${50 + (gx as number) * 100}% ${50 + (gy as number) * 100}%, rgba(255,246,220,0.35), transparent 55%)`);
  return (
    <div style={{ perspective: 900 }} className={className} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <motion.div className="group/tilt relative h-full w-full" style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
        {children}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-md opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100" style={{ background: glare }} />
      </motion.div>
    </div>
  );
}

/** Titre révélé mot par mot (masque + montée). Le texte reste un seul nœud lisible par les lecteurs d'écran. */
export function SplitReveal({ text, className, as = "h2", id }: { text: string; className?: string; as?: "h1" | "h2"; id?: string }) {
  const Tag = motion[as];
  const words = text.split(" ");
  return (
    <Tag id={id} className={className} aria-label={text} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ staggerChildren: 0.07 }}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span className="inline-block" variants={{ hidden: { y: "110%", rotateX: -60, opacity: 0 }, show: { y: 0, rotateX: 0, opacity: 1, transition: { duration: 0.8, ease: EASE } } }}>
              {w}
            </motion.span>
          </span>{" "}
        </Fragment>
      ))}
    </Tag>
  );
}
