"use client";

import { useEffect, useMemo, useState } from "react";
import { useSmoothScroll } from "@/experience/fx/SmoothScrollProvider";
import { cn } from "@/components/ui/cn";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { SilkContourArt, VolcanicFissureArt, VolcanicPillCta } from "../home/HomePrimitives";
import "./work-prose.css";

export interface NarrativeChapter {
  id: string;
  label: string;
  html: string;
}

export interface SecondaryChapter {
  id: string;
  label: string;
}

export interface CaseStudyNarrativeProps {
  locale: AppLocale;
  chapters: NarrativeChapter[];
  secondaryChapters?: SecondaryChapter[];
  ctaLabel: string;
  labels?: {
    indexTitle?: string;
    chapterLabelTemplate?: string;
    sidebarCtaTitle?: string;
    sidebarCtaBody?: string;
  };
}

export function CaseStudyNarrative({
  locale,
  chapters,
  secondaryChapters = [],
  ctaLabel,
  labels,
}: CaseStudyNarrativeProps) {
  const isRtl = locale === "ar";
  const { scrollTo } = useSmoothScroll();

  const allAnchors = useMemo(
    () => [
      ...chapters.map((c) => ({ id: c.id, label: c.label })),
      ...secondaryChapters,
    ],
    [chapters, secondaryChapters],
  );

  const [activeId, setActiveId] = useState<string>(allAnchors[0]?.id ?? "");

  // Deterministic scroll-spy
  useEffect(() => {
    if (typeof window === "undefined" || allAnchors.length === 0) return;

    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const elements = allAnchors
        .map((a) => document.getElementById(a.id))
        .filter((el): el is HTMLElement => el !== null);

      if (elements.length === 0) return;

      const threshold = 160;
      let current = elements[0]!.id;

      for (const el of elements) {
        if (el.getBoundingClientRect().top <= threshold) {
          current = el.id;
        } else {
          break;
        }
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [allAnchors]);

  if (chapters.length === 0) return null;

  const activeIdx = Math.max(
    0,
    allAnchors.findIndex((a) => a.id === activeId),
  );
  const progressPct =
    allAnchors.length > 1
      ? Math.round(((activeIdx + 1) / allAnchors.length) * 100)
      : 100;

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    setActiveId(id);
    scrollTo(target, { offset: -104 });
  };

  const indexTitle = labels?.indexTitle || (isRtl ? "فصول دراسة الحالة" : "Case study index");
  const sidebarCtaTitle =
    labels?.sidebarCtaTitle || (isRtl ? "تخطط لمشروع مشابه؟" : "Building something similar?");
  const sidebarCtaBody =
    labels?.sidebarCtaBody ||
    (isRtl
      ? "شاركنا أهدافك والجدول الزمني لنعود إليك بمعمارية ونطاق عمل واضحين."
      : "Share your goals and timeline — we’ll return with a clear architecture and scope.");

  return (
    <section className="hs-band hs-band--pearl hs-band--seam-top">
      <div className="container-lava relative z-10">
        {/* Compact mobile chapter jump bar (< lg) */}
        <nav aria-label={indexTitle} className="mb-7 lg:hidden">
          <ul className="wk-filter-rail">
            {allAnchors.map((anchor, idx) => {
              const active = activeId === anchor.id;
              const idxLabel = formatNumber(idx + 1, locale, {
                minimumIntegerDigits: 2,
                useGrouping: false,
              });
              return (
                <li key={anchor.id} className="shrink-0">
                  <a
                    href={`#${anchor.id}`}
                    onClick={(e) => handleAnchorClick(e, anchor.id)}
                    aria-current={active ? "location" : undefined}
                    className={cn(
                      "wk-filter-pill",
                      active && "wk-filter-pill--active-obsidian",
                    )}
                  >
                    <span
                      dir="ltr"
                      className={cn(
                        "font-mono text-[11px] tabular-nums",
                        active ? "text-[#ff9c3c]" : "text-[#7a8090]",
                      )}
                    >
                      {idxLabel}
                    </span>
                    <span>{anchor.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Desktop Sticky Chapter Index + Volcanic Mini-CTA */}
          <aside className="hidden space-y-5 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-4 lg:block lg:self-start">
            <div className="wk-index-card p-6">
              <div className="space-y-3 border-b border-[rgba(21,28,44,0.08)] pb-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full bg-[#ff7a18] shadow-[0_0_8px_rgba(255,122,24,0.8)]"
                    />
                    <h2 className="font-display text-sm font-bold text-[#151c2c]">
                      {indexTitle}
                    </h2>
                  </div>
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-semibold text-[#6b7080] tabular-nums"
                  >
                    {formatNumber(activeIdx + 1, locale, {
                      minimumIntegerDigits: 2,
                      useGrouping: false,
                    })}{" "}
                    /{" "}
                    {formatNumber(allAnchors.length, locale, {
                      minimumIntegerDigits: 2,
                      useGrouping: false,
                    })}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eee6e0]">
                  <div
                    className="h-full rounded-full transition-[width] duration-300 ease-[var(--ease-out-expo)]"
                    style={{
                      width: `${progressPct}%`,
                      background: "linear-gradient(90deg, #ff8a1f 0%, #f25500 100%)",
                    }}
                  />
                </div>
              </div>

              <nav aria-label={indexTitle} className="pt-4">
                <ol className="space-y-1">
                  {allAnchors.map((anchor, idx) => {
                    const active = activeId === anchor.id;
                    const idxLabel = formatNumber(idx + 1, locale, {
                      minimumIntegerDigits: 2,
                      useGrouping: false,
                    });

                    return (
                      <li key={anchor.id}>
                        <a
                          href={`#${anchor.id}`}
                          onClick={(e) => handleAnchorClick(e, anchor.id)}
                          aria-current={active ? "location" : undefined}
                          data-cursor="pointer"
                          className={cn(
                            "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-[background-color,color,border-color] duration-200",
                            active
                              ? "bg-[#fff4eb] font-bold text-[#151c2c]"
                              : "font-medium text-[#52586b] hover:bg-[#f7f2ee] hover:text-[#151c2c]",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-4 w-[3px] rounded-full transition-[height,background-color,opacity] duration-300",
                              active
                                ? "bg-gradient-to-b from-[#ff8a1f] to-[#f25500]"
                                : "bg-transparent group-hover:bg-[rgba(21,28,44,0.18)]",
                            )}
                          />
                          <span
                            dir="ltr"
                            className={cn(
                              "font-mono text-xs tabular-nums",
                              active
                                ? "font-bold text-[#e45500]"
                                : "text-[#7a8090] group-hover:text-[#444b5d]",
                            )}
                          >
                            {idxLabel}
                          </span>
                          <span className="truncate">{anchor.label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>

            {/* Dark Obsidian Volcanic Mini-CTA Card */}
            <div className="hs-faq-help-card space-y-4">
              <VolcanicFissureArt className="opacity-75" />
              <div className="relative z-10 space-y-2">
                <h3 className="font-display text-lg font-bold text-white">{sidebarCtaTitle}</h3>
                <p className="text-sm leading-relaxed text-[#dfd5ce]/82">{sidebarCtaBody}</p>
              </div>
              <div className="relative z-10 pt-1">
                <VolcanicPillCta href="/quote" label={ctaLabel} variant="lava" className="w-full [&>.hs-pill-cta]:w-full" />
              </div>
            </div>
          </aside>

          {/* Main Challenge -> Solution -> Results Editorial Narrative */}
          <div className="space-y-6 sm:space-y-8 lg:col-span-8">
            {chapters.map((chapter, idx) => {
              const num = formatNumber(idx + 1, locale, {
                minimumIntegerDigits: 2,
                useGrouping: false,
              });
              const chapterEyebrow = labels?.chapterLabelTemplate
                ? labels.chapterLabelTemplate.replace("{number}", num)
                : isRtl
                  ? `الفصل ${num}`
                  : `Chapter ${num}`;

              return (
                <article
                  key={chapter.id}
                  id={chapter.id}
                  className="wk-chapter-card scroll-mt-[calc(var(--header-h)+2.5rem)] p-6 sm:p-8 lg:p-10"
                >
                  <SilkContourArt className="opacity-55" />

                  <header className="relative z-10 mb-6 flex items-center gap-4 border-b border-[rgba(21,28,44,0.08)] pb-5">
                    <span
                      dir="ltr"
                      className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#ff8a24]/30 bg-gradient-to-br from-[#fff3ea] to-[#ffe4d0] font-mono text-sm font-bold text-[#e45500] tabular-nums shadow-xs"
                    >
                      {num}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-bold tracking-[0.16em] text-[#e45500] uppercase rtl:tracking-normal rtl:normal-case">
                        {chapterEyebrow}
                      </p>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-[#151c2c] rtl:tracking-normal sm:text-[1.75rem]">
                        {chapter.label}
                      </h2>
                    </div>
                  </header>

                  {/* HTML produced by renderMarkdown() in src/lib/markdown.ts (sanitized via sanitize-html) */}
                  <div
                    className="work-prose relative z-10"
                    dangerouslySetInnerHTML={{ __html: chapter.html }}
                  />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
