import type { ProductTheme } from "@/lib/images";

export const THEME_STYLES: Record<ProductTheme, { bg: string; bg2: string; liquid: string; liquid2: string; label: string; swatch: string; text: "light" | "dark" }> = {
  obsidian: { bg: "#1c1916", bg2: "#0b0a09", liquid: "#7a4c22", liquid2: "#2a1a0c", label: "#e8cf9a", swatch: "#171513", text: "light" },
  amber: { bg: "#b57440", bg2: "#5e3416", liquid: "#d39545", liquid2: "#7a4a1c", label: "#f7e2b4", swatch: "#9b5e2e", text: "light" },
  ivory: { bg: "#f3ece1", bg2: "#e3d4bf", liquid: "#efd39a", liquid2: "#c79a52", label: "#8a6430", swatch: "#f7f4ef", text: "dark" },
  rose: { bg: "#eed2cc", bg2: "#c99690", liquid: "#f0b8ae", liquid2: "#b86d66", label: "#7d4a3a", swatch: "#c98f8a", text: "dark" },
};

/**
 * Flacon vectoriel "photo-like" (verre épais, bouchon cylindrique doré, reflets, reflet au sol),
 * utilisé tant qu'aucune vraie photo n'est fournie. `shine` ajoute un balayage lumineux animé (CSS).
 */
export function BottleArt({ theme = "obsidian", label = "ÉCLAT", className, bare = false, shine = false }: { theme?: ProductTheme; label?: string; className?: string; bare?: boolean; shine?: boolean }) {
  const t = THEME_STYLES[theme];
  const id = `b-${theme}`;
  const u = (n: string) => `url(#${id}-${n})`;
  const body = "M128 178 h144 a30 30 0 0 1 30 30 v190 a30 30 0 0 1 -30 30 h-144 a30 30 0 0 1 -30 -30 v-190 a30 30 0 0 1 30 -30 z";
  return (
    <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`Illustration de flacon ${label}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="40%" r="75%">
          <stop offset="0" stopColor={t.bg} />
          <stop offset="1" stopColor={t.bg2} />
        </radialGradient>
        {/* métal brossé, ombrage cylindrique */}
        <linearGradient id={`${id}-cap`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a5424" />
          <stop offset=".16" stopColor="#E9C988" />
          <stop offset=".32" stopColor="#FFF1CF" />
          <stop offset=".5" stopColor="#C99A52" />
          <stop offset=".78" stopColor="#8E6229" />
          <stop offset="1" stopColor="#D9B46E" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F7E2B4" />
          <stop offset=".4" stopColor="#D8B36C" />
          <stop offset=".7" stopColor="#A87533" />
          <stop offset="1" stopColor="#F2D99F" />
        </linearGradient>
        <linearGradient id={`${id}-liquid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.liquid} stopOpacity=".92" />
          <stop offset="1" stopColor={t.liquid2} />
        </linearGradient>
        <linearGradient id={`${id}-depth`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".35" />
          <stop offset=".22" stopColor="#000" stopOpacity="0" />
          <stop offset=".75" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".45" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".42" />
          <stop offset=".1" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".86" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id={`${id}-base`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".05" />
          <stop offset="1" stopColor="#fff" stopOpacity=".32" />
        </linearGradient>
        <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-reflect`}>
          <rect x="0" y="428" width="400" height="72" fill={u("fade")} />
        </mask>
        <clipPath id={`${id}-clip`}>
          <path d={body} />
        </clipPath>
      </defs>

      {!bare && <rect width="400" height="500" fill={u("bg")} />}

      {/* reflet au sol */}
      <g mask={`url(#${id}-reflect)`}>
        <path d={body} fill={u("liquid")} transform="matrix(1 0 0 -1 0 856)" />
      </g>
      <ellipse cx="200" cy="430" rx="126" ry="10" fill="#000" opacity=".28" />

      {/* bouchon cylindrique */}
      <rect x="162" y="70" width="76" height="86" rx="5" fill={u("cap")} />
      <ellipse cx="200" cy="71" rx="38" ry="7" fill="#FFF3D6" opacity=".9" />
      {[92, 112, 132].map((y) => (
        <line key={y} x1="163" x2="237" y1={y} y2={y} stroke="#6b4a20" strokeOpacity=".25" />
      ))}
      {/* col */}
      <rect x="176" y="154" width="48" height="26" rx="3" fill={u("cap")} opacity=".9" />

      {/* corps : liquide, verre épais, profondeur, biseaux */}
      <path d={body} fill={u("liquid")} />
      <rect x="98" y="398" width="204" height="30" fill={u("base")} clipPath={`url(#${id}-clip)`} />
      <path d={body} fill={u("depth")} />
      <path d={body} fill={u("glass")} stroke={u("gold")} strokeOpacity=".6" strokeWidth="2" />
      <path d="M116 200 v186" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
      <path d="M130 196 h120" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" />
      <path d="M287 210 v176" stroke="#fff" strokeOpacity=".2" strokeWidth="2" strokeLinecap="round" />

      {shine && (
        <g clipPath={`url(#${id}-clip)`}>
          <g className="bottle-sweep">
            <rect x="40" y="160" width="70" height="300" fill={u("sweep")} transform="skewX(-18)" />
          </g>
        </g>
      )}

      {/* étiquette : monogramme + logotype */}
      <circle cx="200" cy="250" r="15" fill="none" stroke={t.label} strokeOpacity=".8" />
      <text x="200" y="257" textAnchor="middle" fontFamily="Georgia, serif" fontSize="19" fill={t.label}>É</text>
      <text x="200" y="310" textAnchor="middle" fontFamily="Georgia, serif" fontSize="34" letterSpacing="6" fill={t.label}>
        ÉCLAT
      </text>
      <line x1="160" y1="323" x2="240" y2="323" stroke={t.label} strokeWidth="1" opacity=".7" />
      <text x="200" y="343" textAnchor="middle" fontFamily="Georgia, serif" fontSize="11" letterSpacing="6" fill={t.label}>
        PARFUMS
      </text>
    </svg>
  );
}
