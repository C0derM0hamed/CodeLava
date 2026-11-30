import Image from "next/image";
import { CalendarDays, Clock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  CodeEmblemTag,
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicPillCta,
} from "@/components/sections/home/HomePrimitives";
import { initials } from "@/components/sections/home/utils";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatDate, formatNumber } from "@/lib/i18n-content";
import type { Article } from "@/server/queries/types";
import { ArticleCover } from "./ArticleCover";

export function ArticleMeta({
  article,
  tone = "light",
  className,
}: {
  article: Pick<Article, "publishedAt" | "readingMinutes">;
  tone?: "light" | "dark";
  className?: string;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("blog");
  const isDark = tone === "dark";
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs",
        isDark ? "text-[#dfd5ce]/82" : "text-[#636a7b]",
        className,
      )}
    >
      {article.publishedAt ? (
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays
            aria-hidden="true"
            className={cn("size-3.5", isDark ? "text-[#ff9638]" : "text-[#e45500]/80")}
          />
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
        </span>
      ) : null}
      {article.readingMinutes ? (
        <span className="inline-flex items-center gap-1.5">
          <Clock
            aria-hidden="true"
            className={cn("size-3.5", isDark ? "text-[#ff9638]" : "text-[#e45500]/80")}
          />
          {t("readingTime", {
            minutes: article.readingMinutes,
            formatted: formatNumber(article.readingMinutes, locale, { useGrouping: false }),
          })}
        </span>
      ) : null}
    </p>
  );
}

/** Compact author avatar + name strip used inside article cards & featured spread. */
function AuthorMini({
  author,
  tone = "light",
}: {
  author: NonNullable<Article["author"]>;
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        className={cn(
          "relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border font-display text-[11px] font-bold",
          isDark
            ? "border-[#ff8a24]/45 bg-[#261610] text-[#ffb673]"
            : "border-[#f26c16]/30 bg-[#fff3e8] text-[#c94a07]",
        )}
      >
        {author.photo ? (
          <Image
            src={author.photo.url}
            alt={author.photo.alt || author.name}
            fill
            sizes="36px"
            className="object-cover object-top"
          />
        ) : (
          <span aria-hidden="true">{initials(author.name)}</span>
        )}
      </span>
      <div className="min-w-0 leading-tight">
        <span
          className={cn(
            "block truncate text-xs font-semibold",
            isDark ? "text-white" : "text-[#151c2c]",
          )}
        >
          {author.name}
        </span>
        {author.role ? (
          <span
            className={cn(
              "block truncate text-[11px]",
              isDark ? "text-[#d4c8c0]/80" : "text-[#6b7080]",
            )}
          >
            {author.role}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Volcanic Editorial Article Card:
 * Warm porcelain surface with silk contours, framed 16:10 cover with floating </> topic badge,
 * date/reading metadata, bold display title, author byline, and numbered hairline + circular arrow footer.
 */
export function ArticleCard({
  article,
  indexLabel,
  className,
}: {
  article: Article;
  indexLabel?: string;
  className?: string;
}) {
  const category = article.tags[0];
  const extraTag = article.tags[1];

  return (
    <article className={cn("blg-card group", className)}>
      <SilkContourArt className="opacity-85" />

      <div className="relative z-10 p-3 pb-0">
        <div className="blg-card__media">
          <ArticleCover
            cover={article.cover}
            title={article.title}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 410px"
            className="rounded-[16px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100a0e]/60 via-transparent to-[#100a0e]/22"
          />
          {category ? (
            <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
              <CodeEmblemTag label={category} />
            </div>
          ) : null}
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col gap-3.5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ArticleMeta article={article} />
          {extraTag ? (
            <span className="rounded-full border border-[#151c2c]/10 bg-[#f7f2ee] px-2.5 py-0.5 text-[11px] font-medium text-[#52596a]">
              {extraTag}
            </span>
          ) : null}
        </div>

        <h3 className="font-display text-[1.22rem] leading-snug font-bold tracking-[-0.015em] text-[#151c2c] rtl:leading-[1.42] rtl:tracking-normal">
          <Link
            href={`/blog/${article.slug}`}
            data-cursor="view"
            className="transition-colors duration-200 group-hover:text-[#d44d00] after:absolute after:inset-0 after:content-['']"
          >
            {article.title}
          </Link>
        </h3>

        {article.excerpt ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-[#4f5668] rtl:leading-[1.82]">
            {article.excerpt}
          </p>
        ) : null}

        {article.author ? (
          <div className="pt-1">
            <AuthorMini author={article.author} />
          </div>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#151c2c]/8 pt-4">
          {indexLabel ? (
            <span aria-hidden="true" className="hs-card-index-wrap">
              <span dir="ltr" className="hs-card-index">
                {indexLabel}
              </span>
              <span className="hs-card-rule" />
            </span>
          ) : (
            <span aria-hidden="true" className="hs-card-rule" />
          )}

          <span aria-hidden="true" className="hs-round-arrow">
            <ArrowRightIcon
              size={15}
              strokeWidth={2}
              className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </article>
  );
}

/**
 * Flagship Featured Article Spread:
 * Monumental 2-panel volcanic magazine spread matching WorkFeaturedSpotlight / HomeFeaturedProject:
 * framed obsidian studio media stage + deep obsidian editorial brief with molten fissure art and lava CTA.
 */
export function FeaturedArticle({
  article,
  indexLabel,
}: {
  article: Article;
  indexLabel?: string;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("blog");
  const category = article.tags[0];
  const extraTags = article.tags.slice(1, 4);
  const href = `/blog/${article.slug}`;
  const cardIdx =
    indexLabel ?? formatNumber(1, locale, { minimumIntegerDigits: 2, useGrouping: false });

  return (
    <article className="hs-work-showcase">
      {/* Start: Framed Obsidian Media Stage */}
      <Reveal mode="block" className="hs-work-stage">
        <Link
          href={href}
          data-cursor="view"
          aria-label={`${article.title} — ${t("readArticle")}`}
          className="hs-work-frame group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
        >
          <div className="hs-work-chrome">
            <div className="flex min-w-0 items-center gap-2.5">
              <span aria-hidden="true" className="hs-work-dots">
                <span className="hs-work-dot hs-work-dot--hot" />
                <span className="hs-work-dot" />
                <span className="hs-work-dot" />
              </span>
              {article.publishedAt ? (
                <time
                  dateTime={article.publishedAt}
                  className="truncate font-mono text-[0.72rem] text-white/65"
                >
                  {formatDate(article.publishedAt, locale)}
                </time>
              ) : null}
            </div>

            <CodeEmblemTag label={category ?? t("featured")} className="shrink-0" />
          </div>

          <div className="hs-work-media">
            <ArticleCover
              cover={article.cover}
              title={article.title}
              sizes="(max-width: 1023px) 92vw, 820px"
              priority
              className="h-full rounded-[18px] lg:aspect-auto"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100a0e]/78 via-transparent to-[#100a0e]/24"
            />

            {/* Top Featured Badge */}
            <div className="pointer-events-none absolute start-3.5 top-3.5 z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/48 bg-[#160e0d]/84 px-3 py-1 text-[0.72rem] font-semibold text-[#ffe8d4] backdrop-blur-md">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]"
                />
                <span>{t("featured")}</span>
              </span>
            </div>

            {/* Bottom Glass Author & Action Ribbon */}
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-white/14 bg-[#120c10]/84 px-4 py-2.5 backdrop-blur-md">
              {article.author ? (
                <AuthorMini author={article.author} tone="dark" />
              ) : (
                <span className="truncate text-xs font-semibold text-white/90">
                  {article.title}
                </span>
              )}

              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] text-white shadow-[0_0_14px_rgba(255,114,20,0.65)] transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-108">
                <ArrowRightIcon size={14} strokeWidth={2.2} />
              </span>
            </div>
          </div>
        </Link>
      </Reveal>

      {/* End: Deep Obsidian Editorial Brief */}
      <Reveal mode="block" delay={80} className="flex">
        <div className="hs-work-brief w-full">
          <VolcanicFissureArt className="opacity-85" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <span aria-hidden="true" className="hs-card-index-wrap">
              <span dir="ltr" className="hs-card-index !text-[#ff922e]">
                {cardIdx}
              </span>
              <span className="hs-card-rule !bg-[linear-gradient(90deg,rgba(255,138,36,0.75),rgba(255,138,36,0.1))] rtl:!bg-[linear-gradient(270deg,rgba(255,138,36,0.75),rgba(255,138,36,0.1))]" />
            </span>

            {article.readingMinutes ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/38 bg-[#3a1d0f]/75 px-3 py-1 font-mono text-[0.72rem] font-semibold text-[#ffe6d2]">
                <Clock aria-hidden="true" className="size-3 text-[#ff9638]" />
                <span>
                  {t("readingTime", {
                    minutes: article.readingMinutes,
                    formatted: formatNumber(article.readingMinutes, locale, {
                      useGrouping: false,
                    }),
                  })}
                </span>
              </span>
            ) : null}
          </div>

          <div className="relative z-10 space-y-3">
            {category ? (
              <p className="text-xs font-semibold tracking-[0.14em] text-[#ff9b3d] uppercase rtl:tracking-normal rtl:normal-case">
                {category}
              </p>
            ) : null}

            <h3 className="font-display text-2xl font-bold leading-snug tracking-tight text-white rtl:leading-[1.38] rtl:tracking-normal sm:text-[1.7rem]">
              <Link
                href={href}
                data-cursor="view"
                className="transition-colors duration-200 hover:text-[#ff9b3d]"
              >
                {article.title}
              </Link>
            </h3>

            {article.excerpt ? (
              <p className="text-sm leading-relaxed text-[#dfd5ce]/85 rtl:leading-[1.88] sm:text-[0.96rem]">
                {article.excerpt}
              </p>
            ) : null}
          </div>

          {extraTags.length > 0 ? (
            <ul className="relative z-10 flex flex-wrap gap-2">
              {extraTags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                    data-cursor="pointer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.06] px-3 py-1 text-xs font-medium text-[#f5ece6] backdrop-blur-sm transition-colors hover:border-[#ff8a24]/55 hover:bg-[#ff7a14]/18 hover:text-white"
                  >
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a1f]" />
                    <span>{tag}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <ArticleMeta article={article} tone="dark" />
            <VolcanicPillCta href={href} label={t("readArticle")} variant="lava" />
          </div>
        </div>
      </Reveal>
    </article>
  );
}
