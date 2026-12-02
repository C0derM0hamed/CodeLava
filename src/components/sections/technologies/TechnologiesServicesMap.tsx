import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { VolcanicHeading, VolcanicPillCta } from "@/components/sections/home/HomePrimitives";
import {
  ServiceDisciplineGlyph,
  ServiceLavaFissure,
  ServiceSilkContour,
} from "@/components/sections/services/ServicesPrimitives";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";

export interface ServiceStackMappingItem {
  id: string;
  slug: string;
  ordinal: string;
  title: string;
  tagline: string;
  icon: string | null;
  categories: string[];
  technologies: Array<{
    id: string;
    name: string;
    brandColor: string;
  }>;
  techCountLabel: string;
}

export interface TechnologiesServicesMapProps {
  eyebrow: string;
  title: string;
  description?: string;
  ctaLabel: string;
  stackLabel: string;
  exploreLabel: string;
  items: ServiceStackMappingItem[];
}

/**
 * Warm Ivory Tech-to-Services Mapping Band (blends seamlessly into SiteFooter's shared CtaBanner):
 * Connects each CodeLava service line to the architectural layers and concrete technologies
 * that power it. Card 01 uses the signature molten volcanic obsidian card; cards 02–06 use
 * luminous warm porcelain with silk contour art.
 */
export function TechnologiesServicesMap({
  eyebrow,
  title,
  description,
  ctaLabel,
  stackLabel,
  exploreLabel,
  items,
}: TechnologiesServicesMapProps) {
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="tech-services-map-title"
      className="hs-band hs-band--ivory svc-band--footer-blend"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="tech-services-map-title"
            size="lg"
            className="max-w-2xl"
          />
          <VolcanicPillCta href="/services" label={ctaLabel} variant="glass" rings />
        </div>

        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => {
            const featured = idx === 0;
            return (
              <Reveal
                as="li"
                mode="block"
                delay={(idx % 3) * 70}
                key={item.id}
                className="flex min-w-0"
              >
                <Link
                  href={`/services/${item.slug}`}
                  data-cursor="pointer"
                  className={cn(
                    "tech-map-card group w-full",
                    featured && "tech-map-card--featured",
                  )}
                >
                  {featured ? <ServiceLavaFissure photo /> : <ServiceSilkContour />}

                  {/* Top Row: Discipline Icon + Stack Layer Pills */}
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-grid size-12 shrink-0 place-items-center rounded-[15px] border transition-transform duration-300 group-hover:scale-105",
                        featured
                          ? "border-[#ff8a1f]/45 bg-[#ff7a14]/20 text-daylight-accent-strong shadow-[0_0_18px_rgba(255,118,22,0.34)]"
                          : "border-[#ff8a1f]/22 bg-[#fff3ea] text-[#e45500]",
                      )}
                    >
                      <ServiceDisciplineGlyph slug={item.slug} iconName={item.icon} size={23} />
                    </span>

                    <div className="flex flex-wrap justify-end gap-1.5">
                      {item.categories.map((cat) => (
                        <span
                          key={cat}
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold",
                            featured
                              ? "border-[#ff8a1f]/38 bg-[#fff1e6] text-daylight-accent-strong"
                              : "border-[#f26c16]/22 bg-[#fff6ef] text-[#b83d00]",
                          )}
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Service Title & Summary */}
                  <div className="relative z-10 space-y-2">
                    <h3
                      className={cn(
                        "font-display text-xl font-extrabold leading-snug tracking-[-0.015em] rtl:tracking-normal",
                        featured ? "text-[#241b18]" : "text-[#131826]",
                      )}
                    >
                      {item.title}
                    </h3>
                    {item.tagline ? (
                      <p
                        className={cn(
                          "text-sm leading-relaxed",
                          featured ? "text-[#6b5a52]" : "text-[#4e5567]",
                        )}
                      >
                        {item.tagline}
                      </p>
                    ) : null}
                  </div>

                  {/* Matched Stack Technologies */}
                  {item.technologies.length > 0 ? (
                    <div
                      className={cn(
                        "relative z-10 space-y-2.5 border-t pt-4",
                        featured ? "border-[#ad7254]/12" : "border-[#151c2c]/10",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "text-[0.6875rem] font-semibold tracking-[0.12em] uppercase rtl:tracking-normal rtl:normal-case",
                            featured ? "text-daylight-accent-strong" : "text-daylight-muted",
                          )}
                        >
                          {stackLabel}
                        </span>
                        <span
                          className={cn(
                            "font-mono text-[0.7rem] font-semibold tabular-nums",
                            featured ? "text-daylight-accent-strong" : "text-daylight-muted",
                          )}
                        >
                          {item.techCountLabel}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {item.technologies.map((tech) => (
                          <span
                            key={tech.id}
                            dir="ltr"
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                              featured
                                ? "border-daylight-line bg-[#fff8f2] text-daylight-body"
                                : "border-[#151c2c]/10 bg-white/92 text-[#232a3b]",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className="size-1.5 shrink-0 rounded-full"
                              style={{
                                backgroundColor:
                                  featured && tech.brandColor.toLowerCase() === "#151a29"
                                    ? "#ffffff"
                                    : tech.brandColor,
                              }}
                            />
                            <span>{tech.name}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Footer: Index + Rule + Explore Arrow */}
                  <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-4">
                    <span aria-hidden="true" className="hs-card-index-wrap">
                      <span
                        dir="ltr"
                        className={cn("hs-card-index", featured && "!text-daylight-accent-strong")}
                      >
                        {item.ordinal}
                      </span>
                      <span
                        className={cn(
                          "hs-card-rule",
                          featured &&
                            "!bg-[linear-gradient(90deg,rgba(255,146,48,0.68),rgba(255,146,48,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,146,48,0.68),rgba(255,146,48,0.08))]",
                        )}
                      />
                    </span>

                    <span className="inline-flex items-center gap-2.5">
                      <span
                        className={cn(
                          "text-xs font-semibold transition-colors",
                          featured
                            ? "rounded-full bg-[#fff8f2] px-2.5 py-1 text-daylight-accent-strong group-hover:text-daylight-heading"
                            : "text-[#4f5668] group-hover:text-[#c2470a]",
                        )}
                      >
                        {exploreLabel}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-grid size-9 place-items-center rounded-full border transition-all duration-300 group-hover:scale-105",
                          featured
                            ? "border-[#ffce92]/45 bg-[image:var(--gradient-cta-daylight)] text-white shadow-[0_0_16px_rgba(255,114,20,0.65)]"
                            : "border-[#151c2c]/14 bg-white/90 text-[#151c2c] group-hover:border-transparent group-hover:bg-[image:var(--gradient-cta-daylight)] group-hover:text-white group-hover:shadow-[0_0_16px_rgba(255,114,20,0.45)]",
                        )}
                      >
                        <ArrowRightIcon
                          size={15}
                          className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                        />
                      </span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
