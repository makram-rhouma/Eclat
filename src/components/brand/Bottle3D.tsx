"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { BOTTLE_COLORS, type BottleColor } from "@/lib/bottle";
import { useI18n } from "@/i18n/client";

/*
 * Flacon en vraie 3D CSS (faces positionnées dans l'espace, preserve-3d) :
 * verre translucide, liquide intérieur, bouchon cylindrique doré. Unité = em : la taille suit font-size.
 */
const W = 10; // largeur du corps
const H = 11; // hauteur du corps
const D = 6; // profondeur du corps
const NECK = 0.9;
const CAP_H = 4;
const CAP_R = 2.4;
const SIDES = 16;

type FaceProps = { w: number; h: number; y?: number; transform: string; style?: CSSProperties; children?: React.ReactNode; className?: string };
function Face({ w, h, y = 0, transform, style, children, className }: FaceProps) {
  return (
    <div
      className={`absolute top-1/2 left-1/2 ${className ?? ""}`}
      style={{ width: `${w}em`, height: `${h}em`, marginLeft: `${-w / 2}em`, marginTop: `${-h / 2}em`, transform: `translateY(${y}em) ${transform}`, backfaceVisibility: "visible", ...style }}
    >
      {children}
    </div>
  );
}

function Box({ w, h, d, y = 0, face }: { w: number; h: number; d: number; y?: number; face: (side: "front" | "back" | "left" | "right" | "top" | "bottom") => CSSProperties }) {
  return (
    <>
      <Face w={w} h={h} y={y} transform={`translateZ(${d / 2}em)`} style={face("front")} />
      <Face w={w} h={h} y={y} transform={`rotateY(180deg) translateZ(${d / 2}em)`} style={face("back")} />
      <Face w={d} h={h} y={y} transform={`rotateY(-90deg) translateZ(${w / 2}em)`} style={face("left")} />
      <Face w={d} h={h} y={y} transform={`rotateY(90deg) translateZ(${w / 2}em)`} style={face("right")} />
      <Face w={w} h={d} y={y} transform={`translateY(${-h / 2}em) rotateX(90deg)`} style={face("top")} />
      <Face w={w} h={d} y={y} transform={`translateY(${h / 2}em) rotateX(-90deg)`} style={face("bottom")} />
    </>
  );
}

function Cylinder({ r, h, y, sides, background }: { r: number; h: number; y: number; sides: number; background: string }) {
  const fw = 2 * r * Math.tan(Math.PI / sides) + 0.03;
  return (
    <>
      {Array.from({ length: sides }, (_, i) => {
        const a = (360 / sides) * i;
        // éclairage figé par face : donne le modelé métallique du cylindre
        const light = 0.62 + 0.5 * ((Math.cos(((a - 35) * Math.PI) / 180) + 1) / 2);
        return <Face key={i} w={fw} h={h} y={y} transform={`rotateY(${a}deg) translateZ(${r}em)`} style={{ background, filter: `brightness(${light.toFixed(2)})` }} />;
      })}
      <Face w={r * 2} h={r * 2} y={y - h / 2} transform="rotateX(90deg)" style={{ borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #fff6dc, #e2bf78 45%, #a87533)" }} />
    </>
  );
}

export function BottleStructure({ color, label = true }: { color: BottleColor; label?: boolean }) {
  const c = BOTTLE_COLORS[color];
  const glass = (side: string): CSSProperties => ({
    background:
      side === "front" || side === "back"
        ? "linear-gradient(100deg, rgba(255,255,255,.42) 0%, rgba(255,255,255,.07) 14%, rgba(255,255,255,0) 62%, rgba(255,255,255,.22) 100%)"
        : "linear-gradient(90deg, rgba(255,255,255,.28), rgba(255,255,255,.05))",
    border: "1px solid color-mix(in oklab, var(--color-fg) 16%, rgba(255,236,196,.55))",
    borderRadius: side === "top" || side === "bottom" ? "0.4em" : "0.7em",
    boxShadow: "inset 0 0 1.4em rgba(255,255,255,.12)",
  });
  const liquid = (side: string): CSSProperties => ({
    background: side === "top" ? c.hi : `linear-gradient(180deg, ${c.hi} 0%, ${c.liquid} 70%, ${c.deep} 100%)`,
    opacity: 0.93,
    borderRadius: "0.45em",
    filter: side === "left" || side === "right" ? "brightness(.78)" : side === "back" ? "brightness(.85)" : undefined,
  });
  const capBand = "linear-gradient(180deg, #fff1cf 0%, #e9c988 12%, #c99a52 40%, #8e6229 72%, #d9b46e 100%)";
  return (
    <>
      <Box w={W - 1.3} h={H - 2.4} d={D - 1.3} y={0.95} face={liquid} />
      <Box w={W} h={H} d={D} face={glass} />
      {label && (
        <Face w={W} h={H} transform={`translateZ(${D / 2 + 0.01}em)`} className="grid place-items-center">
          <div className="text-center font-display leading-none" style={{ color: c.label }}>
            <div className="mx-auto mb-[0.7em] grid size-[2.2em] place-items-center rounded-full border text-[1.1em]" style={{ borderColor: c.label }}>É</div>
            <div className="text-[1.9em] tracking-[0.12em]">ÉCLAT</div>
            <div className="mx-auto my-[0.5em] h-px w-[5em]" style={{ background: c.label, opacity: 0.7 }} />
            <div className="text-[0.7em] tracking-[0.45em]">PARFUMS</div>
          </div>
        </Face>
      )}
      <Cylinder r={1.25} h={NECK} y={-H / 2 - NECK / 2} sides={10} background="linear-gradient(180deg,#a87533,#e2bf78,#8e6229)" />
      <Cylinder r={CAP_R} h={CAP_H} y={-H / 2 - NECK - CAP_H / 2} sides={SIDES} background={capBand} />
    </>
  );
}

/**
 * Flacon interactif : tourne seul, se fait pivoter au glisser (souris ou doigt).
 * `spin={false}` : angle fixe (cartes produit), qui pivote doucement au survol du parent `.group`.
 */
export function Bottle3D({ color, className, spin = true, label = true, tilt = -14 }: { color: BottleColor; className?: string; spin?: boolean; label?: boolean; tilt?: number }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const rotate = useMotionValue(-28);
  const drag = useRef<{ x: number; r: number } | null>(null);
  const anim = useRef<ReturnType<typeof animate> | null>(null);
  const transform = useTransform(rotate, (r) => `rotateX(${tilt}deg) rotateY(${r}deg)`);

  const start = () => {
    if (!spin || reduce) return;
    anim.current?.stop();
    anim.current = animate(rotate, rotate.get() + 360, { duration: 16, ease: "linear", repeat: Infinity });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- démarrage unique, l'animation se gère elle-même
  useEffect(() => { start(); return () => anim.current?.stop(); }, [spin, reduce]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!spin) return;
    anim.current?.stop();
    drag.current = { x: e.clientX, r: rotate.get() };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) rotate.set(drag.current.r + (e.clientX - drag.current.x) * 0.6);
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    start();
  };

  return (
    <div
      className={`relative select-none ${spin ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""} ${className ?? ""}`}
      style={{ perspective: "60em", width: "16em", height: "19em" }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="img"
      aria-label={`${t.bottle.aria} — ${t.bottle.colors[color]}`}
    >
      <div aria-hidden className="absolute bottom-[0.6em] left-1/2 h-[1.6em] w-[12em] -translate-x-1/2 rounded-[50%] bg-black/35 blur-[0.6em]" />
      <motion.div
        className={`absolute inset-0 top-[3.6em] ${spin ? "" : "transition-transform duration-700 ease-(--ease-lux) group-hover:[transform:rotateX(-14deg)_rotateY(-60deg)!important]"}`}
        style={{ transformStyle: "preserve-3d", transform }}
      >
        <BottleStructure color={color} label={label} />
      </motion.div>
    </div>
  );
}
