"use client";

import Image from "next/image";
import { useMemo, useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { Testimonial } from "@/server/queries/types";
import {
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
} from "./HomePrimitives";
import { initials, isSafeHttpUrl } from "./utils";
import "./home-sections.css";

type SourceKey = Testimonial["source"];

export interface HomeTestimonialsLabels {
  previous: string;
  next: string;
  rating: string;
  sources: Record<SourceKey, string>;
  viewSource: string;
  region: string;
  allPlatforms: string;
  deliveredProject: string;
  ratedReviewsLabel: string;
}

const PLATFORM_META: Record<
  SourceKey,
  { accent: string; soft: string; badgeText: string; glyph: string }
> = {
  upwork: { accent: "#14a800", soft: "rgba(20, 168, 0, 0.14)", badgeText: "#108a00", glyph: "Up" },
  mostaql: { accent: "#2386c8", soft: "rgba(35, 134, 200, 0.14)", badgeText: "#1b6ca3", glyph: "م" },
  khamsat: { accent: "#e59a00", soft: "rgba(229, 154, 0, 0.16)", badgeText: "#a96d00", glyph: "٥" },
  fiverr: { accent: "#1dbf73", soft: "rgba(29, 191, 115, 0.15)", badgeText: "#149055", glyph: "fi" },
  bahr: { accent: "#0d9488", soft: "rgba(13, 148, 136, 0.14)", badgeText: "#0b756c", glyph: "ب" },
  freelancer: { accent: "#29b2fe", soft: "rgba(41, 178, 254, 0.14)", badgeText: "#0f7ab8", glyph: "FL" },
  clutch: { accent: "#ef4335", soft: "rgba(239, 67, 53, 0.14)", badgeText: "#c53024", glyph: "C" },
  direct: { accent: "#ff6a00", soft: "rgba(255, 106, 0, 0.14)", badgeText: "#c2470a", glyph: "CL" },
  other: { accent: "#ff8a2a", soft: "rgba(255, 138, 42, 0.14)", badgeText: "#c2470a", glyph: "★" },
};

function PlatformIcon({ source, size = 20 }: { source: SourceKey; size?: number }) {
  const meta = PLATFORM_META[source] ?? PLATFORM_META.other;
  return (
    <span
      aria-hidden="true"
      className="inline-grid shrink-0 place-items-center rounded-full font-display font-bold leading-none text-white shadow-xs"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(9, Math.round(size * 0.46)),
        background: meta.accent,
      }}
    >
      {meta.glyph}
    </span>
  );
}

function Stars({ rating, label, size = "sm" }: { rating: number; label: string; size?: "sm" | "md" }) {
  const rounded = Math.round(Math.min(5, Math.max(0, rating)) * 2) / 2;
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-0.5 text-[#ffaa33]">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, rounded - i));
        return (
          <svg
            key={i}
            viewBox="0 0 20 20"
            className={size === "md" ? "size-4.5" : "size-3.5"}
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              opacity={0.25}
              d="M10 1.8l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.43 5.06 17l.94-5.5-4-3.9 5.53-.8L10 1.8z"
            />
            <path
              fill="currentColor"
              style={{ clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }}
              d="M10 1.8l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.43 5.06 17l.94-5.5-4-3.9 5.53-.8L10 1.8z"
            />
          </svg>
        );
      })}
    </span>
  );
}

function SourcePill({
  testimonial,
  labels,
}: {
  testimonial: Testimonial;
  labels: HomeTestimonialsLabels;
}) {
  const name = labels.sources[testimonial.source];
  const body = (
    <>
      <PlatformIcon source={testimonial.source} size={18} />
      <span>{name}</span>
      {isSafeHttpUrl(testimonial.sourceUrl) ? <ArrowUpRightIcon size={12} className="opacity-75" /> : null}
    </>
  );

  const cls =
    "inline-flex h-8 items-center gap-2 rounded-full border border-white/15 bg-white/8 ps-1.5 pe-3 text-xs font-semibold text-ash-50 backdrop-blur-sm transition-colors hover:border-[#ff8f26]/60 hover:bg-white/12";

  return isSafeHttpUrl(testimonial.sourceUrl) ? (
    <a
      href={testimonial.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={labels.viewSource.replace("{source}", name)}
      data-cursor="pointer"
      className={cls}
    >
      {body}
    </a>
  ) : (
    <span className={cls}>{body}</span>
  );
}

function StreamCard({
  testimonial,
  labels,
  formatRating,
  active,
  onSelect,
}: {
  testimonial: Testimonial;
  labels: HomeTestimonialsLabels;
  formatRating: (value: number) => string;
  active: boolean;
  onSelect: () => void;
}) {
  const role = [testimonial.authorRole, testimonial.company].filter(Boolean).join(" · ");
  const meta = PLATFORM_META[testimonial.source] ?? PLATFORM_META.other;

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <article
      onMouseMove={handleMove}
      onClick={onSelect}
      role="button"
      aria-pressed={active}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      data-cursor="pointer"
      className={cn("hs-review-card group", active && "hs-review-card--active")}
    >
      {active ? <VolcanicFissureArt className="opacity-55" /> : <SilkContourArt className="opacity-70" />}

      <div className="relative z-10 flex items-center justify-between gap-2.5">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
          style={
            active
              ? { background: "rgba(255, 255, 255, 0.1)", color: "#fff4ec", border: "1px solid rgba(255,138,42,0.35)" }
              : { background: meta.soft, color: meta.badgeText }
          }
        >
          <PlatformIcon source={testimonial.source} size={16} />
          <span>{labels.sources[testimonial.source]}</span>
        </span>

        {testimonial.rating !== null ? (
          <div className="inline-flex items-center gap-1.5">
            <Stars
              rating={testimonial.rating}
              label={labels.rating.replace("{value}", formatRating(testimonial.rating))}
            />
            <span
              dir="ltr"
              className={cn(
                "font-mono text-xs font-semibold tabular-nums",
                active ? "text-[#ffe6d2]" : "text-[#151c2c]",
              )}
            >
              {formatRating(testimonial.rating)}
            </span>
          </div>
        ) : null}
      </div>

      <blockquote
        lang={testimonial.quoteLocale}
        dir="auto"
        className={cn(
          "relative z-10 line-clamp-3 text-[0.9rem] leading-relaxed",
          active ? "text-[#f2e8e1]/90" : "text-[#2c3345]",
        )}
      >
        “{testimonial.quote}”
      </blockquote>

      <div
        className={cn(
          "relative z-10 mt-auto flex items-center justify-between gap-3 border-t pt-3.5",
          active ? "border-white/12" : "border-[#151c2c]/8",
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full font-display text-xs font-bold",
              active
                ? "bg-[#ff8a1f]/20 text-[#ffcf9e] ring-2 ring-[#ff8a1f]/40"
                : "bg-[#fff1e6] text-[#c2470a] ring-2 ring-white",
            )}
          >
            {testimonial.avatar ? (
              <Image src={testimonial.avatar.url} alt="" fill sizes="36px" className="object-cover" />
            ) : (
              <span aria-hidden="true">{initials(testimonial.authorName)}</span>
            )}
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                "truncate font-display text-sm font-semibold",
                active ? "text-white" : "text-[#151c2c]",
              )}
            >
              {testimonial.authorName}
            </p>
            {role ? (
              <p className={cn("truncate text-xs", active ? "text-[#d5c9c1]/78" : "text-[#5f6678]")}>
                {role}
              </p>
            ) : null}
          </div>
        </div>
        {testimonial.country ? (
          <span
            dir="ltr"
            className={cn(
              "shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[0.68rem] font-semibold",
              active
                ? "border-white/15 bg-white/8 text-[#ffcf9e]"
                : "border-[#151c2c]/10 bg-[#f6f3f1] text-[#5c6375]",
            )}
          >
            {testimonial.country.toUpperCase()}
          </span>
        ) : null}
      </div>
    </article>
  );
}

/**
 * Verified Client Reviews Hub:
 * Volcanic editorial header + dark obsidian verified rating badge + platform filter dock +
 * centerpiece dark volcanic obsidian spotlight monolith + porcelain review selector rail
 * where the active card transforms into the volcanic lava state.
 */
export function HomeTestimonials({
  locale = "en",
  eyebrow,
  title,
  description,
  testimonials,
  labels,
}: {
  locale?: AppLocale;
  eyebrow?: string;
  title: string;
  description?: string;
  testimonials: Testimonial[];
  labels: HomeTestimonialsLabels;
}) {
  const [selectedPlatform, setSelectedPlatform] = useState<SourceKey | "all">("all");
  const [activeId, setActiveId] = useState<string>(testimonials[0]?.id ?? "");

  const platformStats = useMemo(() => {
    const grouped = new Map<SourceKey, { source: SourceKey; count: number; sum: number; rated: number }>();
    for (const item of testimonials) {
      const current = grouped.get(item.source) ?? { source: item.source, count: 0, sum: 0, rated: 0 };
      current.count += 1;
      if (item.rating !== null) {
        current.sum += item.rating;
        current.rated += 1;
      }
      grouped.set(item.source, current);
    }
    return Array.from(grouped.values()).sort((a, b) => b.count - a.count);
  }, [testimonials]);

  const ratedCount = platformStats.reduce((total, stat) => total + stat.rated, 0);
  const aggregateRating = ratedCount
    ? platformStats.reduce((total, stat) => total + stat.sum, 0) / ratedCount
    : null;
  const displayRating = (rating: number) =>
    formatNumber(rating, locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });

  const filtered = useMemo(
    () => (selectedPlatform === "all" ? testimonials : testimonials.filter((t) => t.source === selectedPlatform)),
    [selectedPlatform, testimonials],
  );

  const activeIndex = useMemo(() => {
    const idx = filtered.findIndex((item) => item.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [activeId, filtered]);

  const activeItem = filtered[activeIndex];
  if (!activeItem) return null;

  const stepSpotlight = (dir: 1 | -1) => {
    if (filtered.length <= 1) return;
    const nextIdx = (activeIndex + dir + filtered.length) % filtered.length;
    setActiveId(filtered[nextIdx].id);
  };

  const activeMeta = PLATFORM_META[activeItem.source] ?? PLATFORM_META.other;
  const activeRole = [activeItem.authorRole, activeItem.company].filter(Boolean).join(" · ");
  const maxFive = formatNumber(5, locale, { useGrouping: false });
  const slideCurrent = formatNumber(activeIndex + 1, locale, { minimumIntegerDigits: 2, useGrouping: false, arabicIndic: false });
  const slideTotal = formatNumber(filtered.length, locale, { minimumIntegerDigits: 2, useGrouping: false, arabicIndic: false });

  const desktopGridCols =
    filtered.length === 1
      ? "sm:grid-cols-1 sm:max-w-xl"
      : filtered.length === 2
        ? "sm:grid-cols-2"
        : filtered.length === 4 || filtered.length === 8 || filtered.length >= 12
          ? "sm:grid-cols-2 xl:grid-cols-4"
          : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      aria-labelledby="home-testimonials-title"
      className="hs-band hs-band--sand hs-band--seam-top"
    >
      <div className="container-lava relative z-10 space-y-8 sm:space-y-10">
        {/* Heading + Obsidian Aggregate Score Badge */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="home-testimonials-title"
            className="max-w-2xl"
          />

          {aggregateRating !== null ? (
            <div className="hs-score-badge self-start lg:self-end">
              <div className="flex shrink-0 items-baseline gap-1">
                <span dir="ltr" className="hs-score-badge__num tabular-nums">
                  {displayRating(aggregateRating)}
                </span>
                <span dir="ltr" className="text-xs font-bold text-[#ff9d42] sm:text-sm">
                  / {maxFive}
                </span>
              </div>
              <div className="h-9 w-px shrink-0 bg-white/14" aria-hidden="true" />
              <div className="grid min-w-0 gap-1">
                <Stars
                  rating={aggregateRating}
                  label={labels.rating.replace("{value}", displayRating(aggregateRating))}
                  size="md"
                />
                <span className="truncate text-[0.72rem] font-medium text-[#e0d4cc]/85 sm:text-xs">
                  {labels.ratedReviewsLabel.replace("{count}", formatNumber(ratedCount, locale))}
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Interactive Platform Filter Dock */}
        {platformStats.length > 1 ? (
          <div role="group" aria-label={labels.allPlatforms} className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={selectedPlatform === "all"}
              data-cursor="pointer"
              onClick={() => setSelectedPlatform("all")}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[0.8125rem] font-semibold transition-[border-color,background-color,color,box-shadow,transform] duration-300 active:scale-[0.98] motion-reduce:active:scale-100",
                selectedPlatform === "all"
                  ? "border-[#151c2c] bg-[#151c2c] text-white"
                  : "border-[#151c2c]/12 bg-white/90 text-[#444b5d] shadow-xs hover:border-[#c2470a]/45 hover:text-[#151c2c]",
              )}
            >
              <span>{labels.allPlatforms}</span>
              <span
                dir="ltr"
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[0.72rem] tabular-nums",
                  selectedPlatform === "all" ? "bg-white/14 text-[#ffb37c]" : "bg-[#f4efec] text-[#5c6375]",
                )}
              >
                {formatNumber(testimonials.length, locale, { useGrouping: false })}
              </span>
            </button>

            {platformStats.map((stat) => {
              const active = selectedPlatform === stat.source;
              const avg = stat.rated > 0 ? displayRating(stat.sum / stat.rated) : null;
              return (
                <button
                  key={stat.source}
                  type="button"
                  aria-pressed={active}
                  data-cursor="pointer"
                  onClick={() => {
                    setSelectedPlatform(stat.source);
                    const first = testimonials.find((t) => t.source === stat.source);
                    if (first) setActiveId(first.id);
                  }}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-full border ps-1.5 pe-3 text-[0.8125rem] font-semibold transition-[border-color,background-color,color,box-shadow,transform] duration-300 active:scale-[0.98] motion-reduce:active:scale-100",
                    active
                      ? "border-[#151c2c] bg-[#151c2c] text-white"
                      : "border-[#151c2c]/12 bg-white/90 text-[#151c2c] shadow-xs hover:-translate-y-0.5 hover:border-[#c2470a]/45 hover:shadow-card",
                  )}
                >
                  <PlatformIcon source={stat.source} size={22} />
                  <span>{labels.sources[stat.source]}</span>
                  {avg !== null ? (
                    <span
                      dir="ltr"
                      className={cn(
                        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[0.72rem] tabular-nums",
                        active ? "bg-white/14 text-[#ffba52]" : "bg-[#f6f1ee] text-[#52596a]",
                      )}
                    >
                      ★ {avg}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Centerpiece Volcanic Obsidian Spotlight */}
        <div
          className="surface-dark hs-reviews-spotlight p-6 sm:p-10 lg:p-14"
          style={{ "--platform-glow": activeMeta.accent } as CSSProperties}
        >
          <VolcanicFissureArt className="opacity-70" />

          {/* Decorative code + quote watermark */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 end-8 select-none font-mono text-[5.5rem] font-bold leading-none text-white/[0.04] sm:text-[8.5rem]"
          >
            &lt;/&gt;
          </span>

          <div className="relative z-10 flex min-w-0 flex-col gap-6 sm:gap-8">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3.5">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <SourcePill testimonial={activeItem} labels={labels} />
                {activeItem.rating !== null ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-3 py-1.5">
                    <Stars
                      rating={activeItem.rating}
                      label={labels.rating.replace("{value}", displayRating(activeItem.rating))}
                      size="md"
                    />
                    <span dir="ltr" className="font-mono text-xs font-bold text-ash-50 tabular-nums">
                      {displayRating(activeItem.rating)}
                    </span>
                  </div>
                ) : null}
              </div>

              {activeItem.project ? (
                <Link
                  href={`/work/${activeItem.project.slug}`}
                  data-cursor="pointer"
                  className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#ff8a24]/42 bg-[#ff6a00]/14 px-3.5 py-1.5 text-xs font-semibold text-[#ffe8d4] transition-colors hover:border-[#ff9c3c]/80 hover:bg-[#ff6a00]/24"
                >
                  <span className="shrink-0 text-[#ffa048]">{labels.deliveredProject}:</span>
                  <span className="truncate">{activeItem.project.title}</span>
                  <ArrowUpRightIcon size={12} className="shrink-0" />
                </Link>
              ) : null}
            </div>

            <blockquote
              aria-live="polite"
              lang={activeItem.quoteLocale}
              dir="auto"
              className="max-w-4xl break-words font-display text-lg font-medium leading-[1.6] text-[#fbf7f2] sm:text-2xl lg:text-[1.8rem]"
            >
              “{activeItem.quote}”
            </blockquote>

            <div className="flex min-w-0 flex-col gap-5 border-t border-white/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[#ff8a1f]/20 font-display text-sm font-bold text-[#ffe2c4] ring-2 ring-[#ff8a1f]/45 sm:size-13 sm:text-base">
                  {activeItem.avatar ? (
                    <Image src={activeItem.avatar.url} alt="" fill sizes="52px" className="object-cover" />
                  ) : (
                    <span aria-hidden="true">{initials(activeItem.authorName)}</span>
                  )}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-white">{activeItem.authorName}</p>
                  <p className="text-sm leading-snug text-[#d8ccc4]/82">
                    {[activeRole, activeItem.countryName].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>

              {filtered.length > 1 ? (
                <div className="flex items-center gap-3">
                  <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                    {filtered.map((item) => {
                      const isCurrent = item.id === activeItem.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          tabIndex={-1}
                          onClick={() => setActiveId(item.id)}
                          data-cursor="pointer"
                          className={cn(
                            "h-1.5 rounded-full transition-[width,background-color,box-shadow] duration-300",
                            isCurrent ? "w-7 bg-[#ff8a1f] shadow-[0_0_10px_#ff8a1f]" : "w-1.5 bg-white/20 hover:bg-white/40",
                          )}
                        />
                      );
                    })}
                  </div>
                  <span dir="ltr" className="font-mono text-xs text-[#cfc3ba] tabular-nums">
                    {slideCurrent} / {slideTotal}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepSpotlight(-1)}
                    aria-label={labels.previous}
                    data-cursor="pointer"
                    className="grid size-10 place-items-center rounded-full border border-white/16 bg-white/6 text-ash-50 transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#ff8f26]/65 hover:bg-white/12 active:scale-[0.96] motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:size-11"
                  >
                    <ArrowLeftIcon size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSpotlight(1)}
                    aria-label={labels.next}
                    data-cursor="pointer"
                    className="grid size-10 place-items-center rounded-full bg-[var(--lava-500)] text-white transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[var(--lava-600)] active:scale-[0.96] motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:size-11"
                  >
                    <ArrowRightIcon size={17} />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Review Selector Cards (active card ignites into volcanic dark state) */}
        <ul
          aria-label={labels.region}
          className={cn(
            "hs-review-rail flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:gap-5 sm:overflow-visible sm:pb-0",
            desktopGridCols,
          )}
        >
          {filtered.map((testimonial) => (
            <li
              key={testimonial.id}
              className="w-[82vw] max-w-[20.5rem] shrink-0 snap-start sm:w-auto sm:max-w-none sm:min-w-0"
            >
              <StreamCard
                testimonial={testimonial}
                labels={labels}
                formatRating={displayRating}
                active={testimonial.id === activeItem.id}
                onSelect={() => setActiveId(testimonial.id)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
