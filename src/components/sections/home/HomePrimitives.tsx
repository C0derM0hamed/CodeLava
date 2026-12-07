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

/** Kept for export compatibility — editorial headings stay clean without curved swooshes. */
export function VolcanicSwoosh({ className: _className }: { className?: string }) {
  void _className;
  return null;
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
  className,
}: VolcanicPillCtaProps) {
  return (
    <div className={cn("hs-pill-cta-wrap", className)}>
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
            <svg width="28" height="18" viewBox="0 0 40 26" fill="none">
              <path
                d="M14 5L5 13L14 21M26 5L35 13L26 21M23 3L17 23"
                stroke="#ff8a2a"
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
            <stop offset="20%" stopColor="#ff7a18" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#ff9c3c" stopOpacity="0.52" />
            <stop offset="80%" stopColor="#ff7a18" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ff6a00" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fillPath} fill={innerBg} />
        <path
          d={waveCurve}
          fill="none"
          stroke={`url(#hs-wave-rim-${uid})`}
          strokeWidth="1.25"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/** Kept for API compatibility — dark cards use crisp architectural surfaces without SVG blur lasers. */
export function VolcanicFissureArt({ className: _className }: { className?: string }) {
  void _className;
  return null;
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
      className={cn(
        "hs-silk-art pointer-events-none absolute inset-0 z-0 h-full w-full rtl:-scale-x-100",
        className,
      )}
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
        "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[0.72rem] font-semibold text-ash-50",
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
