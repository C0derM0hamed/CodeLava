import { VolcanoImage } from "@/components/site/VolcanoImage";
import {
  BookOpen,
  Briefcase,
  Compass,
  HelpCircle,
  Layers,
  Sparkles,
} from "lucide-react";
import { LogoMark } from "@/components/brand/LogoMark";
import {
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
  VolcanicSwoosh,
} from "@/components/sections/home/HomePrimitives";
import { ServiceWaveEdge, splitServiceHeadline } from "@/components/sections/services/ServicesPrimitives";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Link } from "@/i18n/navigation";

export type NotFoundDestinationKey =
  | "services"
  | "work"
  | "process"
  | "blog"
  | "faq"
  | "quote";

export interface NotFoundDestination {
  key: NotFoundDestinationKey;
  number: string;
  href: string;
  label: string;
  description: string;
  featured?: boolean;
}

export interface NotFoundViewProps {
  statusBadge: string;
  eyebrow: string;
  heroTitle: string;
  description: string;
  homeCtaLabel: string;
  contactCtaLabel: string;
  destinationsEyebrow: string;
  destinationsTitle: string;
  destinationsLead: string;
  navAriaLabel: string;
  destinations: NotFoundDestination[];
}

const DESTINATION_ICONS: Record<NotFoundDestinationKey, typeof Layers> = {
  services: Layers,
  work: Briefcase,
  process: Compass,
  blog: BookOpen,
  faq: HelpCircle,
  quote: Sparkles,
};

/**
 * Dramatic Volcanic 404 Experience:
 * 1. Dark volcanic obsidian hero with oversized glowing < 404 /> monument, heavy two-tone
 *    headline with italic orange second line + swoosh, and prominent Home CTA.
 * 2. Luminous </> wave transition into a warm pearl band with 6 helpful destination cards.
 */
export function NotFoundView({
  statusBadge,
  eyebrow,
  heroTitle,
  description,
  homeCtaLabel,
  contactCtaLabel,
  destinationsEyebrow,
  destinationsTitle,
  destinationsLead,
  navAriaLabel,
  destinations,
}: NotFoundViewProps) {
  const [line1, line2] = splitServiceHeadline(heroTitle);

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#f7f3f1] text-[#151c2c]">
      {/* 1. DRAMATIC DARK VOLCANIC 404 HERO */}
      <section data-hero-dark="true" aria-labelledby="not-found-title" className="nf-hero">
        <VolcanoImage className="nf-hero__volcano" />
        <div aria-hidden="true" className="nf-hero__grid" />

        <div className="container-lava relative z-10 flex flex-col items-center text-center">
          {/* Brand Status Badge */}
          <div className="nf-status-pill mb-6 sm:mb-8">
            <LogoMark size={18} detail="simple" aria-hidden />
            <span aria-hidden="true" className="nf-status-pill__dot" />
            <span>{statusBadge}</span>
          </div>

          {/* Monumental Glowing < 404 /> Display */}
          <div dir="ltr" aria-hidden="true" className="nf-monument mb-7 sm:mb-9">
            <span className="nf-monument__bracket">&lt;</span>
            <span className="nf-monument__digits">404</span>
            <span className="nf-monument__bracket">/&gt;</span>
          </div>

          {/* Heavy Two-Tone Volcanic H1 */}
          <div className="hs-heading hs-heading--dark hs-heading--center max-w-3xl">
            <p className="hs-eyebrow">
              <span aria-hidden="true" className="hs-eyebrow__rule" />
              <span className="hs-eyebrow__text">{eyebrow}</span>
              <span aria-hidden="true" className="hs-eyebrow__rule" />
            </p>

            <h1 id="not-found-title" className="hs-title hs-title--lg">
              {line1 ? <span className="hs-title__line1">{line1}</span> : null}
              {line2 ? (
                <span className="hs-title__accent-wrap">
                  <span className="hs-title__line2">{line2}</span>
                  <VolcanicSwoosh />
                </span>
              ) : null}
            </h1>

            <p className="hs-lead">{description}</p>
          </div>

          {/* Primary Home CTA + Secondary Contact CTA */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <VolcanicPillCta href="/" label={homeCtaLabel} variant="lava" rings />
            <VolcanicPillCta href="/contact" label={contactCtaLabel} variant="dark-glass" />
          </div>
        </div>
      </section>

      {/* Luminous Wave Transition with </> Emblem: Dark 404 Hero -> Warm Pearl Destinations */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#f7f3f1" innerBg="#0c080d" />

      {/* 2. WARM PEARL HELPFUL DESTINATIONS BAND (FOOTER-BLENDED) */}
      <section aria-labelledby="not-found-links-title" className="hs-band nf-links-band">
        <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
          <VolcanicHeading
            eyebrow={destinationsEyebrow}
            title={destinationsTitle}
            description={destinationsLead}
            titleId="not-found-links-title"
            align="center"
          />

          <nav aria-label={navAriaLabel}>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((item) => {
                const Icon = DESTINATION_ICONS[item.key];
                const isFeatured = Boolean(item.featured);

                return (
                  <li key={item.key} className="min-w-0">
                    <Link
                      href={item.href}
                      data-cursor="pointer"
                      className={cn("nf-link-card group", isFeatured && "nf-link-card--featured")}
                    >
                      {isFeatured ? (
                        <VolcanicFissureArt className="opacity-70" />
                      ) : (
                        <SilkContourArt />
                      )}

                      <div className="relative z-10 space-y-4">
                        <span aria-hidden="true" className="nf-link-card__icon">
                          <Icon size={21} strokeWidth={1.9} />
                        </span>

                        <div className="space-y-1.5">
                          <h3
                            className={cn(
                              "font-display text-lg font-extrabold leading-snug sm:text-xl",
                              isFeatured ? "text-[#241b18]" : "text-[#151c2c]",
                            )}
                          >
                            {item.label}
                          </h3>
                          <p
                            className={cn(
                              "text-sm leading-relaxed rtl:leading-[1.85]",
                              isFeatured ? "text-[#6b5a52]" : "text-[#4f5669]",
                            )}
                          >
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="relative z-10 flex items-center justify-between gap-3 pt-2">
                        <span className="hs-card-index-wrap">
                          <span dir="ltr" className="hs-card-index">
                            {item.number}
                          </span>
                          <span aria-hidden="true" className="hs-card-rule" />
                        </span>

                        <span aria-hidden="true" className="hs-round-arrow">
                          <ArrowRightIcon
                            size={16}
                            strokeWidth={2}
                            className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                          />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </section>
    </main>
  );
}
