"use client";

import { useState } from "react";
import { Check, Layers } from "lucide-react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Link } from "@/i18n/navigation";
import {
  ServiceDisciplineGlyph,
  ServiceLavaFissure,
  ServiceSilkContour,
} from "./ServicesPrimitives";

export interface ServiceShowcaseTech {
  slug: string;
  name: string;
  brandColor: string;
}

export interface ServiceShowcaseItem {
  id: string;
  slug: string;
  ordinal: string;
  title: string;
  tagline: string;
  summary: string;
  icon: string | null;
  projectCount: number;
  projectBadge: string | null;
  deliverables: string[];
  featureTitles: string[];
  technologies: ServiceShowcaseTech[];
}

export interface ServiceShowcaseLabels {
  allDisciplines: string;
  allCountFormatted: string;
  keyDeliverables: string;
  coreStack: string;
  exploreAction: string;
  scopeAction: string;
  filterAriaLabel: string;
}

/**
 * Interactive Services Showcase:
 * Displays all disciplines in a balanced 2-column architectural dossier grid
 * (Card 01 featured in deep obsidian volcanic lava; Cards 02–06 in warm porcelain glass),
 * with a swipeable/wrappable discipline filter rail to spotlight any single capability.
 */
export function ServiceShowcase({
  items,
  labels,
}: {
  items: ServiceShowcaseItem[];
  labels: ServiceShowcaseLabels;
}) {
  const [activeSlug, setActiveSlug] = useState<string>("all");

  const visibleItems =
    activeSlug === "all" ? items : items.filter((item) => item.slug === activeSlug);
  const isSingleFocus = activeSlug !== "all" && visibleItems.length === 1;

  return (
    <div className="space-y-7">
      {/* Interactive Discipline Filter Rail (horizontal scroll on narrow mobile, wraps cleanly on sm+) */}
      {items.length > 1 ? (
        <div
          role="tablist"
          aria-label={labels.filterAriaLabel}
          className="svc-filter-bar scrollbar-none"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSlug === "all"}
            data-cursor="pointer"
            onClick={() => setActiveSlug("all")}
            className={cn(
              "svc-filter-pill",
              activeSlug === "all" && "svc-filter-pill--active",
            )}
          >
            <span>{labels.allDisciplines}</span>
            <span dir="ltr" className="svc-filter-pill__num tabular-nums">
              {labels.allCountFormatted}
            </span>
          </button>

          {items.map((item) => {
            const active = activeSlug === item.slug;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-cursor="pointer"
                onClick={() => setActiveSlug(item.slug)}
                className={cn("svc-filter-pill", active && "svc-filter-pill--active")}
              >
                <span dir="ltr" className="svc-filter-pill__num tabular-nums">
                  {item.ordinal}
                </span>
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Architectural Dossier Grid */}
      <div className={cn("svc-dossier-grid", isSingleFocus && "svc-dossier-grid--single")}>
        {visibleItems.map((service) => {
          const isFeatured =
            isSingleFocus || (activeSlug === "all" && service.id === items[0]?.id);
          const shownDeliverables = isSingleFocus
            ? service.deliverables
            : service.deliverables.slice(0, 3);
          const shownTech = isSingleFocus
            ? service.technologies.slice(0, 8)
            : service.technologies.slice(0, 4);
          // When a discipline has fewer than 3 mapped technologies (e.g., Design or AI),
          // pair with top DB capability tags so every card row has balanced visual density.
          const bonusCapabilities = isSingleFocus
            ? service.featureTitles
            : shownTech.length < 3
              ? service.featureTitles.slice(0, Math.max(0, 3 - shownTech.length))
              : [];

          return (
            <article
              key={service.id}
              id={`discipline-${service.slug}`}
              className={cn(
                "svc-dossier group scroll-mt-[calc(var(--header-h)+2rem)]",
                isFeatured && "svc-dossier--featured",
              )}
            >
              {/* Atmospheric card artwork */}
              {isFeatured ? <ServiceLavaFissure photo /> : <ServiceSilkContour />}

              {/* Top Row: Clean single-line icon tile + project count badge (mirrors HomeServices) */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span aria-hidden="true" className="svc-dossier__icon">
                  <ServiceDisciplineGlyph
                    slug={service.slug}
                    iconName={service.icon}
                    size={27}
                  />
                </span>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span
                    dir="ltr"
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[0.72rem] font-semibold tabular-nums",
                      isFeatured
                        ? "border-[#ad7254]/14 bg-white/[0.06] text-[#ac4715]"
                        : "border-[#151c2c]/10 bg-[#f7f3f1] text-[#636a7c]",
                    )}
                  >
                    <span aria-hidden="true">&lt;/&gt;</span>
                    <span>{service.ordinal}</span>
                  </span>

                  {service.projectBadge ? (
                    <span className="svc-dossier__badge">
                      <Layers
                        size={13}
                        strokeWidth={2}
                        aria-hidden="true"
                        className={isFeatured ? "text-[#ac4715]" : "text-[#e45500]"}
                      />
                      <span>{service.projectBadge}</span>
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Title + Tagline + Summary */}
              <div className="relative z-10 space-y-2">
                <h3 className="svc-dossier__title">
                  <Link
                    href={`/services/${service.slug}`}
                    data-cursor="pointer"
                    className="svc-dossier__title-link"
                  >
                    {service.title}
                  </Link>
                </h3>
                {service.tagline ? (
                  <p
                    className={cn(
                      "text-[0.94rem] font-medium leading-snug",
                      isFeatured ? "text-[#ac4715]" : "text-[#2c3345]",
                    )}
                  >
                    {service.tagline}
                  </p>
                ) : null}
                {service.summary && service.summary !== service.tagline ? (
                  <p
                    className={cn(
                      "text-[0.9rem] leading-relaxed",
                      isSingleFocus ? "max-w-[68ch]" : "line-clamp-2",
                      isFeatured ? "text-[#6b5a52]" : "text-[#52596a]",
                    )}
                  >
                    {service.summary}
                  </p>
                ) : null}
              </div>

              {/* Deliverables & Stack Highlight Box */}
              <div
                className={cn(
                  "relative z-10 grid gap-5",
                  isSingleFocus && "lg:grid-cols-12 lg:items-start",
                )}
              >
                {shownDeliverables.length > 0 ? (
                  <div
                    className={cn(
                      "svc-dossier__deliverables",
                      isSingleFocus && "lg:col-span-7",
                    )}
                  >
                    <p
                      className={cn(
                        "mb-2.5 text-[0.72rem] font-bold tracking-[0.14em] uppercase rtl:tracking-normal rtl:normal-case",
                        isFeatured ? "text-[#ac4715]" : "text-[#b83d00]",
                      )}
                    >
                      {labels.keyDeliverables}
                    </p>
                    <ul className="space-y-2">
                      {shownDeliverables.map((item, idx) => (
                        <li
                          key={idx}
                          className={cn(
                            "flex items-start gap-2.5 text-[0.875rem] leading-snug",
                            isFeatured ? "text-[#6b5a52]" : "text-[#2c3345]",
                          )}
                        >
                          <span aria-hidden="true" className="svc-dossier__check">
                            <Check size={12} strokeWidth={2.75} />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Core Stack & Capabilities */}
                {shownTech.length > 0 || bonusCapabilities.length > 0 ? (
                  <div
                    className={cn(
                      "flex flex-col gap-2.5",
                      isSingleFocus && "lg:col-span-5",
                    )}
                  >
                    <p
                      className={cn(
                        "text-[0.72rem] font-bold tracking-[0.14em] uppercase rtl:tracking-normal rtl:normal-case",
                        isFeatured ? "text-[#6b5a52]" : "text-[#636a7c]",
                      )}
                    >
                      {labels.coreStack}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {shownTech.map((tech) => (
                        <li key={tech.slug} className="svc-tech-chip">
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: tech.brandColor }}
                          />
                          <span dir="auto">{tech.name}</span>
                        </li>
                      ))}
                      {bonusCapabilities.map((feat, idx) => (
                        <li
                          key={`cap-${idx}`}
                          className={cn(
                            "svc-tech-chip",
                            isFeatured
                              ? "!border-[#ff8a1f]/35 !bg-[#ff7a14]/15 !text-[#ac4715]"
                              : "!border-[#f26c16]/22 !bg-[#fff6ef] !text-[#b83d00]",
                          )}
                        >
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              {/* Footer Action Row (sibling links — never nested) */}
              <div
                className={cn(
                  "relative z-10 mt-auto flex items-center justify-between gap-3 border-t pt-4",
                  isFeatured ? "border-[#ad7254]/12" : "border-[#151c2c]/10",
                )}
              >
                <span aria-hidden="true" className="svc-card-index-wrap svc-dossier__index-wrap">
                  <span dir="ltr" className="svc-card-index">
                    {service.ordinal}
                  </span>
                  <span className="svc-card-rule" />
                </span>

                <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 sm:flex-none sm:justify-end sm:gap-3.5">
                  <Link
                    href={`/quote?service=${encodeURIComponent(service.slug)}`}
                    data-cursor="pointer"
                    className={cn(
                      "inline-flex min-h-9 items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[border-color,background-color,color] duration-200",
                      isFeatured
                        ? "border-daylight-line bg-white text-daylight-body hover:border-[#ff9c3c]/70 hover:bg-[#ff7a14]/20 hover:text-[#241b18]"
                        : "border-[#151c2c]/14 bg-white/80 text-[#343b4e] hover:border-[#ff8a1f]/55 hover:bg-[#fff6ef] hover:text-[#b83d00]",
                    )}
                  >
                    {labels.scopeAction}
                  </Link>

                  <Link
                    href={`/services/${service.slug}`}
                    data-cursor="pointer"
                    className={cn(
                      "group/explore inline-flex items-center gap-2.5 text-sm font-semibold transition-colors",
                      isFeatured
                        ? "rounded-full bg-[#fff8f2] py-1 ps-3 text-daylight-accent-strong hover:text-daylight-heading"
                        : "text-[#151c2c] hover:text-[#c2470a]",
                    )}
                  >
                    <span>{labels.exploreAction}</span>
                    <span aria-hidden="true" className="svc-round-arrow">
                      <ArrowRightIcon
                        size={16}
                        strokeWidth={1.9}
                        className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover/explore:translate-x-0.5 rtl:group-hover/explore:-translate-x-0.5"
                      />
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
