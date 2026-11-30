"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import {
  CodeEmblemTag,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "../home/HomePrimitives";
import type { WorkIndexItem } from "./types";

export interface WorkFeaturedSpotlightProps {
  locale: AppLocale;
  projects: WorkIndexItem[];
  openLabel: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  featuredBadgeLabel?: string;
  technologiesLabel?: string;
}

export function WorkFeaturedSpotlight({
  locale,
  projects,
  openLabel,
  eyebrow,
  title,
  description,
  featuredBadgeLabel,
  technologiesLabel,
}: WorkFeaturedSpotlightProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const isRtl = locale === "ar";

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const mediaFrames = gsap.utils.toArray<HTMLElement>("[data-work-parallax]", root);
      for (const frame of mediaFrames) {
        gsap.fromTo(
          frame,
          { scale: 1.06 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [projects.length]);

  if (projects.length === 0) return null;

  return (
    <section
      ref={rootRef}
      aria-labelledby="work-featured-title"
      className="hs-band hs-band--ivory !pt-10 !pb-16 sm:!pt-14 sm:!pb-20"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow || (isRtl ? "دراسة حالة مميزة" : "Featured case study")}
            title={title || (isRtl ? "عمل رائد،\nبكل تفاصيله." : "Flagship Work,\nin Depth.")}
            description={
              description ||
              (isRtl
                ? "منصات إنتاجية وأنظمة ذكاء اصطناعي ومنتجات ثنائية اللغة صُممت لتحقيق نتائج أعمال قابلة للقياس."
                : "Production platforms, applied AI systems and bilingual products engineered for measurable outcomes.")
            }
            titleId="work-featured-title"
            className="max-w-2xl"
          />
        </div>

        <ul className="space-y-10">
          {projects.map((project, idx) => {
            const href = `/work/${project.slug}`;
            const yearText = project.year
              ? formatNumber(project.year, locale, { useGrouping: false })
              : null;
            const metaParts = [project.clientName, project.industry, yearText].filter(Boolean);
            const metrics = project.metrics?.slice(0, 3) ?? [];
            const technologies = project.technologies ?? [];
            const cardIndex = formatNumber(idx + 1, locale, {
              minimumIntegerDigits: 2,
              useGrouping: false,
            });

            return (
              <li key={project.id}>
                <article className="hs-work-showcase">
                  {/* Start: Framed Obsidian Showcase Stage */}
                  <Reveal mode="block" className="hs-work-stage">
                    <Link
                      href={href}
                      data-cursor="view"
                      aria-label={`${project.title} — ${openLabel}`}
                      className="hs-work-frame group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                    >
                      <div className="hs-work-chrome">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span aria-hidden="true" className="hs-work-dots">
                            <span className="hs-work-dot hs-work-dot--hot" />
                            <span className="hs-work-dot" />
                            <span className="hs-work-dot" />
                          </span>
                          {metaParts.length > 0 ? (
                            <span className="truncate font-mono text-[0.72rem] text-white/60">
                              {metaParts.join(" · ")}
                            </span>
                          ) : null}
                        </div>

                        {project.category ? (
                          <CodeEmblemTag label={project.category.name} className="shrink-0" />
                        ) : (
                          <CodeEmblemTag className="shrink-0" />
                        )}
                      </div>

                      <div className="hs-work-media">
                        {project.cover ? (
                          <div data-work-parallax className="h-full w-full will-change-transform">
                            <Image
                              src={project.cover.url}
                              alt={project.cover.alt || project.title}
                              fill
                              priority={idx === 0}
                              sizes="(max-width: 1023px) 92vw, 860px"
                              placeholder={project.cover.blurDataUrl ? "blur" : "empty"}
                              blurDataURL={project.cover.blurDataUrl ?? undefined}
                              className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.035] motion-reduce:group-hover:scale-100"
                            />
                          </div>
                        ) : (
                          <div className="flex size-full flex-col justify-end gap-1.5 bg-[#140e14] p-8">
                            {project.clientName ? (
                              <span className="text-sm text-white/65">{project.clientName}</span>
                            ) : null}
                            <span className="font-display text-2xl font-bold text-white">
                              {project.title}
                            </span>
                          </div>
                        )}

                        {/* Top Featured Badge */}
                        <div className="pointer-events-none absolute start-3.5 top-3.5 z-10">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/45 bg-[#160e0d]/82 px-3 py-1 text-[0.72rem] font-semibold text-[#ffe8d4] backdrop-blur-md">
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]"
                            />
                            <span>{featuredBadgeLabel || (isRtl ? "مميز" : "Featured")}</span>
                          </span>
                        </div>

                        {/* Bottom Glass KPI Ribbon */}
                        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-white/14 bg-[#120c10]/84 px-4 py-2.5 backdrop-blur-md">
                          <div className="min-w-0">
                            {project.highlightMetric ? (
                              <div className="flex items-baseline gap-2 truncate">
                                <span
                                  dir="ltr"
                                  className="font-mono text-sm font-bold text-[#ff9638] tabular-nums"
                                >
                                  {project.highlightMetric.value}
                                </span>
                                <span className="truncate text-xs font-medium text-white/82">
                                  {project.highlightMetric.label}
                                </span>
                              </div>
                            ) : (
                              <span className="block truncate text-xs font-semibold text-white/90">
                                {project.title}
                              </span>
                            )}
                          </div>

                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] text-white shadow-[0_0_14px_rgba(255,114,20,0.65)] transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-108">
                            <ArrowRightIcon size={14} strokeWidth={2.2} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </Reveal>

                  {/* End: Dark Obsidian Brief Dossier */}
                  <Reveal mode="block" delay={90} className="flex">
                    <div className="hs-work-brief w-full">
                      <VolcanicFissureArt className="opacity-85" />

                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <span aria-hidden="true" className="hs-card-index-wrap">
                          <span dir="ltr" className="hs-card-index !text-[#ff922e]">
                            {cardIndex}
                          </span>
                          <span className="hs-card-rule !bg-[linear-gradient(90deg,rgba(255,138,36,0.75),rgba(255,138,36,0.1))] rtl:!bg-[linear-gradient(270deg,rgba(255,138,36,0.75),rgba(255,138,36,0.1))]" />
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {project.clientCountryName ? (
                            <span className="rounded-full border border-white/14 bg-white/[0.06] px-2.5 py-0.5 text-[0.72rem] font-medium text-[#e9ddd5]">
                              {project.clientCountryName}
                            </span>
                          ) : null}
                          {project.duration ? (
                            <span className="rounded-full border border-[#ff8a24]/35 bg-[#3a1d0f]/70 px-3 py-0.5 font-mono text-[0.72rem] font-medium text-[#ffe6d2]">
                              {project.duration}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="relative z-10 space-y-2.5">
                        {project.industry ? (
                          <p className="text-xs font-semibold tracking-[0.12em] text-[#ff9b3d] uppercase rtl:tracking-normal rtl:normal-case">
                            {project.industry}
                          </p>
                        ) : null}
                        <h3 className="font-display text-2xl font-bold leading-snug tracking-tight text-white rtl:tracking-normal sm:text-[1.7rem]">
                          <Link
                            href={href}
                            data-cursor="view"
                            className="transition-colors hover:text-[#ff9b3d]"
                          >
                            {project.title}
                          </Link>
                        </h3>
                        {project.summary ? (
                          <p className="text-sm leading-relaxed text-[#dfd5ce]/85 sm:text-[0.95rem]">
                            {project.summary}
                          </p>
                        ) : null}
                      </div>

                      {metrics.length > 0 ? (
                        <div
                          className={
                            metrics.length === 1
                              ? "relative z-10 grid grid-cols-1 gap-2.5"
                              : metrics.length === 2
                                ? "relative z-10 grid grid-cols-2 gap-2.5"
                                : "relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
                          }
                        >
                          {metrics.map((m, mIdx) => (
                            <div
                              key={`${m.value}-${m.label}`}
                              className={`hs-work-kpi ${metrics.length === 3 && mIdx === 2 ? "col-span-2 sm:col-span-1" : ""}`}
                            >
                              <span dir="ltr" className="hs-work-kpi__value tabular-nums">
                                {m.value}
                              </span>
                              <span className="text-[0.75rem] leading-snug text-[#d4c8c0]">
                                {m.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {technologies.length > 0 ? (
                        <ul
                          className="relative z-10 flex flex-wrap gap-2"
                          aria-label={technologiesLabel}
                        >
                          {technologies.slice(0, 6).map((tech) => (
                            <li key={tech.slug}>
                              <span
                                dir="ltr"
                                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-xs font-medium text-[#f5ece6] backdrop-blur-sm"
                              >
                                {tech.icon ? (
                                  <Image
                                    src={tech.icon.url}
                                    alt=""
                                    width={13}
                                    height={13}
                                    className="size-3.5 object-contain"
                                  />
                                ) : (
                                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a1f]" />
                                )}
                                <span>{tech.name}</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      <div className="relative z-10 mt-auto flex flex-wrap items-center gap-3 pt-2">
                        <VolcanicPillCta href={href} label={openLabel} variant="lava" />
                      </div>
                    </div>
                  </Reveal>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
