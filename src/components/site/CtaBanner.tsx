"use client";

import Image from "next/image";
import { useId, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/components/ui/cn";
import { VolcanicPillCta, VolcanicSwoosh } from "@/components/sections/home/HomePrimitives";
import { volcanoImage } from "./VolcanoImage";
import "@/components/sections/home/home-sections.css";

export interface CtaBannerLink {
  href: string;
  label: string;
}

export interface CtaBannerProps {
  eyebrow?: string;
  /** Headline override. Defaults to `footer.ctaTitle` (rich: wrap the hot word in <hl>…</hl>). */
  title?: ReactNode;
  /** Supporting line override. Defaults to `footer.ctaLead`. */
  lead?: ReactNode;
  /** Primary action. Defaults to /quote · `footer.ctaPrimary`. */
  primary?: CtaBannerLink;
  /** Secondary action. Defaults to /contact · `footer.ctaSecondary`. Pass `null` to hide. */
  secondary?: CtaBannerLink | null;
  /** Background art. Defaults to the volcano photograph. Pass `null` for the pure CSS lava light. */
  imageSrc?: string | null;
  headingLevel?: "h2" | "h3";
  className?: string;
}

/**
 * Dramatic dark volcanic CTA monolith (radius 28px) with molten top rim,
 * glowing volcano photography blended into obsidian, italic orange highlight + brush swoosh,
 * fiery lava primary pill CTA with circular arrow disc, and frosted dark-glass secondary pill.
 */
export function CtaBanner({
  eyebrow,
  title,
  lead,
  primary,
  secondary,
  imageSrc = volcanoImage,
  headingLevel = "h2",
  className,
}: CtaBannerProps) {
  const t = useTranslations("footer");
  const Heading = headingLevel;
  const headingId = useId();

  const titleNode =
    title ??
    t.rich("ctaTitle", {
      hl: (chunks) => <span className="hs-cta-title__hl">{chunks}</span>,
    });
  const primaryLink = primary ?? { href: "/quote", label: t("ctaPrimary") };
  const secondaryLink =
    secondary === null ? null : (secondary ?? { href: "/contact", label: t("ctaSecondary") });

  const eyebrowLabel = eyebrow ?? t("closingEyebrow");

  return (
    <section
      aria-labelledby={headingId}
      className={cn("surface-dark hs-cta-banner group/cta", className)}
    >
      {/* Top molten filament rim */}
      <div
        aria-hidden="true"
        className="lava-seam-hairline pointer-events-none absolute inset-x-10 top-0 z-10 h-[2px] opacity-90"
      />

      {/* Subtle </> decorative watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 end-8 z-0 select-none font-mono text-[6.5rem] font-bold leading-none text-white/[0.04] sm:text-[9.5rem]"
      >
        &lt;/&gt;
      </span>

      {/* Volcano art — anchored to the end side, mirrored in RTL */}
      {imageSrc ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 md:start-auto md:w-[80%] md:ltr:[mask-image:linear-gradient(to_left,black_62%,transparent)] md:rtl:[mask-image:linear-gradient(to_right,black_62%,transparent)]"
        >
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="(min-width: 1536px) 1200px, (min-width: 768px) 80vw, 100vw"
            className="object-cover object-[50%_40%] opacity-90 transition-transform duration-1000 ease-[var(--ease-out-expo)] group-hover/cta:scale-[1.03] motion-reduce:group-hover/cta:scale-100 rtl:-scale-x-100 max-md:object-[50%_50%]"
          />
        </div>
      ) : null}

      {/* CSS lava light (also the fallback when no image) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-700 group-hover/cta:opacity-100"
        style={{
          background:
            "radial-gradient(64% 96% at 62% 112%, rgba(255, 112, 20, 0.44) 0%, rgba(226, 68, 4, 0.22) 42%, transparent 72%)",
        }}
      />

      {/* Obsidian veil for crisp typography contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden md:block ltr:bg-[linear-gradient(90deg,#120c10_0%,rgba(18,12,16,0.92)_34%,rgba(18,12,16,0.2)_60%,rgba(18,12,16,0.62)_84%,rgba(18,12,16,0.86)_100%)] rtl:bg-[linear-gradient(270deg,#120c10_0%,rgba(18,12,16,0.92)_34%,rgba(18,12,16,0.2)_60%,rgba(18,12,16,0.62)_84%,rgba(18,12,16,0.86)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,#120c10_0%,rgba(18,12,16,0.9)_56%,rgba(18,12,16,0.34)_100%)] md:hidden"
      />

      <div className="relative z-10 flex flex-col gap-8 px-6 pt-10 pb-28 sm:px-10 sm:pb-32 md:flex-row md:items-center md:justify-between md:gap-12 md:py-16 lg:px-16 lg:py-[4.5rem]">
        <div className="max-w-xl">
          {eyebrowLabel ? (
            <p className="hs-eyebrow mb-4">
              <span aria-hidden="true" className="hs-eyebrow__rule" />
              <span className="hs-eyebrow__text !text-white/85">{eyebrowLabel}</span>
            </p>
          ) : null}

          <Heading id={headingId} className="hs-cta-title">
            {titleNode}
          </Heading>
          <VolcanicSwoosh className="!mt-2 !ms-0 !w-[min(65%,14rem)]" />

          <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-[#e2d7cf]/85 sm:text-base">
            {lead ?? t("ctaLead")}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-4">
          <VolcanicPillCta href={primaryLink.href} label={primaryLink.label} variant="lava" rings />
          {secondaryLink ? (
            <VolcanicPillCta href={secondaryLink.href} label={secondaryLink.label} variant="dark-glass" />
          ) : null}
        </div>
      </div>
    </section>
  );
}
