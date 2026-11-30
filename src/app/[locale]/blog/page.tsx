import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  ArticleCard,
  BlogEmpty,
  BlogHero,
  BlogNewsletter,
  BlogPagination,
  BlogTopicFilter,
  FeaturedArticle,
} from "@/components/sections/blog";
import { VolcanicHeading } from "@/components/sections/home/HomePrimitives";
import { sectionRegistry } from "@/content/sections";
import { Reveal } from "@/experience/fx/Reveal";
import { routing, type AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { breadcrumbListJsonLd, JsonLd } from "@/lib/jsonld";
import { buildMetadata, localizedPath } from "@/lib/seo";
import { getArticles, getPageMeta, getPageSections } from "@/server/queries";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/blog/blog.css";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tag?: string | string[]; page?: string | string[] }>;
};

const PAGE_SIZE = 10;
const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [t, pageMeta, sections] = await Promise.all([
    getTranslations({ locale, namespace: "blog" }),
    getPageMeta("blog", locale),
    getPageSections("blog", locale),
  ]);
  const hero = sections.find((s) => s.sectionKey === "hero")?.content;
  return buildMetadata({
    locale,
    path: "/blog",
    title: pageMeta?.title ?? t("title"),
    description: pageMeta?.description ?? hero?.description ?? t("heroDescription"),
    image: pageMeta?.image ?? null,
    noindex: pageMeta?.noindex,
    canonical: pageMeta?.canonical,
  });
}

/**
 * Blog Index — Volcanic Magma Editorial Architecture (alternating dark/light):
 * 1. Dark volcanic hero with glowing bracket, two-tone display H1 & obsidian editorial desk
 * 2. Warm pearl band: topic filter console + monumental featured article spotlight
 * 3. Warm ivory band: editorial article grid with numbered cards & pagination
 * 4. Dark volcanic obsidian wave band: monthly engineering dispatch newsletter & CTA
 * Shared CtaBanner renders directly below <main> via SiteFooter.
 */
export default async function BlogPage({ params, searchParams }: Props) {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale: AppLocale = rawLocale;
  setRequestLocale(locale);

  const query = await searchParams;
  const tag = first(query.tag);
  const requestedPage = Number.parseInt(first(query.page), 10);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [t, tNav, tCommon, tA11y, sections, everything, current] = await Promise.all([
    getTranslations({ locale, namespace: "blog" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "a11y" }),
    getPageSections("blog", locale),
    getArticles({ pageSize: 100 }, locale),
    getArticles({ tag: tag || undefined, page, pageSize: PAGE_SIZE }, locale),
  ]);

  const hero = sections.find((s) => s.sectionKey === "hero")?.content;
  const heroDefaults = sectionRegistry.blog.hero.defaults;
  const customHeroTitle =
    hero?.title && hero.title !== heroDefaults.title[locale] ? hero.title : undefined;
  const customHeroDescription =
    hero?.description && hero.description !== heroDefaults.description[locale]
      ? hero.description
      : undefined;

  const fmt = (value: number) => formatNumber(value, locale, { useGrouping: false });
  const fmtIdx = (value: number) =>
    formatNumber(value, locale, { minimumIntegerDigits: 2, useGrouping: false });

  const tagCounts = new Map<string, number>();
  for (const article of everything.items) {
    for (const name of new Set(article.tags)) {
      tagCounts.set(name, (tagCounts.get(name) ?? 0) + 1);
    }
  }
  const tags = [...tagCounts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], locale));

  const readingTimes = everything.items
    .map((a) => a.readingMinutes)
    .filter((m): m is number => typeof m === "number" && m > 0);
  const avgMinutes =
    readingTimes.length > 0
      ? Math.max(1, Math.round(readingTimes.reduce((sum, n) => sum + n, 0) / readingTimes.length))
      : undefined;

  const hrefFor = (nextPage: number) => {
    const params = new URLSearchParams();
    if (tag) params.set("tag", tag);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : "/blog";
  };

  const hasArticles = everything.total > 0;
  const lead =
    !tag && page === 1
      ? (current.items.find((a) => a.featured) ?? current.items[0])
      : undefined;
  const grid = current.items.filter((a) => a.id !== lead?.id);

  const showingText = t("showingCount", {
    shown: fmt(current.items.length),
    total: fmt(everything.total),
  });

  const publishedBadge = hasArticles
    ? t("heroPublishedBadge", { count: everything.total, formatted: fmt(everything.total) })
    : undefined;

  const newsletterTopBg =
    !hasArticles || current.items.length === 0 || grid.length === 0 ? "#f7f3f1" : "#fbf9f7";

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#f7f3f1] text-[#151c2c]">
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tNav("blog"), url: localizedPath(locale, "/blog") },
        ])}
      />

      {/* 1. DARK VOLCANIC HERO */}
      <BlogHero
        eyebrow={hero?.eyebrow || t("heroEyebrow")}
        title={customHeroTitle || t("heroTitle")}
        description={customHeroDescription || t("heroDescription")}
        badgeTag={t("heroBadgeTag")}
        publishedBadge={publishedBadge}
        primaryCta={{
          href: hasArticles ? "#blog-featured" : "/quote",
          label: hasArticles ? t("heroPrimaryCta") : tCommon("discussProject"),
        }}
        secondaryCta={{
          href: "/quote",
          label: t("heroSecondaryCta"),
        }}
        highlights={{
          architecture: t("heroHighlights.architecture"),
          bilingual: t("heroHighlights.bilingual"),
          ai: t("heroHighlights.ai"),
        }}
        stats={
          hasArticles
            ? {
                articleCount: fmtIdx(everything.total),
                articleLabel: t("statsArticles"),
                topicCount: fmtIdx(tags.length),
                topicLabel: t("statsTopics"),
                avgMinutes: avgMinutes ? t("minutesShort", { formatted: fmt(avgMinutes) }) : undefined,
                avgMinutesLabel: avgMinutes ? t("statsMinutes") : undefined,
                topTopicsLabel: t("topTopicsLabel"),
                topTopics: tags.slice(0, 5).map(([name]) => ({
                  name,
                  href: `/blog?tag=${encodeURIComponent(name)}`,
                })),
              }
            : undefined
        }
      />

      {!hasArticles ? (
        <section className="hs-band hs-band--pearl">
          <div className="container-lava">
            <BlogEmpty
              title={t("empty")}
              lead={t("emptyLead")}
              primary={{ href: "/quote", label: tCommon("discussProject") }}
              secondary={{ href: "/work", label: tNav("work") }}
            />
          </div>
        </section>
      ) : (
        <>
          {/* 2. WARM PEARL — TOPIC FILTER CONSOLE & FEATURED SPOTLIGHT */}
          <section
            id="blog-featured"
            className="hs-band hs-band--pearl scroll-mt-[calc(var(--header-h)+1rem)] !pt-8 sm:!pt-12"
          >
            <div className="container-lava relative z-10 space-y-12 sm:space-y-14">
              {tags.length > 0 ? (
                <BlogTopicFilter
                  ariaLabel={t("filterByTopic")}
                  topicLabel={t("topicLabel")}
                  showingText={showingText}
                  clearLabel={tCommon("clearFilters")}
                  value={tag}
                  options={[
                    {
                      value: "",
                      label: t("allTopics"),
                      count: fmt(everything.total),
                      href: "/blog",
                    },
                    ...tags.map(([name, count]) => ({
                      value: name,
                      label: name,
                      count: fmt(count),
                      href: `/blog?tag=${encodeURIComponent(name)}`,
                    })),
                  ]}
                />
              ) : null}

              {current.items.length === 0 ? (
                <BlogEmpty
                  title={t("noResults")}
                  primary={{ href: "/blog", label: tCommon("clearFilters") }}
                />
              ) : lead ? (
                <div className="space-y-8 sm:space-y-10">
                  <VolcanicHeading
                    eyebrow={t("featuredEyebrow")}
                    title={t("featuredHeading")}
                    titleId="blog-featured-title"
                  />
                  <FeaturedArticle article={lead} indexLabel={fmtIdx(1)} />
                </div>
              ) : null}
            </div>
          </section>

          {/* 3. WARM IVORY — EDITORIAL ARTICLE GRID */}
          {grid.length > 0 ? (
            <section
              id="blog-archive"
              aria-labelledby="blog-archive-title"
              className="hs-band hs-band--ivory hs-band--seam-top scroll-mt-[calc(var(--header-h)+1rem)]"
            >
              <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
                <VolcanicHeading
                  eyebrow={tag ? tag : t("archiveEyebrow")}
                  title={tag ? t("archiveFilteredHeading", { topic: tag }) : t("archiveHeading")}
                  titleId="blog-archive-title"
                />

                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                  {grid.map((article, idx) => (
                    <Reveal
                      as="li"
                      mode="block"
                      delay={(idx % 3) * 70}
                      key={article.id}
                      className="flex min-w-0"
                    >
                      <ArticleCard
                        article={article}
                        indexLabel={fmtIdx((lead ? 2 : 1) + idx)}
                        className="w-full"
                      />
                    </Reveal>
                  ))}
                </ul>

                <BlogPagination
                  page={current.page}
                  pageCount={current.pageCount}
                  label={tA11y("pagination")}
                  status={t("page", { page: fmt(current.page), total: fmt(current.pageCount) })}
                  previousLabel={tCommon("previous")}
                  nextLabel={tCommon("next")}
                  hrefFor={hrefFor}
                />
              </div>
            </section>
          ) : null}
        </>
      )}

      {/* 4. DARK VOLCANIC OBSIDIAN WAVE BAND — NEWSLETTER / MONTHLY DISPATCH */}
      <BlogNewsletter
        eyebrow={t("newsletterEyebrow")}
        title={t("newsletterTitle")}
        description={t("newsletterDescription")}
        badgeTag={t("heroBadgeTag")}
        emailLabel={t("newsletterEmailLabel")}
        emailPlaceholder={t("newsletterEmailPlaceholder")}
        submitLabel={t("newsletterSubmit")}
        successTitle={t("newsletterSuccessTitle")}
        successBodyTemplate={t.raw("newsletterSuccessBody") as string}
        invalidEmailLabel={t("newsletterInvalidEmail")}
        orQuoteLabel={t("newsletterOrQuote")}
        quoteLinkLabel={t("newsletterQuoteLink")}
        promises={[
          t("newsletterPromises.cadence"),
          t("newsletterPromises.bilingual"),
          t("newsletterPromises.practical"),
        ]}
        topOuterBg={newsletterTopBg}
        bottomOuterBg="#f6f5f3"
      />
    </main>
  );
}
