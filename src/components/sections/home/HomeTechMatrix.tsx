"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { ArrowRightIcon, PlusIcon } from "@/components/ui/Icons";
import { Link } from "@/i18n/navigation";
import { TechnologyLogo, resolveTechnologyBrand } from "@/components/sections/technologies/TechnologyLogo";
import type { Technology } from "@/server/queries/types";
import { SilkContourArt, VolcanicFissureArt } from "./HomePrimitives";
import "./home-sections.css";

const MAX_ALL_TILES = 11;

export interface HomeTechMatrixProps {
  technologies: Technology[];
  allLabel: string;
  filterLabel: string;
  categoryLabels: Record<Technology["category"], string>;
  moreText: string | null;
}

/**
 * Interactive category-filterable volcanic tech bento matrix.
 * In "All" mode displays 11 core porcelain tech tiles + 1 dark volcanic "+N more" portal card
 * (balanced 12-tile 4×3 grid on desktop, 3×4 on tablet, 2×6 on mobile).
 */
export function HomeTechMatrix({
  technologies,
  allLabel,
  filterLabel,
  categoryLabels,
  moreText,
}: HomeTechMatrixProps) {
  const [selectedCategory, setSelectedCategory] = useState<Technology["category"] | "all">("all");

  const categories = useMemo(() => {
    const counts = new Map<Technology["category"], number>();
    for (const tech of technologies) {
      counts.set(tech.category, (counts.get(tech.category) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [technologies]);

  const visible = useMemo(() => {
    if (selectedCategory === "all") return technologies.slice(0, MAX_ALL_TILES);
    return technologies.filter((t) => t.category === selectedCategory);
  }, [selectedCategory, technologies]);

  const showMoreCard = selectedCategory === "all" && Boolean(moreText);

  return (
    <div className="space-y-5">
      {categories.length > 1 ? (
        <div role="group" aria-label={filterLabel} className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={selectedCategory === "all"}
            data-cursor="pointer"
            onClick={() => setSelectedCategory("all")}
            className="hs-tech-filter"
          >
            <span>{allLabel}</span>
          </button>
          {categories.map(([cat]) => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              data-cursor="pointer"
              onClick={() => setSelectedCategory(cat)}
              className="hs-tech-filter"
            >
              <span>{categoryLabels[cat]}</span>
            </button>
          ))}
        </div>
      ) : null}

      <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((tech) => {
          const brand = resolveTechnologyBrand(tech);
          return (
            <li key={tech.id} className="min-w-0">
              <div
                className="hs-tech-tile group"
                style={{ "--tech-brand": brand } as CSSProperties}
              >
                <SilkContourArt className="opacity-70" />
                <TechnologyLogo
                  technology={tech}
                  size="sm"
                  bare
                  className="hs-tech-tile__logo relative z-10 size-11 rounded-2xl"
                />
                <div className="relative z-10 min-w-0 space-y-0.5">
                  <span
                    dir="ltr"
                    className="block truncate font-display text-sm font-bold leading-tight text-[#151c2c]"
                  >
                    {tech.name}
                  </span>
                  <span className="block truncate text-[0.72rem] font-medium text-[#666d80]">
                    {categoryLabels[tech.category]}
                  </span>
                </div>
              </div>
            </li>
          );
        })}

        {showMoreCard && moreText ? (
          <li className="min-w-0">
            <Link href="/technologies" data-cursor="pointer" className="hs-tech-more group">
              <VolcanicFissureArt className="opacity-75" />
              <span
                aria-hidden="true"
                className="relative z-10 grid size-10 place-items-center rounded-full bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] text-white shadow-[0_0_18px_rgba(255,114,20,0.65)] transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-110"
              >
                <PlusIcon size={17} />
              </span>
              <span className="relative z-10 flex items-center gap-1.5 font-display text-sm font-bold text-[#241b18]">
                <span>{moreText}</span>
                <ArrowRightIcon size={13} className="text-[#ac4715]" />
              </span>
            </Link>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
