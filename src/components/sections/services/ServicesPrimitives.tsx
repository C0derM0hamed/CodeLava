import { useId, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Link } from "@/i18n/navigation";
import { ServiceIcon } from "./service-icons";

/**
 * Splits a display headline into two balanced lines so line 2 renders in
 * the signature italic fiery orange gradient + brush underline swoosh.
 */
export function splitServiceHeadline(title: string): [string, string | null] {
  const clean = title.trim();
  if (!clean) return ["", null];
  if (clean.includes("\n")) {
    const [first, ...rest] = clean.split("\n");
    const second = rest.join(" ").trim();
    return [first.trim(), second || null];
  }
  const commaIdx = clean.search(/[,،—–:]/);
  if (commaIdx > 2 && commaIdx < clean.length - 4) {
    const first = clean.slice(0, commaIdx + 1).trim();
    const second = clean.slice(commaIdx + 1).trim();
    if (first && second) return [first, second];
  }
  const words = clean.split(/\s+/);
  if (words.length <= 1) return ["", clean];
  if (words.length === 2) return [words[0], words[1]];
  if (words.length === 3) return [words.slice(0, 1).join(" "), words.slice(1).join(" ")];
  const pivot = Math.ceil(words.length / 2);
  return [words.slice(0, pivot).join(" "), words.slice(pivot).join(" ")];
}

/** Kept for export compatibility — editorial headings stay clean without curved swooshes. */
export function ServiceBrushSwoosh({ className: _className }: { className?: string }) {
  void _className;
  return null;
}

/** Architectural volcanic ridge frame flanking dark inner-page heroes (RTL-mirrored). */
export function ServiceHeroBracket({ className }: { className?: string }) {
  const uid = useId().replace(/[:«»]/g, "");
  return (
    <div aria-hidden="true" className={cn("svc-hero-bracket", className)}>
      <svg viewBox="0 0 44 260" fill="none" preserveAspectRatio="none" className="svc-hero-bracket__svg">
        <defs>
          <linearGradient id={`svc-ridge-${uid}`} x1="22" y1="6" x2="10" y2="256" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffcf6b" stopOpacity="1" />
            <stop offset="20%" stopColor="#ff8a2a" stopOpacity="0.95" />
            <stop offset="58%" stopColor="#e94e06" stopOpacity="0.62" />
            <stop offset="86%" stopColor="#b8360a" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#b8360a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M36 9 H18 L10 18 V116 L15 124 L7 132 L12 140 L10 148 V254"
          stroke={`url(#svc-ridge-${uid})`}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.18"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M36 9 H18 L10 18 V116 L15 124 L7 132 L12 140 L10 148 V254"
          stroke={`url(#svc-ridge-${uid})`}
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path d="M17.5 5.8 L20.7 9 L17.5 12.2 L14.3 9 Z" fill="#ffcf6b" opacity="0.95" />
      </svg>
    </div>
  );
}

/** Clean architectural wave transition between light pearl/ivory and dark obsidian bands. */
export function ServiceWaveEdge({
  position,
  emblem = false,
  outerBg = "#f7f3f1",
  innerBg = "#100c11",
}: {
  position: "top" | "bottom";
  emblem?: boolean;
  outerBg?: string;
  innerBg?: string;
}) {
  const uid = useId().replace(/[:«»]/g, "");
  const isTop = position === "top";
  const waveCurve = "M0 68 C240 20 470 24 720 68 C970 108 1200 22 1440 52";
  const fillPath = isTop ? `${waveCurve} L1440 112 L0 112 Z` : `${waveCurve} L1440 0 L0 0 Z`;

  return (
    <div
      className={cn("svc-wave-edge", isTop ? "svc-wave-edge--top" : "svc-wave-edge--bottom")}
      style={{ backgroundColor: outerBg }}
    >
      {emblem ? (
        <div aria-hidden="true" className="svc-wave-edge__emblem">
          <span className="svc-wave-edge__line svc-wave-edge__line--start" />
          <span className="svc-wave-edge__glyph">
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
          <span className="svc-wave-edge__line svc-wave-edge__line--end" />
        </div>
      ) : null}

      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 112"
        preserveAspectRatio="none"
        className="svc-wave-edge__svg rtl-flip"
      >
        <defs>
          <linearGradient id={`svc-wave-rim-${uid}`} x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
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
          stroke={`url(#svc-wave-rim-${uid})`}
          strokeWidth="1.25"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/** Kept for API compatibility — dark cards use crisp architectural surfaces without SVG blur lasers. */
export function ServiceLavaFissure({ className: _className, photo = false }: { className?: string; photo?: boolean }) {
  void _className;
  void photo;
  return null;
}

/** Subtle warm silk wave contours on porcelain glass cards (RTL-mirrored). */
export function ServiceSilkContour({ className }: { className?: string }) {
  const uid = useId().replace(/[:«»]/g, "");
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 340 260"
      preserveAspectRatio="none"
      fill="none"
      className={cn("svc-silk-art", className)}
    >
      <defs>
        <linearGradient id={`svc-silk1-${uid}`} x1="120" y1="260" x2="340" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ebd8cd" stopOpacity="0.06" />
          <stop offset="55%" stopColor="#ead5c8" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#f3e2d7" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id={`svc-silk2-${uid}`} x1="180" y1="260" x2="340" y2="165" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f2e2d8" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#efe0d6" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <path
        d="M74 260 C138 242 186 218 232 184 C272 154 306 144 340 132 L340 260 Z"
        fill={`url(#svc-silk1-${uid})`}
      />
      <path
        d="M150 260 C206 244 248 214 290 192 C312 180 328 175 340 172 L340 260 Z"
        fill={`url(#svc-silk2-${uid})`}
      />
    </svg>
  );
}

/** Editorial custom SVG glyphs matching HomeServices iconography with ServiceIcon fallback. */
export function ServiceDisciplineGlyph({
  slug,
  iconName,
  size = 26,
}: {
  slug: string;
  iconName: string | null | undefined;
  size?: number;
}) {
  switch (slug) {
    case "custom-web-platforms":
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M9.5 8.5L4 14L9.5 19.5M18.5 8.5L24 14L18.5 19.5M16 6.5L12 21.5"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "ai-solutions-automation":
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M17.2 4.5L18.9 9.7L24 11.4L18.9 13.1L17.2 18.3L15.5 13.1L10.4 11.4L15.5 9.7L17.2 4.5Z"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinejoin="round"
          />
          <path
            d="M8.8 14.5L9.9 17.8L13.2 18.9L9.9 20L8.8 23.3L7.7 20L4.4 18.9L7.7 17.8L8.8 14.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "product-design":
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M5.5 7.5H22.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="4.5" cy="7.5" r="1.75" fill="currentColor" />
          <circle cx="23.5" cy="7.5" r="1.75" fill="currentColor" />
          <rect
            x="11.75"
            y="5.25"
            width="4.5"
            height="4.5"
            rx="1"
            fill="var(--svc-icon-fill, #fff2e8)"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M7 19.5V15.5C7 11.5 10.1 9.5 14 9.5C17.9 9.5 21 11.5 21 15.5V19.5"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <rect
            x="4.75"
            y="19"
            width="4.5"
            height="4.5"
            rx="1"
            fill="var(--svc-icon-fill, #fff2e8)"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="18.75"
            y="19"
            width="4.5"
            height="4.5"
            rx="1"
            fill="var(--svc-icon-fill, #fff2e8)"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );
    default:
      return <ServiceIcon name={iconName} size={size - 1} strokeWidth={1.8} />;
  }
}

export interface ServiceSectionHeadingProps {
  as?: "h1" | "h2";
  eyebrow?: string;
  title: string;
  description?: string;
  titleId?: string;
  surface?: "light" | "dark";
  size?: "md" | "lg" | "hero";
  className?: string;
}

/** Editorial CodeLava heading: orange rule + uppercase eyebrow, two-tone display title + brush swoosh. */
export function ServiceSectionHeading({
  as = "h2",
  eyebrow,
  title,
  description,
  titleId,
  surface = "light",
  size = "md",
  className,
}: ServiceSectionHeadingProps) {
  const Heading = as;
  const [line1, line2] = splitServiceHeadline(title);

  return (
    <div className={cn("svc-heading", surface === "dark" && "svc-heading--dark", className)}>
      {eyebrow ? (
        <p className="svc-eyebrow">
          <span aria-hidden="true" className="svc-eyebrow__rule" />
          <span className="svc-eyebrow__text">{eyebrow}</span>
        </p>
      ) : null}

      <Heading
        id={titleId}
        className={cn(
          "svc-title",
          size === "lg" && "svc-title--lg",
          size === "hero" && "svc-title--hero",
        )}
      >
        {line1 ? <span className="svc-title__line1">{line1}</span> : null}
        {line2 ? (
          <span className="svc-title__accent-wrap">
            <span className="svc-title__line2">{line2}</span>
            <ServiceBrushSwoosh />
          </span>
        ) : null}
      </Heading>

      {description ? <p className="svc-lead">{description}</p> : null}
    </div>
  );
}

export interface ServicePillCtaProps {
  href: string;
  label: string;
  variant?: "obsidian" | "lava" | "glass" | "dark-glass";
  rings?: boolean;
  direction?: "forward" | "down";
  className?: string;
}

/** Signature pill CTA with circular arrow disc and optional concentric glow rings. */
export function ServicePillCta({
  href,
  label,
  variant = "obsidian",
  direction = "forward",
  className,
}: ServicePillCtaProps) {
  const isAnchor = href.startsWith("#");
  const icon =
    direction === "down" ? (
      <ArrowDown
        size={17}
        strokeWidth={2.1}
        aria-hidden="true"
        className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-y-0.5"
      />
    ) : (
      <ArrowRightIcon
        size={18}
        strokeWidth={2}
        className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
      />
    );

  const inner = (
    <>
      <span>{label}</span>
      <span aria-hidden="true" className="svc-pill-cta__circle">
        {icon}
      </span>
    </>
  );

  return (
    <div className={cn("svc-pill-cta-wrap", className)}>
      {isAnchor ? (
        <a href={href} data-cursor="pointer" className={cn("svc-pill-cta group", `svc-pill-cta--${variant}`)}>
          {inner}
        </a>
      ) : (
        <Link href={href} data-cursor="pointer" className={cn("svc-pill-cta group", `svc-pill-cta--${variant}`)}>
          {inner}
        </Link>
      )}
    </div>
  );
}

/** Compact glowing `</>` brand chip for dark headers & studio frames. */
export function ServiceCodeTag({ label, className }: { label?: ReactNode; className?: string }) {
  return (
    <span className={cn("svc-code-tag", className)}>
      <span aria-hidden="true" className="svc-code-tag__glyph">
        &lt;/&gt;
      </span>
      {label ? <span>{label}</span> : null}
    </span>
  );
}
