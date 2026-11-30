"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Dialog } from "@/components/ui/Dialog";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { cn } from "@/components/ui/cn";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { CodeEmblemTag, VolcanicHeading, VolcanicWaveEdge } from "../home/HomePrimitives";
import type { CaseStudyGalleryItem } from "./types";

export interface CaseStudyGalleryProps {
  locale: AppLocale;
  projectTitle: string;
  gallery: CaseStudyGalleryItem[];
  headingTitle: string;
  eyebrowLabel?: string;
  hintLabel?: string;
  sectionIndex?: string;
  labels: {
    close: string;
    previousSlide: string;
    nextSlide: string;
    goToSlidePrefix: string;
  };
}

/**
 * Keeps widescreen UI screenshots & mockups uncropped on their horizontal edges.
 * - 1 item: full-width 16:9
 * - 2 items: balanced 6/6 split at 16:10
 * - 3+ odd items: lead hero 12-col 16:9 followed by balanced 6/6 16:10 pairs
 * - 4+ even items: balanced 6/6 16:10 pairs
 */
function getGridItemLayout(index: number, total: number) {
  if (total === 1) return { colClass: "md:col-span-12", aspectClass: "aspect-[16/9]" };
  if (total % 2 === 1 && index === 0) {
    return { colClass: "md:col-span-12", aspectClass: "aspect-[16/9]" };
  }
  return { colClass: "md:col-span-6", aspectClass: "aspect-[16/10]" };
}

export function CaseStudyGallery({
  locale,
  projectTitle,
  gallery,
  headingTitle,
  eyebrowLabel,
  hintLabel,
  labels,
}: CaseStudyGalleryProps) {
  const isRtl = locale === "ar";
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const count = gallery.length;
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < count;
  const activeItem = isOpen ? gallery[activeIndex] : null;

  const goPrev = useCallback(() => {
    setActiveIndex((curr) => (curr === null ? null : (curr - 1 + count) % count));
  }, [count]);

  const goNext = useCallback(() => {
    setActiveIndex((curr) => (curr === null ? null : (curr + 1) % count));
  }, [count]);

  useEffect(() => {
    if (!isOpen || count <= 1) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (isRtl) goPrev();
        else goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (isRtl) goNext();
        else goPrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        setActiveIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setActiveIndex(count - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, count, isRtl, goPrev, goNext]);

  if (count === 0) return null;

  const roleLabels: Record<string, { en: string; ar: string }> = {
    mockup: { en: "Mockup", ar: "نموذج تصميمي" },
    screenshot: { en: "Interface", ar: "لقطة واجهة" },
    gallery: { en: "Visual", ar: "معرض" },
  };

  return (
    <section
      id="gallery"
      aria-labelledby="case-gallery-title"
      className="hs-volcanic-band scroll-mt-[calc(var(--header-h)+2.5rem)]"
    >
      <VolcanicWaveEdge position="top" outerBg="#fbf9f7" innerBg="#130e14" />

      <div className="hs-volcanic-band__body">
        <div aria-hidden="true" className="hs-volcanic-band__grid" />

        <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <VolcanicHeading
              eyebrow={eyebrowLabel || (isRtl ? "لقطات ونماذج" : "Visuals & mockups")}
              title={headingTitle}
              titleId="case-gallery-title"
              surface="dark"
            />
            <p className="text-xs font-medium text-[#d4c8c0]/75 sm:pb-1">
              {hintLabel || (isRtl ? "اضغط على أي لقطة للتكبير" : "Select any visual to inspect")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 lg:gap-7">
            {gallery.map((item, idx) => {
              const { colClass, aspectClass } = getGridItemLayout(idx, count);
              const roleText = roleLabels[item.role]?.[locale] ?? item.role;
              const altText = item.media.alt || item.caption || `${projectTitle} — ${idx + 1}`;
              const numLabel = formatNumber(idx + 1, locale, {
                minimumIntegerDigits: 2,
                useGrouping: false,
              });

              return (
                <figure key={`${item.media.id}-${idx}`} className={cn("space-y-3", colClass)}>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    data-cursor="view"
                    aria-label={`${altText} — ${numLabel}`}
                    className="wk-gallery-tile group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                  >
                    <div
                      className={cn(
                        "relative w-full overflow-hidden rounded-[17px] bg-[#0e0a0e]",
                        aspectClass,
                      )}
                    >
                      <Image
                        src={item.media.url}
                        alt={altText}
                        width={item.media.width ?? 1600}
                        height={item.media.height ?? 1000}
                        sizes={
                          colClass.includes("col-span-12")
                            ? "(max-width: 768px) 100vw, 1360px"
                            : "(max-width: 768px) 100vw, 48vw"
                        }
                        placeholder={item.media.blurDataUrl ? "blur" : "empty"}
                        blurDataURL={item.media.blurDataUrl ?? undefined}
                        className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.035] motion-reduce:group-hover:scale-100"
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100a0e]/55 via-transparent to-[#100a0e]/25"
                      />
                    </div>

                    <div className="pointer-events-none absolute inset-x-5 top-5 flex items-center justify-between gap-2">
                      <CodeEmblemTag label={roleText} />
                      <span
                        dir="ltr"
                        className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#ff9b3d] tabular-nums backdrop-blur-md"
                      >
                        {numLabel}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute end-5 bottom-5 grid size-10 place-items-center rounded-full border border-[#ff8a24]/55 bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] text-white opacity-0 shadow-[0_0_18px_rgba(255,114,20,0.65)] transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      <Maximize2 className="size-4" />
                    </span>
                  </button>

                  {item.caption ? (
                    <figcaption className="px-1 text-xs font-medium leading-relaxed text-[#dfd5ce]/78">
                      {item.caption}
                    </figcaption>
                  ) : null}
                </figure>
              );
            })}
          </div>
        </div>
      </div>

      <VolcanicWaveEdge position="bottom" emblem outerBg="#fbf9f7" innerBg="#120d13" />

      {/* Accessible Lightbox Dialog */}
      <Dialog
        open={isOpen}
        onClose={() => setActiveIndex(null)}
        title={activeItem?.caption || projectTitle}
        description={
          activeIndex !== null
            ? `${formatNumber(activeIndex + 1, locale, { minimumIntegerDigits: 2, useGrouping: false })} / ${formatNumber(count, locale, { minimumIntegerDigits: 2, useGrouping: false })}`
            : undefined
        }
        closeLabel={labels.close}
        size="lg"
        footer={
          count > 1 ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {gallery.map((thumb, idx) => {
                  const selected = idx === activeIndex;
                  const slideNo = formatNumber(idx + 1, locale, {
                    minimumIntegerDigits: 2,
                    useGrouping: false,
                  });
                  return (
                    <button
                      key={`thumb-${thumb.media.id}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-current={selected ? "true" : undefined}
                      aria-label={labels.goToSlidePrefix.replace("{number}", slideNo)}
                      data-cursor="pointer"
                      className={cn(
                        "relative h-10 w-16 overflow-hidden rounded-lg border transition-all",
                        selected
                          ? "border-[#ff7a18] ring-2 ring-[#ff7a18]/50"
                          : "border-line opacity-60 hover:opacity-100",
                      )}
                    >
                      <Image
                        src={thumb.media.url}
                        alt=""
                        width={thumb.media.width ?? 160}
                        height={thumb.media.height ?? 100}
                        sizes="64px"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={labels.previousSlide}
                  data-cursor="pointer"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-line-strong bg-surface text-text transition-colors hover:border-[#ff7a18] hover:text-[#e45500]"
                >
                  <ArrowLeft aria-hidden="true" className="rtl-flip size-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={labels.nextSlide}
                  data-cursor="pointer"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-line-strong bg-surface text-text transition-colors hover:border-[#ff7a18] hover:text-[#e45500]"
                >
                  <ArrowRight aria-hidden="true" className="rtl-flip size-4" />
                </button>
              </div>
            </div>
          ) : undefined
        }
      >
        {activeItem ? (
          <div className="relative overflow-hidden rounded-2xl border border-line bg-[#130e14]">
            <Image
              src={activeItem.media.url}
              alt={activeItem.media.alt || activeItem.caption || projectTitle}
              width={activeItem.media.width ?? 1600}
              height={activeItem.media.height ?? 1000}
              sizes="(max-width: 1024px) 95vw, 860px"
              placeholder={activeItem.media.blurDataUrl ? "blur" : "empty"}
              blurDataURL={activeItem.media.blurDataUrl ?? undefined}
              className="mx-auto max-h-[62vh] w-full object-contain"
            />
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}
