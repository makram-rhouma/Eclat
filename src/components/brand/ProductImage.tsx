import Image from "next/image";
import { Bottle3D } from "@/components/brand/Bottle3D";
import type { ReactNode } from "react";
import { mediaUrl, placeholderTheme, type ProductTheme } from "@/lib/images";
import { defaultBottleColor, type BottleColor } from "@/lib/bottle";

type Props = {
  path: string | null | undefined;
  alt: string;
  theme?: ProductTheme;
  /** Couleur de flacon personnalisée (panier) : remplace l'ambiance du produit pour le visuel 3D. */
  color?: BottleColor;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/** Photo Supabase Storage, ou flacon 3D généré si la photo est absente / temporaire. */
export function ProductImage({ path, alt, theme = "obsidian", color, sizes = "(max-width: 768px) 50vw, 25vw", priority, className = "" }: Props) {
  const placeholder = !path ? theme : placeholderTheme(path);
  if (placeholder) {
    return (
      <div className={`@container absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_50%_35%,color-mix(in_oklab,var(--color-gold)_22%,transparent),transparent_70%)] ${className}`}>
        <Bottle3D color={color ?? defaultBottleColor(placeholder)} spin={false} className="text-[4.4cqw]" />
      </div>
    );
  }
  if (isCutout(path!)) {
    return <CutoutStage className={className}><Image src={mediaUrl(path!)} alt={alt} fill sizes={sizes} priority={priority} className="object-contain" /></CutoutStage>;
  }
  return <Image src={mediaUrl(path!)} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}

/** Photo détourée par l'IA à l'upload (fond transparent) : chemin ".cutout.webp". */
export const isCutout = (path: string) => path.includes(".cutout.");

/** Scène 3D d'une photo détourée : halo doré, flottement en perspective, ombre au sol. */
export function CutoutStage({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,color-mix(in_oklab,var(--color-gold)_28%,transparent),transparent_70%)] ${className}`}>
      <div className="cutout-floor absolute inset-x-[22%] bottom-[7%] h-[5%] rounded-[50%] bg-black/45 blur-md" />
      <div className="cutout-float absolute inset-[9%] bottom-[12%] drop-shadow-[0_18px_22px_rgb(0_0_0/0.35)]">{children}</div>
    </div>
  );
}
