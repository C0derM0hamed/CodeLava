import Image from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/components/ui/cn";

export type LogoTone = "auto" | "light" | "dark";

export const MARK_WIDTH = 256;
export const MARK_HEIGHT = 166;

export interface LogoMarkProps {
  /** Rendered height in px (or any CSS length). Width follows the natural aspect ratio. */
  size?: number | string;
  /** Optional responsive Tailwind height classes (e.g. "h-8 md:h-10"). Overrides inline `size` height when provided. */
  sizeClassName?: string;
  /** @deprecated kept for call-site compatibility. */
  detail?: "auto" | "full" | "simple";
  /** @deprecated kept for call-site compatibility. */
  animated?: boolean;
  /** @deprecated kept for call-site compatibility. */
  glow?: boolean;
  /**
   * Which background the mark sits on. "auto" follows the surrounding surface tokens
   * (`.surface-dark`, `[data-surface="dark"]`, `[data-hero-dark="true"]` flip automatically);
   * "light"/"dark" force it.
   */
  tone?: LogoTone;
  /** Preload mark image when rendered above the fold (e.g. site header). */
  priority?: boolean;
  className?: string;
  title?: string;
  "aria-hidden"?: boolean;
}

/** CSS variables that force a tone regardless of the surrounding surface. */
export const LOGO_TONE_VARS: Record<Exclude<LogoTone, "auto">, CSSProperties> = {
  light: {
    "--logo-word": "var(--ink-900)",
    "--logo-rock": "var(--ink-800)",
    "--logo-rock-edge": "var(--ink-600)",
    "--gradient-lava-wordmark": "var(--gradient-lava-wordmark-deep)",
  } as CSSProperties,
  dark: {
    "--logo-word": "var(--ash-50)",
    "--logo-rock": "var(--ink-600)",
    "--logo-rock-edge": "var(--ink-400)",
    "--gradient-lava-wordmark": "var(--gradient-lava-wordmark-bright)",
  } as CSSProperties,
};

/**
 * Official CodeLava emblem: code brackets `< >` framing the erupting lava volcano.
 * Uses transparent, de-haloed raster assets in light (ink `<`) and dark (white `<`) variants.
 */
export function LogoMark({
  size = 36,
  sizeClassName,
  tone = "auto",
  priority = false,
  className = "",
  title = "CodeLava",
  "aria-hidden": ariaHidden,
}: LogoMarkProps) {
  const numericSize = typeof size === "number" ? size : Number.parseFloat(size);
  const heightStyle = sizeClassName ? undefined : typeof size === "number" ? `${size}px` : size;
  const isDecorative = ariaHidden === true;
  const toneStyle = tone === "auto" ? undefined : LOGO_TONE_VARS[tone];
  const imgSizes = Number.isFinite(numericSize) && numericSize > 64 ? "220px" : "(max-width: 768px) 64px, 96px";
  const aspectRatio = `${MARK_WIDTH} / ${MARK_HEIGHT}`;
  const imgStyle: CSSProperties = heightStyle
    ? { height: heightStyle, width: "auto", aspectRatio }
    : { aspectRatio };
  const imgClass = cn("block shrink-0 select-none object-contain", sizeClassName ? `${sizeClassName} w-auto` : "");

  return (
    <span
      style={toneStyle}
      aria-hidden={isDecorative || undefined}
      className={cn("inline-flex shrink-0 select-none items-center", className)}
    >
      {tone !== "dark" ? (
        <Image
          src="/brand/logo-mark-light.webp"
          alt={title}
          width={MARK_WIDTH}
          height={MARK_HEIGHT}
          sizes={imgSizes}
          priority={priority}
          style={imgStyle}
          className={cn(imgClass, tone === "auto" && "cl-logo-light")}
        />
      ) : null}
      {tone !== "light" ? (
        <Image
          src="/brand/logo-mark-dark.webp"
          alt={title}
          width={MARK_WIDTH}
          height={MARK_HEIGHT}
          sizes={imgSizes}
          priority={priority}
          style={imgStyle}
          className={cn(imgClass, tone === "auto" && "cl-logo-dark")}
        />
      ) : null}
    </span>
  );
}
