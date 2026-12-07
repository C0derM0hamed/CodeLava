import { Layers } from "lucide-react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { Service } from "@/server/queries/types";
import {
  ServiceDisciplineGlyph,
  ServiceLavaFissure,
  ServiceSilkContour,
} from "./ServicesPrimitives";
import "./services.css";

type TileService = Pick<Service, "id" | "slug" | "title" | "tagline" | "summary" | "icon"> & {
  projectCount?: number;
};

/**
 * Volcanic Magma Service Tiles (cohesive with HomeServices cards):
 * Rounded glassy porcelain tiles with silk contour wave, peach icon tile, project badge,
 * numbered index hairline, and glowing round arrow — with Card 01 featured in deep
 * obsidian lava and seamless hover/focus transition into the volcanic dark finish.
 */
export function ServiceTiles({
  services,
  actionLabel,
  projectsBadge,
  featuredFirst = false,
  columns = 3,
  locale,
  animated = true,
  className,
}: {
  services: TileService[];
  actionLabel: string;
  projectsBadge?: (count: number) => string;
  featuredFirst?: boolean;
  columns?: 2 | 3;
  locale?: AppLocale;
  animated?: boolean;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "svc-tiles-grid",
        columns === 3 && "svc-tiles-grid--3",
        className,
      )}
    >
      {services.map((service, index) => {
        const featured = featuredFirst && index === 0;
        const count = service.projectCount ?? 0;
        const ordinal = locale
          ? formatNumber(index + 1, locale, {
              minimumIntegerDigits: 2,
              useGrouping: false,
              arabicIndic: false,
            })
          : String(index + 1).padStart(2, "0");

        const card = (
          <Link
            href={`/services/${service.slug}`}
            data-cursor="pointer"
            aria-label={`${service.title} — ${actionLabel}`}
            className={cn(
              "svc-tile-card group",
              featured && "svc-tile-card--featured",
            )}
          >
            <ServiceSilkContour className="svc-tile-card__light-wave" />
            <ServiceLavaFissure photo className="svc-tile-card__lava-art" />

            {/* Top Row: Icon tile + Projects badge */}
            <div className="relative z-10 flex items-center justify-between gap-3">
              <span aria-hidden="true" className="svc-tile-card__icon">
                <ServiceDisciplineGlyph
                  slug={service.slug}
                  iconName={service.icon}
                  size={26}
                />
              </span>

              {count > 0 && projectsBadge ? (
                <span className="svc-tile-card__badge">
                  <Layers size={13} strokeWidth={2} aria-hidden="true" />
                  <span>{projectsBadge(count)}</span>
                </span>
              ) : null}
            </div>

            {/* Body: Title + Tagline */}
            <div className="relative z-10 mt-5 flex flex-col gap-1.5">
              <h3 className="svc-tile-card__title">{service.title}</h3>
              {service.tagline || service.summary ? (
                <p className="svc-tile-card__desc line-clamp-2">
                  {service.tagline || service.summary}
                </p>
              ) : null}
            </div>

            {/* Bottom Row: Index + Rule + Circular Arrow */}
            <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-6">
              <span aria-hidden="true" className="svc-card-index-wrap">
                <span dir="ltr" className="svc-card-index">
                  {ordinal}
                </span>
                <span className="svc-card-rule" />
              </span>

              <span aria-hidden="true" className="svc-tile-card__arrow">
                <ArrowRightIcon
                  size={16}
                  strokeWidth={1.85}
                  className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                />
              </span>
            </div>
          </Link>
        );

        return animated ? (
          <Reveal as="li" mode="block" delay={Math.min(index, 5) * 65} key={service.id} className="min-w-0">
            {card}
          </Reveal>
        ) : (
          <li key={service.id} className="min-w-0">
            {card}
          </li>
        );
      })}
    </ul>
  );
}
