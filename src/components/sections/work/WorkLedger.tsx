"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import {
  CodeEmblemTag,
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
} from "../home/HomePrimitives";
import type { WorkIndexItem } from "./types";
import { DeviceFrame } from "./DeviceFrame";
import { deviceFor, screensFor } from "./device";

export interface WorkLedgerProps {
  locale: AppLocale;
  projects: WorkIndexItem[];
  sectionIndex?: string;
  headingKicker?: string;
  headingTitle?: string;
  openLabel: string;
  featuredBadgeLabel?: string;
  startIndex?: number;
}

/**
 * Editorial asymmetric 12-column span assignment with zero orphan gaps for any count N:
 * - N = 1: [12]
 * - N = 3: [4, 4, 4]
 * - Even N: alternating [7, 5] and [5, 7] pairs
 * - Odd N >= 5: [7, 5], then [4, 4, 4], then alternating [5, 7] / [7, 5] pairs
 */
function getEditorialSlot(index: number, total: number): {
  colClass: string;
  isWide: boolean;
  isDarkAccent: boolean;
} {
  if (total === 1) {
    return { colClass: "md:col-span-2 lg:col-span-12", isWide: true, isDarkAccent: true };
  }
  if (total === 3) {
    return { colClass: "lg:col-span-4", isWide: false, isDarkAccent: index === 0 };
  }

  let span = 6;
  if (total % 2 === 0) {
    const pairIndex = Math.floor(index / 2);
    const posInPair = index % 2;
    span = pairIndex % 2 === 0 ? (posInPair === 0 ? 7 : 5) : posInPair === 0 ? 5 : 7;
  } else {
    // Odd total >= 5: first 2 are [7, 5], next 3 are [4, 4, 4], rest alternate [5, 7] / [7, 5]
    if (index < 2) {
      span = index === 0 ? 7 : 5;
    } else if (index < 5) {
      span = 4;
    } else {
      const rem = index - 5;
      const pairIndex = Math.floor(rem / 2);
      const posInPair = rem % 2;
      span = pairIndex % 2 === 0 ? (posInPair === 0 ? 5 : 7) : posInPair === 0 ? 7 : 5;
    }
  }

  const colClass =
    span === 7 ? "lg:col-span-7" : span === 5 ? "lg:col-span-5" : "lg:col-span-4";
  const isWide = span >= 7;
  const isDarkAccent = isWide && (index === 0 || index % 5 === 1 || index % 6 === 0);

  return { colClass, isWide, isDarkAccent };
}

export function WorkLedger({
  locale,
  projects,
  headingKicker,
  headingTitle,
  openLabel,
  featuredBadgeLabel,
  startIndex = 1,
}: WorkLedgerProps) {
  const isRtl = locale === "ar";
  const rootRef = useRef<HTMLElement | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [allowHoverVideo, setAllowHoverVideo] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqFine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => setAllowHoverVideo(mqFine.matches && !mqReduced.matches);
    sync();

    mqFine.addEventListener("change", sync);
    mqReduced.addEventListener("change", sync);
    return () => {
      mqFine.removeEventListener("change", sync);
      mqReduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-portfolio-card]", root);
      for (const [i, card] of cards.entries()) {
        gsap.fromTo(
          card,
          { y: 20, opacity: 0.01 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            delay: (i % 3) * 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              once: true,
            },
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [projects]);

  if (projects.length === 0) return null;

  return (
    <section
      id="portfolio-grid"
      ref={rootRef}
      aria-labelledby={headingTitle ? "work-archive-title" : undefined}
      className="hs-band hs-band--pearl hs-band--seam-top scroll-mt-[calc(var(--header-h)+1rem)]"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        {headingTitle ? (
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={headingKicker}
              title={headingTitle}
              titleId="work-archive-title"
            />
          </div>
        ) : null}

        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-7">
          {projects.map((project, idx) => {
            const { colClass, isWide, isDarkAccent } = getEditorialSlot(idx, projects.length);
            const isDark = isDarkAccent || (project.featured && isWide);
            const cardNo = formatNumber(startIndex + idx, locale, {
              minimumIntegerDigits: 2,
              useGrouping: false,
            });
            const yearText = project.year
              ? formatNumber(project.year, locale, { useGrouping: false })
              : null;
            const topMetric = project.metrics?.[0] ?? project.highlightMetric;
            const isHovered = hoveredSlug === project.slug;
            const metaLine = [project.clientName, project.industry, yearText].filter(Boolean);

            return (
              <li
                key={project.id}
                data-portfolio-card
                className={cn("min-w-0", colClass)}
              >
                <article className="h-full">
                  <Link
                    href={`/work/${project.slug}`}
                    data-cursor="view"
                    data-project-slug={project.slug}
                    onPointerEnter={() => setHoveredSlug(project.slug)}
                    onPointerLeave={() =>
                      setHoveredSlug((curr) => (curr === project.slug ? null : curr))
                    }
                    className={cn(
                      "wk-card group p-3.5 sm:p-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
                      isDark && "wk-card--dark",
                    )}
                  >
                    {isDark ? (
                      <VolcanicFissureArt className="opacity-75" />
                    ) : (
                      <SilkContourArt className="opacity-90" />
                    )}

                    {/* Framed Cover Media — uniform row horizon across asymmetric 7/5 pairs */}
                    <div
                      className={cn(
                        "wk-card__media project-media-stage relative z-10 w-full",
                        colClass === "lg:col-span-4"
                          ? "aspect-[16/10]"
                          : "aspect-[16/10] lg:aspect-auto lg:h-[310px]",
                      )}
                    >
                      {deviceFor(project) === "phone" && (project.screens?.length || project.cover) ? (
                        (() => {
                          const shots = screensFor(project.screens?.length ? project.screens : [project.cover!], "phone").slice(0, 3);
                          const order = shots.length === 3 ? [shots[1], shots[0], shots[2]] : shots;
                          return (
                            <div className="wk-phone-stage">
                              {order.map((shot, sIdx) => {
                                const main = shots.length === 3 ? sIdx === 1 : sIdx === 0;
                                return (
                                  <DeviceFrame key={shot.id} kind="phone" className={main ? "dv-phone--main" : "dv-phone--back"}>
                                    <Image src={shot.url} alt={main ? shot.alt || project.title : ""} fill sizes="180px" className="object-cover object-top" />
                                  </DeviceFrame>
                                );
                              })}
                            </div>
                          );
                        })()
                      ) : project.cover ? (
                        <Image
                          src={project.cover.url}
                          alt={project.cover.alt || project.title}
                          fill
                          sizes={
                            isWide
                              ? "(max-width: 1023px) 92vw, 56vw"
                              : "(max-width: 1023px) 92vw, 38vw"
                          }
                          placeholder={project.cover.blurDataUrl ? "blur" : "empty"}
                          blurDataURL={project.cover.blurDataUrl ?? undefined}
                          className="project-media-image"
                        />
                      ) : (
                        <div className="grid size-full place-items-center bg-[#181218]">
                          <span dir="ltr" className="font-mono text-xs text-white/45">
                            {project.slug}
                          </span>
                        </div>
                      )}

                      {/* Subtle muted preview video on desktop fine-pointer hover */}
                      {allowHoverVideo && isHovered && project.video ? (
                        <video
                          src={project.video.url}
                          poster={project.cover?.url}
                          autoPlay
                          muted
                          loop
                          playsInline
                          aria-hidden="true"
                          className="absolute inset-0 size-full project-media-image"
                        />
                      ) : null}

                    </div>

                    {/* Top pills: Category + optional Featured badge */}
                    <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2 px-2 sm:px-3">
                      {project.category ? (
                        <CodeEmblemTag label={project.category.name} />
                      ) : (
                        <span />
                      )}
                      {project.featured ? (
                        <span className="ms-auto inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/50 bg-[#170e0c]/84 px-2.5 py-0.5 text-[0.7rem] font-semibold text-[#ffe6d2] backdrop-blur-md">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]"
                          />
                          <span>{featuredBadgeLabel || (isRtl ? "مميز" : "Featured")}</span>
                        </span>
                      ) : null}
                    </div>

                    {/* Project metric when available */}
                    {topMetric ? (
                      <div className="relative z-10 mx-2 mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/14 bg-[#120c10]/82 px-3 py-2 backdrop-blur-md">
                        <span
                          dir="ltr"
                          className="shrink-0 font-mono text-xs font-bold text-[#ff9b3d] tabular-nums sm:text-sm"
                        >
                          {topMetric.value}
                        </span>
                        <span className="truncate text-[0.72rem] font-medium text-white/82">
                          {topMetric.label}
                        </span>
                      </div>
                    ) : null}

                    {/* Card Body */}
                    <div className="relative z-10 flex flex-1 flex-col gap-3.5 px-2 pt-4 pb-1.5 sm:px-3">
                      {metaLine.length > 0 ? (
                        <p
                          className={cn(
                            "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium",
                            isDark ? "text-[#d9cbc2]/78" : "text-[#6b7080]",
                          )}
                        >
                          {metaLine.map((part, pIdx) => (
                            <span key={`${part}-${pIdx}`} className="inline-flex items-center gap-2">
                              {pIdx > 0 ? (
                                <span
                                  aria-hidden="true"
                                  className={isDark ? "text-white/25" : "text-[#c7c0ba]"}
                                >
                                  ·
                                </span>
                              ) : null}
                              <span
                                className={cn(
                                  pIdx === 0 && (isDark ? "font-semibold text-[#ff9b3d]" : "font-semibold text-[#151c2c]"),
                                )}
                              >
                                {part}
                              </span>
                            </span>
                          ))}
                        </p>
                      ) : null}

                      <h3
                        className={cn(
                          "font-display text-2xl font-bold leading-snug tracking-tight transition-colors duration-250 rtl:tracking-normal sm:text-[1.6rem]",
                          isDark
                            ? "text-white group-hover:text-[#ff9b3d]"
                            : "text-[#151c2c] group-hover:text-[#e45500]",
                        )}
                      >
                        {project.title}
                      </h3>

                      {project.summary ? (
                        <p
                          className={cn(
                            "line-clamp-2 text-sm leading-relaxed",
                            isDark ? "text-[#dfd5ce]/82" : "text-[#4e5568]",
                          )}
                        >
                          {project.summary}
                        </p>
                      ) : null}

                      {project.technologies && project.technologies.length > 0 ? (
                        <ul className="flex flex-wrap gap-1.5 pt-0.5">
                          {project.technologies.slice(0, isWide ? 4 : 3).map((tech) => (
                            <li key={tech.slug}>
                              <span
                                dir="auto"
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium",
                                  isDark
                                    ? "border-white/12 bg-white/[0.06] text-[#efe5de]"
                                    : "border-[rgba(21,28,44,0.09)] bg-[#f7f2ee] text-[#3d4456]",
                                )}
                              >
                                {tech.name}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {/* Signature Numbered + Circular Arrow Footer */}
                      <div
                        className={cn(
                          "mt-auto flex items-center justify-between gap-3 border-t pt-4",
                          isDark ? "border-white/10" : "border-[rgba(21,28,44,0.08)]",
                        )}
                      >
                        <span aria-hidden="true" className="hs-card-index-wrap shrink-0">
                          <span dir="ltr" className="hs-card-index">
                            {cardNo}
                          </span>
                          <span
                            className={cn(
                              "hs-card-rule",
                              colClass === "lg:col-span-4" && "lg:hidden xl:block",
                            )}
                          />
                        </span>

                        <div className="inline-flex shrink-0 items-center gap-2.5">
                          <span
                            className={cn(
                              "whitespace-nowrap text-xs font-semibold transition-colors",
                              isDark
                                ? "text-[#ff9b3d] group-hover:text-white"
                                : "text-[#444b5d] group-hover:text-[#e45500]",
                            )}
                          >
                            {openLabel}
                          </span>
                          <span aria-hidden="true" className="hs-round-arrow">
                            <ArrowRightIcon
                              size={15}
                              strokeWidth={2}
                              className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                            />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
