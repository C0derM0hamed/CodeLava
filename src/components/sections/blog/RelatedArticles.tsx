import { VolcanicHeading, VolcanicPillCta } from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { Article } from "@/server/queries/types";
import { ArticleCard } from "./ArticleCard";

export interface RelatedArticlesProps {
  locale: AppLocale;
  title: string;
  kicker?: string;
  allArticlesLabel: string;
  articles: Article[];
}

export function RelatedArticles({
  locale,
  title,
  kicker,
  allArticlesLabel,
  articles,
}: RelatedArticlesProps) {
  if (articles.length === 0) return null;

  const fmtIdx = (n: number) =>
    formatNumber(n, locale, { minimumIntegerDigits: 2, useGrouping: false });

  return (
    <section
      aria-labelledby="related-articles-title"
      className="hs-band hs-band--pearl hs-band--seam-top"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={kicker}
            title={title}
            titleId="related-articles-title"
            className="max-w-2xl"
          />
          <div className="shrink-0">
            <VolcanicPillCta href="/blog" label={allArticlesLabel} variant="obsidian" />
          </div>
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, idx) => (
            <Reveal
              as="li"
              mode="block"
              delay={idx * 75}
              key={article.id}
              className="flex min-w-0"
            >
              <ArticleCard
                article={article}
                indexLabel={fmtIdx(idx + 1)}
                className="w-full"
              />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
