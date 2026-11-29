"use client";

import type { ReactNode } from "react";
import { Link as IntlLink } from "@/i18n/navigation";
import { MagneticLink } from "@/experience/fx/MagneticLink";
import { ArrowRightIcon, PlayIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";

export interface HeroCtaProps {
  href: string;
  variant: "primary" | "secondary";
  tone?: "dark" | "light";
  children: ReactNode;
  className?: string;
}

/**
 * Hero-scoped tactile CTA buttons with magnetic fine-pointer pull:
 * - Dark tone (home hero): skewed parallelogram buttons matching the volcanic reference
 *   (filled orange gradient + warm glow + sliding arrow; outlined white parallelogram + play glyph).
 *   Skew lives strictly on the background plate so text glyphs (especially Arabic) stay upright.
 * - Light tone (/about): daylight pill buttons with circular sliding arrow wells.
 */
export function HeroCta({
  href,
  variant,
  tone = "dark",
  children,
  className,
}: HeroCtaProps) {
  const isPrimary = variant === "primary";
  const isDark = tone === "dark";

  return (
    <MagneticLink
      strength={isPrimary ? 0.2 : 0.16}
      maxOffset={isPrimary ? 8 : 6}
      className="max-w-full"
    >
      <IntlLink
        href={href}
        data-cursor="pointer"
        data-tone={tone}
        className={cn(
          "hero-cta group",
          isDark ? "hero-cta--skew" : "hero-cta--pill",
          isPrimary ? "hero-cta--primary" : "hero-cta--secondary",
          className,
        )}
      >
        {isDark ? (
          <>
            <span aria-hidden="true" className="hero-cta__plate">
              {isPrimary ? <span className="hero-cta__sheen" /> : null}
            </span>
            <span className="hero-cta__content">
              {!isPrimary ? (
                <span aria-hidden="true" className="hero-cta__play">
                  <PlayIcon size={12} className="rtl-flip" />
                </span>
              ) : null}
              <span className="hero-cta__label">{children}</span>
              {isPrimary ? (
                <span aria-hidden="true" className="hero-cta__arrow-slot">
                  <span className="hero-cta__arrow hero-cta__arrow--out">
                    <ArrowRightIcon size={16} />
                  </span>
                  <span className="hero-cta__arrow hero-cta__arrow--in">
                    <ArrowRightIcon size={16} />
                  </span>
                </span>
              ) : null}
            </span>
          </>
        ) : (
          <>
            {isPrimary ? <span aria-hidden="true" className="hero-cta__sheen" /> : null}
            <span className="hero-cta__label">{children}</span>
            <span aria-hidden="true" className="hero-cta__well">
              <span className="hero-cta__arrow hero-cta__arrow--out">
                <ArrowRightIcon size={isPrimary ? 15 : 14} />
              </span>
              <span className="hero-cta__arrow hero-cta__arrow--in">
                <ArrowRightIcon size={isPrimary ? 15 : 14} />
              </span>
            </span>
          </>
        )}
      </IntlLink>
    </MagneticLink>
  );
}
