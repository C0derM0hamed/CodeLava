import { cn } from "@/components/ui/cn";
import { Counter } from "@/experience/fx/Counter";
import { StepIcon } from "@/components/sections/process/step-icon";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { Achievement } from "@/server/queries/types";
import { SilkContourArt } from "./HomePrimitives";
import { parseStat } from "./utils";
import "./home-sections.css";

const FALLBACK_ICONS = ["Rocket", "Users", "Trophy", "Globe"];

function StatValue({ item, locale }: { item: Achievement; locale: AppLocale }) {
  const parsed = parseStat(item.value);
  return (
    <span dir="ltr" className="inline-flex items-baseline tabular-nums">
      {parsed ? (
        <Counter
          value={parsed.value}
          decimals={parsed.decimals}
          prefix={item.prefix ?? ""}
          suffix=""
          locale={locale}
        />
      ) : (
        <span>{`${item.prefix ?? ""}${item.value}`}</span>
      )}
      {item.suffix ? (
        <span className="bg-[linear-gradient(96deg,#ff8a1f_0%,#f25500_100%)] bg-clip-text text-transparent">
          {item.suffix}
        </span>
      ) : null}
    </span>
  );
}

/**
 * Volcanic porcelain KPI cards: soft elevated cards with warm silk contour,
 * glowing orange icon tiles, mono corner index, animated tabular numerals,
 * and a molten top hover rim. Supports both `row` (4-up ribbon) and `grid` (2×2).
 */
export function AchievementsCard({
  achievements,
  locale,
  layout = "grid",
  responsiveRowOnLg = false,
  label,
  className,
}: {
  achievements: Achievement[];
  locale: AppLocale;
  layout?: "grid" | "row";
  /** On medium-large screens (lg..xl), lay a 4-item grid out as a single row before snapping to 2x2 at xl. */
  responsiveRowOnLg?: boolean;
  /** Accessible name for the list. */
  label?: string;
  className?: string;
}) {
  const items = layout === "grid" ? achievements.slice(0, 4) : achievements.slice(0, 6);
  if (items.length === 0) return null;
  const row = layout === "row";

  return (
    <dl
      aria-label={label}
      className={cn(
        "hs-stats-grid",
        row
          ? items.length > 3
            ? "grid-cols-2 lg:grid-cols-4"
            : items.length === 3
              ? "grid-cols-1 sm:grid-cols-3"
              : items.length === 2
                ? "grid-cols-2"
                : "grid-cols-1"
          : items.length === 1
            ? "grid-cols-1"
            : responsiveRowOnLg && items.length === 4
              ? "grid-cols-2 lg:grid-cols-4"
              : "grid-cols-2",
        className,
      )}
    >
      {items.map((item, index) => {
        const idxLabel = formatNumber(index + 1, locale, { minimumIntegerDigits: 2, useGrouping: false });
        return (
          <div
            key={item.id}
            className={cn(
              "hs-stat-card group",
              !row && items.length === 3 && index === 2 && "col-span-2",
            )}
          >
            <SilkContourArt />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <span aria-hidden="true" className="hs-stat-card__icon">
                <StepIcon icon={item.icon || FALLBACK_ICONS[index % FALLBACK_ICONS.length]} className="size-5" />
              </span>
              <span dir="ltr" className="hs-card-index">
                {idxLabel}
              </span>
            </div>

            <div className="relative z-10 space-y-1.5">
              <dd className="hs-stat-card__value">
                <StatValue item={item} locale={locale} />
              </dd>
              <dt className="text-sm font-semibold leading-snug text-[#1e2536]">
                {item.label}
                {item.description ? (
                  <span className="mt-1 block text-xs font-normal leading-relaxed text-[#5c6375]">
                    {item.description}
                  </span>
                ) : null}
              </dt>
            </div>
          </div>
        );
      })}
    </dl>
  );
}
