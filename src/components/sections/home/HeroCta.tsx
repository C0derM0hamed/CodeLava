"use client";

import type { ReactNode } from "react";
import { Link as IntlLink } from "@/i18n/navigation";
import { MagneticLink } from "@/experience/fx/MagneticLink";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";

export interface HeroCtaProps {
  href: string;
  variant: "primary" | "secondary";
  tone?: "dark" | "light";
  children: ReactNode;
  className?: string;
}

/**
 * Tactile pill CTAs for both the volcanic dark hero stage and daylight heroes,
 * pairing fine-pointer magnetic pull with a directional sliding arrow well.
 */
export function HeroCta({
  href,
  variant,
  tone = "dark",
  children,
  className,
}: HeroCtaProps) {
  const isPrimary = variant === "primary";

  return (
    <MagneticLink
      strength={isPrimary ? 0.18 : 0.14}
      maxOffset={isPrimary ? 7 : 5}
      className="max-w-full"
    >
      <IntlLink
        href={href}
        data-cursor="pointer"
        data-tone={tone}
        className={cn(
          "hero-cta hero-cta--pill group active:scale-[0.98] motion-reduce:active:scale-100",
          isPrimary ? "hero-cta--primary" : "hero-cta--secondary",
          className,
        )}
      >
        <span className="hero-cta__label">{children}</span>
        <span aria-hidden="true" className="hero-cta__well">
          <span className="hero-cta__arrow hero-cta__arrow--out">
            <ArrowRightIcon size={isPrimary ? 15 : 14} />
          </span>
          <span className="hero-cta__arrow hero-cta__arrow--in">
            <ArrowRightIcon size={isPrimary ? 15 : 14} />
          </span>
        </span>
      </IntlLink>
    </MagneticLink>
  );
}
