"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  Brain,
  Cloud,
  Cpu,
  Database,
  Layers,
  Palette,
  RotateCcw,
  Server,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { SilkContourArt } from "@/components/sections/home/HomePrimitives";
import { cn } from "@/components/ui/cn";
import type { Technology } from "@/server/queries/types";
import { resolveTechnologyBrand, TechnologyLogo } from "./TechnologyLogo";

export interface TechnologyExplorerProps {
  technologies: Technology[];
  categoryLabels: Record<string, string>;
  categorySummaries?: Record<string, string>;
  /** Pre-formatted (locale digits) counts so the client never has to format numbers. */
  allLabel: string;
  filterLabel: string;
  clearFilterLabel: string;
  counts: Record<string, string>;
  totalCount: string;
  countLabels: Record<string, string>;
  statusLabels: Record<string, string>;
  /** Pre-formatted ordinal indices (e.g. "01", "02" or "٠١", "٠٢") keyed by category. */
  ordinals?: Record<string, string>;
}

const ORDER = ["frontend", "backend", "mobile", "ai", "cloud", "database", "design", "other"];

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  frontend: Layers,
  backend: Server,
  mobile: Smartphone,
  ai: Brain,
  cloud: Cloud,
  database: Database,
  design: Palette,
  other: Cpu,
};

/**
 * Interactive Volcanic Stack Matrix:
 * Porcelain filter console with obsidian active pills + category-grouped matrix
 * with sticky architectural rails, brand-reactive porcelain cards, vector brand logos,
 * category tags, and zero-orphan smart grids.
 */
export function TechnologyExplorer({
  technologies,
  categoryLabels,
  categorySummaries = {},
  allLabel,
  filterLabel,
  clearFilterLabel,
  counts,
  totalCount,
  countLabels,
  statusLabels,
  ordinals,
}: TechnologyExplorerProps) {
  const [active, setActive] = useState("");

  const groups = useMemo(() => {
    const map = new Map<string, Technology[]>();
    for (const technology of technologies) {
      const list = map.get(technology.category) ?? [];
      list.push(technology);
      map.set(technology.category, list);
    }
    const rank = (category: string) => {
      const index = ORDER.indexOf(category);
      return index === -1 ? ORDER.length : index;
    };
    return [...map].sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b));
  }, [technologies]);

  const visible = active ? groups.filter(([category]) => category === active) : groups;
  const labelOf = (category: string) =>
    categoryLabels[category] ??
    category.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Volcanic Filter Console */}
      <div className="tech-filter-console">
        <div className="flex flex-col gap-3.5 px-4 py-4 sm:px-5 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#5c6375] uppercase rtl:tracking-normal rtl:normal-case">
              <Sparkles aria-hidden="true" className="size-3.5 text-[#f26a00]" />
              <span>{filterLabel}</span>
            </span>

            <div className="flex items-center gap-3">
              <p role="status" aria-live="polite" className="text-xs font-semibold text-[#666d80]">
                {active ? statusLabels[active] : statusLabels[""]}
              </p>
              {active ? (
                <button
                  type="button"
                  onClick={() => setActive("")}
                  data-cursor="pointer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a1f]/35 bg-[#fff5ec] px-3 py-1 text-xs font-semibold text-[#c2470a] transition-colors hover:bg-[#ffead6]"
                >
                  <RotateCcw aria-hidden="true" className="size-3" />
                  <span>{clearFilterLabel}</span>
                </button>
              ) : null}
            </div>
          </div>

          <div role="group" aria-label={filterLabel} className="tech-filter-rail">
            {[
              ["", allLabel, totalCount] as const,
              ...groups.map(([category]) => [category, labelOf(category), counts[category]] as const),
            ].map(([value, label, count]) => {
              const selected = value === active;
              const PillIcon = value ? (CATEGORY_ICONS[value] ?? Cpu) : Layers;
              return (
                <button
                  key={value || "all"}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActive(value)}
                  data-cursor="pointer"
                  className={cn("tech-filter-pill", selected && "tech-filter-pill--active")}
                >
                  <PillIcon
                    aria-hidden="true"
                    className={cn(
                      "size-3.5 shrink-0",
                      selected ? "text-[#ac4715]" : "text-[#c2470a]",
                    )}
                  />
                  <span>{label}</span>
                  <span
                    dir="ltr"
                    className={cn(
                      "inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold tabular-nums",
                      selected
                        ? "bg-white/16 text-[#ac4715]"
                        : "bg-[#f5efeb] text-[#5c6375]",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Stack Matrix */}
      <div className="divide-y divide-[#151c2c]/10">
        {visible.map(([category, items], groupIndex) => {
          const Icon = CATEGORY_ICONS[category] ?? Cpu;
          const ordinal = ordinals?.[category] ?? String(groupIndex + 1).padStart(2, "0");
          const summary = categorySummaries[category];

          // Balanced column geometry per group size (2×2 for 4 items, 3×1 for 3, 2×1 for 2)
          const gridClass =
            items.length === 1
              ? "grid-cols-1 sm:max-w-xl"
              : items.length === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : items.length === 4
                  ? "grid-cols-1 sm:grid-cols-2"
                  : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

          return (
            <section
              key={category}
              id={`tech-${category}`}
              aria-labelledby={`tech-heading-${category}`}
              className={cn(
                "tech-group-enter grid scroll-mt-[calc(var(--header-h)+2.5rem)] gap-8 lg:grid-cols-12 lg:gap-10",
                groupIndex === 0 ? "pb-12 sm:pb-14" : "py-12 sm:py-14",
                groupIndex === visible.length - 1 && "!pb-0",
              )}
            >
              {/* Sticky Architectural Layer Header */}
              <header className="flex flex-col items-start gap-3.5 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-3 lg:self-start">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="tech-cat-icon">
                    <Icon size={19} strokeWidth={1.9} />
                  </span>
                  <span aria-hidden="true" className="hs-card-index-wrap">
                    <span dir="ltr" className="hs-card-index !text-[#c2470a]">
                      {ordinal}
                    </span>
                    <span className="hs-card-rule !w-8 !bg-[linear-gradient(90deg,rgba(242,106,0,0.6),rgba(242,106,0,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(242,106,0,0.6),rgba(242,106,0,0.08))]" />
                  </span>
                </div>

                <h3
                  id={`tech-heading-${category}`}
                  className="font-display text-2xl font-extrabold tracking-[-0.02em] text-[#151c2c] rtl:tracking-normal sm:text-[1.65rem]"
                >
                  {labelOf(category)}
                </h3>

                {summary ? (
                  <p className="text-sm leading-relaxed text-[#52596a]">{summary}</p>
                ) : null}

                <p className="inline-flex items-center gap-1.5 rounded-full border border-[#151c2c]/10 bg-white/90 px-3 py-1 text-xs font-semibold text-[#444b5d] shadow-[0_6px_16px_-10px_rgba(32,20,18,0.14)] tabular-nums">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff7a14]" />
                  <span>{countLabels[category]}</span>
                </p>
              </header>

              {/* Technology Cards Grid */}
              <ul className={cn("grid gap-5 lg:col-span-9", gridClass)}>
                {items.map((technology) => {
                  const brand = resolveTechnologyBrand(technology);
                  return (
                    <li
                      key={technology.id}
                      className="tech-card group"
                      style={{ "--tech-brand": brand } as CSSProperties}
                    >
                      <SilkContourArt className="opacity-75" />

                      <div className="relative z-10 flex items-start justify-between gap-3">
                        <TechnologyLogo technology={technology} className="tech-card-logo" />
                        <span className="tech-card-cat">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full"
                            style={{ backgroundColor: brand }}
                          />
                          <span>{labelOf(technology.category)}</span>
                        </span>
                      </div>

                      <div className="relative z-10 min-w-0 space-y-2">
                        <h4 className="break-words font-display text-[1.0625rem] font-bold leading-snug text-[#151c2c] transition-colors group-hover:text-[#b83d00]">
                          <bdi dir="ltr">{technology.name}</bdi>
                        </h4>
                        {technology.description ? (
                          <p className="text-[0.875rem] leading-relaxed text-[#4f5668]">
                            {technology.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
