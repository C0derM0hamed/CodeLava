import { useLocale, useTranslations } from "next-intl";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/experience/fx/Reveal";
import { ArticleCover } from "@/components/sections/blog/ArticleCover";
import { ArticleMeta } from "@/components/sections/blog/ArticleCard";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { Article } from "@/server/queries/types";
import { SilkContourArt, VolcanicHeading, VolcanicPillCta } from "./HomePrimitives";
import "./home-sections.css";

function LeadInsightCard({
  article,
  featuredLabel,
  indexLabel,
}: {
  article: Article;
  featuredLabel: string;
  indexLabel: string;
}) {
  const category = article.tags[0];
  return (
    <article className="hs-insights-card group">
      <SilkContourArt className="opacity-75" />

      <div className="relative z-10 p-3 pb-0 sm:p-4 sm:pb-0">
        <div className="relative overflow-hidden rounded-[18px]">
          <ArticleCover
            cover={article.cover}
            title={article.title}
            sizes="(max-width: 1024px) 92vw, 760px"
            className="rounded-[18px]"
          />
          <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/16 bg-[#130d10]/80 px-3 py-1 text-xs font-semibold text-[#ffe8d4] backdrop-blur-md">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a1f]" />
              <span>{category ?? featuredLabel}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col gap-3.5 p-5 sm:p-7">
        <ArticleMeta article={article} />

        <h3 className="font-display text-xl font-bold leading-snug tracking-tight text-[#151c2c] rtl:tracking-normal sm:text-2xl">
          <Link
            href={`/blog/${article.slug}`}
            data-cursor="view"
            className="transition-colors duration-200 group-hover:text-[#c94a07] after:absolute after:inset-0 after:content-['']"
          >
            {article.title}
          </Link>
        </h3>

        {article.excerpt ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-[#4f5668] sm:text-[0.95rem]">
            {article.excerpt}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#151c2c]/8 pt-4">
          <span aria-hidden="true" className="hs-card-index-wrap">
            <span dir="ltr" className="hs-card-index">
              {indexLabel}
            </span>
            <span className="hs-card-rule" />
          </span>

          <span aria-hidden="true" className="hs-round-arrow">
            <ArrowRightIcon
              size={15}
              strokeWidth={1.9}
              className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </article>
  );
}

function CompanionInsightCard({ article, indexLabel }: { article: Article; indexLabel: string }) {
  const category = article.tags[0];
  return (
    <article className="hs-insights-card hs-insights-card--horizontal group">
      <SilkContourArt className="opacity-65" />

      <div className="relative z-10 shrink-0 p-3 pb-0 sm:w-[42%] sm:p-3.5 sm:pe-0">
        <div className="relative h-full min-h-[11rem] overflow-hidden rounded-[16px]">
          <ArticleCover
            cover={article.cover}
            title={article.title}
            sizes="(max-width: 640px) 92vw, 300px"
            className="h-full rounded-[16px] sm:aspect-auto"
          />
        </div>
      </div>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col gap-2.5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {category ? (
            <span className="inline-flex items-center rounded-full border border-[#f26c16]/25 bg-[#fff5ed] px-2.5 py-0.5 text-[0.72rem] font-semibold text-[#c94a07]">
              {category}
            </span>
          ) : null}
          <ArticleMeta article={article} className="text-[0.72rem]" />
        </div>

        <h3 className="font-display text-lg font-bold leading-snug tracking-tight text-[#151c2c] rtl:tracking-normal">
          <Link
            href={`/blog/${article.slug}`}
            data-cursor="view"
            className="transition-colors duration-200 group-hover:text-[#c94a07] after:absolute after:inset-0 after:content-['']"
          >
            {article.title}
          </Link>
        </h3>

        {article.excerpt ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-[#52596a]">{article.excerpt}</p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#151c2c]/8 pt-3.5">
          <span aria-hidden="true" className="hs-card-index-wrap">
            <span dir="ltr" className="hs-card-index">
              {indexLabel}
            </span>
            <span className="hs-card-rule" />
          </span>

          <span aria-hidden="true" className="hs-round-arrow !size-9">
            <ArrowRightIcon
              size={14}
              strokeWidth={1.9}
              className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </article>
  );
}

/**
 * Editorial Insights showcase:
 * asymmetric magazine spread (featured lead spread + 2 crisp horizontal companion stories)
 * with porcelain cards, warm silk contours, localized numbered footers, and glowing orange arrows.
 */
export function HomeInsights({
  eyebrow,
  title,
  description,
  exploreLabel,
  articles,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  exploreLabel: string;
  articles: Article[];
}) {
  const locale = useLocale() as AppLocale;
  const tBlog = useTranslations("blog");
  const latest = articles.slice(0, 3);
  if (latest.length === 0) return null;

  const [lead, ...rest] = latest;
  const fmtIndex = (n: number) => formatNumber(n, locale, { minimumIntegerDigits: 2, useGrouping: false, arabicIndic: false });

  return (
    <section aria-labelledby="home-insights-title" className="hs-band hs-band--pearl">
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        {/* Split Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="home-insights-title"
            className="max-w-2xl"
          />
          <div className="shrink-0">
            <VolcanicPillCta href="/blog" label={exploreLabel} variant="obsidian" />
          </div>
        </div>

        {/* Magazine Spread */}
        {rest.length === 0 ? (
          <Reveal mode="block" className="max-w-3xl">
            <LeadInsightCard article={lead} featuredLabel={tBlog("featured")} indexLabel={fmtIndex(1)} />
          </Reveal>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            <Reveal mode="block" className="flex min-w-0 lg:col-span-5 xl:col-span-5">
              <div className="w-full">
                <LeadInsightCard article={lead} featuredLabel={tBlog("featured")} indexLabel={fmtIndex(1)} />
              </div>
            </Reveal>

            <div className="grid min-w-0 gap-6 lg:col-span-7 xl:col-span-7">
              {rest.map((article, i) => (
                <Reveal mode="block" delay={(i + 1) * 90} key={article.id} className="flex min-w-0">
                  <div className="w-full">
                    <CompanionInsightCard article={article} indexLabel={fmtIndex(i + 2)} />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
