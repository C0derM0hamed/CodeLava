import { useId, type ReactNode } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Link } from "@/i18n/navigation";
import { splitHeadline } from "./utils";
import "./home-sections.css";

/**
 * Splits a section headline into two balanced lines so the closing line renders
 * in the signature italic fiery orange gradient + calligraphic brush swoosh.
 */
function splitVolcanicTitle(title: string): [string, string | null] {
  const clean = title.trim();
  if (clean.includes("\n")) return splitHeadline(clean);
  const words = clean.split(/\s+/);
  if (words.length === 2) return [words[0], words[1]];
  return splitHeadline(clean);
}

/** Signature volcanic calligraphic brush swoosh underline (RTL-mirrored). */
export function VolcanicSwoosh({ className }: { className?: string }) {
  const uid = useId().replace(/[:«»]/g, "");
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 380 26"
      fill="none"
      preserveAspectRatio="none"
      className={cn("hs-swoosh rtl-flip", className)}
    >
      <defs>
        <linearGradient id={`hs-swoosh-${uid}`} x1="8" y1="13" x2="372" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff9a3c" stopOpacity="0.16" />
          <stop offset="26%" stopColor="#ff7a14" stopOpacity="0.96" />
          <stop offset="68%" stopColor="#f25200" stopOpacity="1" />
          <stop offset="100%" stopColor="#e54500" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path
        d="M12 19.5 C120 5.5 248 2 368 18 C258 10.2 138 12.2 12 19.5 Z"
        fill={`url(#hs-swoosh-${uid})`}
      />
    </svg>
  );
}

export interface VolcanicHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  titleId?: string;
  surface?: "light" | "dark";
  align?: "start" | "center";
  size?: "md" | "lg";
  className?: string;
}

/**
 * CodeLava editorial section heading:
 * glowing orange rule + uppercase eyebrow, heavy two-tone display title with
 * italic orange gradient second line + brush swoosh underline, and warm lead copy.
 */
export function VolcanicHeading({
  eyebrow,
  title,
  description,
  titleId,
  surface = "light",
  align = "start",
  size = "md",
  className,
}: VolcanicHeadingProps) {
  const [line1, line2] = splitVolcanicTitle(title);

  return (
    <div
      className={cn(
        "hs-heading",
        surface === "dark" && "hs-heading--dark",
        align === "center" && "hs-heading--center",
        className,
      )}
    >
      {eyebrow ? (
        <p className="hs-eyebrow">
          <span aria-hidden="true" className="hs-eyebrow__rule" />
          <span className="hs-eyebrow__text">{eyebrow}</span>
          {align === "center" ? <span aria-hidden="true" className="hs-eyebrow__rule" /> : null}
        </p>
      ) : null}

      <h2 id={titleId} className={cn("hs-title", size === "lg" && "hs-title--lg")}>
        <span className="hs-title__line1">{line1}</span>
        {line2 ? (
          <span className="hs-title__accent-wrap">
            <span className="hs-title__line2">{line2}</span>
            <VolcanicSwoosh />
          </span>
        ) : null}
      </h2>

      {description ? <p className="hs-lead">{description}</p> : null}
    </div>
  );
}

export interface VolcanicPillCtaProps {
  href: string;
  label: string;
  variant?: "obsidian" | "lava" | "glass" | "dark-glass";
  rings?: boolean;
  className?: string;
}

/** Signature pill CTA with a circular arrow disc and optional concentric glow rings. */
export function VolcanicPillCta({
  href,
  label,
  variant = "obsidian",
  rings = false,
  className,
}: VolcanicPillCtaProps) {
  return (
    <div className={cn("hs-pill-cta-wrap", className)}>
      {rings ? (
        <>
          <span aria-hidden="true" className="hs-pill-cta-ring hs-pill-cta-ring--inner" />
          <span aria-hidden="true" className="hs-pill-cta-ring hs-pill-cta-ring--outer" />
        </>
      ) : null}
      <Link href={href} data-cursor="pointer" className={cn("hs-pill-cta group", `hs-pill-cta--${variant}`)}>
        <span>{label}</span>
        <span aria-hidden="true" className="hs-pill-cta__circle">
          <ArrowRightIcon
            size={18}
            strokeWidth={2}
            className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
          />
        </span>
      </Link>
    </div>
  );
}

/**
 * Glowing volcanic wave transition between light pearl/ivory sections and deep obsidian bands,
 * with an optional centered glowing `</>` brand emblem.
 */
export function VolcanicWaveEdge({
  position,
  emblem = false,
  outerBg = "#fbf9f7",
  innerBg = "#130e14",
}: {
  position: "top" | "bottom";
  emblem?: boolean;
  outerBg?: string;
  innerBg?: string;
}) {
  const uid = useId().replace(/[:«»]/g, "");
  const isTop = position === "top";
  const waveCurve = "M0 68 C240 20 470 24 720 68 C970 108 1200 22 1440 52";
  const fillPath = isTop
    ? `${waveCurve} L1440 112 L0 112 Z`
    : `${waveCurve} L1440 0 L0 0 Z`;

  return (
    <div
      className={cn("hs-wave-edge", isTop ? "hs-wave-edge--top" : "hs-wave-edge--bottom")}
      style={{ backgroundColor: outerBg }}
    >
      {emblem ? (
        <div aria-hidden="true" className="hs-wave-edge__emblem">
          <span className="hs-wave-edge__line hs-wave-edge__line--start" />
          <span className="hs-wave-edge__glyph">
            <svg width="34" height="22" viewBox="0 0 40 26" fill="none">
              <path
                d="M14 5L5 13L14 21M26 5L35 13L26 21M23 3L17 23"
                stroke="#ff8f26"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="hs-wave-edge__line hs-wave-edge__line--end" />
        </div>
      ) : null}

      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 112"
        preserveAspectRatio="none"
        className="hs-wave-edge__svg rtl-flip"
      >
        <defs>
          <linearGradient id={`hs-wave-rim-${uid}`} x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff6a00" stopOpacity="0" />
            <stop offset="18%" stopColor="#ff7a18" stopOpacity="0.68" />
            <stop offset="50%" stopColor="#ffcf6b" stopOpacity="0.98" />
            <stop offset="82%" stopColor="#ff7a18" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#ff6a00" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fillPath} fill={innerBg} />
        <path
          d={waveCurve}
          fill="none"
          stroke={`url(#hs-wave-rim-${uid})`}
          strokeWidth="9"
          vectorEffect="non-scaling-stroke"
          style={{ filter: "blur(7px)", opacity: 0.6 }}
        />
        <path
          d={waveCurve}
          fill="none"
          stroke={`url(#hs-wave-rim-${uid})`}
          strokeWidth="1.75"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/** Subtle glowing molten rock fissure overlay for dark volcanic cards (RTL-mirrored). */
export function VolcanicFissureArt({ className }: { className?: string }) {
  const uid = useId().replace(/[:«»]/g, "");
  return (
    <div aria-hidden="true" className={cn("hs-fissure-art", className)}>
      <svg viewBox="0 0 360 260" preserveAspectRatio="none" fill="none" className="h-full w-full">
        <defs>
          <radialGradient id={`hs-bloom-${uid}`} cx="88%" cy="90%" r="64%">
            <stop offset="0%" stopColor="#ff7b16" stopOpacity="0.54" />
            <stop offset="46%" stopColor="#d94200" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#140b08" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`hs-vein-${uid}`} x1="150" y1="260" x2="360" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff5500" stopOpacity="0.78" />
            <stop offset="45%" stopColor="#ff9b2e" stopOpacity="0.95" />
            <stop offset="76%" stopColor="#ffe7a6" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ff6a00" stopOpacity="0.88" />
          </linearGradient>
          <filter id={`hs-blur-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect width="360" height="260" fill={`url(#hs-bloom-${uid})`} />
        <path
          d="M158 260 C186 244 210 226 232 210 C256 192 282 190 308 172 C328 158 344 146 360 134 L360 260 Z"
          className="hs-fissure-art__slope"
          fill="rgba(10, 6, 5, 0.72)"
        />
        <path
          d="M156 260 C184 244 206 228 228 210 C250 192 278 190 304 172 C326 158 344 146 360 134"
          stroke="#ff6200"
          strokeWidth="12"
          strokeLinecap="round"
          filter={`url(#hs-blur-${uid})`}
          opacity="0.78"
        />
        <path
          d="M156 260 C184 244 206 228 228 210 C250 192 278 190 304 172 C326 158 344 146 360 134"
          stroke={`url(#hs-vein-${uid})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** Subtle warm silk wave contours on light porcelain cards (matches Services cards 2-6). */
export function SilkContourArt({ className }: { className?: string }) {
  const uid = useId().replace(/[:«»]/g, "");
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 340 260"
      preserveAspectRatio="none"
      fill="none"
      className={cn("hs-silk-art", className)}
    >
      <defs>
        <linearGradient id={`hs-silk1-${uid}`} x1="120" y1="260" x2="340" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ebd8cd" stopOpacity="0.06" />
          <stop offset="55%" stopColor="#ead5c8" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#f3e2d7" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={`hs-silk2-${uid}`} x1="180" y1="260" x2="340" y2="165" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f2e2d8" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#efe0d6" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <path
        d="M74 260 C138 242 186 218 232 184 C272 154 306 144 340 132 L340 260 Z"
        fill={`url(#hs-silk1-${uid})`}
      />
      <path
        d="M150 260 C206 244 248 214 290 192 C312 180 328 175 340 172 L340 260 Z"
        fill={`url(#hs-silk2-${uid})`}
      />
    </svg>
  );
}

/** Compact glowing `</>` chip motif for editorial cards and dark frames. */
export function CodeEmblemTag({ label, className }: { label?: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "hs-code-emblem inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[0.72rem] font-semibold text-ash-50 backdrop-blur-md",
        className,
      )}
    >
      <span aria-hidden="true" className="font-mono text-[0.72rem] font-bold text-[#ff8f26]">
        &lt;/&gt;
      </span>
      {label ? <span>{label}</span> : null}
    </span>
  );
}
