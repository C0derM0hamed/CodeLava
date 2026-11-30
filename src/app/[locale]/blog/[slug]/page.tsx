import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import {
  ArticleBody,
  ArticleHeader,
  ReadingProgress,
  RelatedArticles,
} from "@/components/sections/blog";
import { routing, type AppLocale } from "@/i18n/routing";
import { formatDate } from "@/lib/i18n-content";
import { blogPostingJsonLd, breadcrumbListJsonLd, JsonLd } from "@/lib/jsonld";
import { absoluteUrl, buildMetadata, localizedPath } from "@/lib/seo";
import { getAllSlugs, getArticleBySlug } from "@/server/queries";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/blog/blog.css";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  try {
    const { articles } = await getAllSlugs();
    return articles.map(({ slug }) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const article = await getArticleBySlug(slug, locale);
  if (!article) return {};
  const image = article.seo.image ?? article.cover;
  return buildMetadata({
    locale,
    path: `/blog/${article.slug}`,
    title: article.seo.title ?? article.title,
    description: article.seo.description ?? (article.excerpt || undefined),
    image: image
      ? { url: image.url, alt: image.alt || article.title, width: image.width, height: image.height }
      : null,
    noindex: article.seo.noindex,
    canonical: article.seo.canonical,
    type: "article",
  });
}

/**
 * Article Detail — Volcanic Magma Editorial Reading Experience:
 * 1. Reading progress volcanic gradient bar
 * 2. Dark volcanic hero with breadcrumbs, topic tags, two-tone H1, author/reading meta & obsidian cover stage
 * 3. Warm ivory editorial body: comfortable EN/AR prose, sticky TOC + Share + Studio CTA rail, and obsidian Author Card
 * 4. Warm pearl band: related insights 3-card grid
 * Shared CtaBanner renders directly below <main> via SiteFooter.
 */
export default async function ArticlePage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale: AppLocale = rawLocale;
  setRequestLocale(locale);

  const [article, t, tNav, tA11y, draft] = await Promise.all([
    getArticleBySlug(slug, locale),
    getTranslations({ locale, namespace: "blog" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "a11y" }),
    draftMode(),
  ]);
  if (!article) notFound();

  const path = localizedPath(locale, `/blog/${article.slug}`);
  const image = article.seo.image ?? article.cover;
  const showUpdated =
    article.publishedAt && article.updatedAt.slice(0, 10) !== article.publishedAt.slice(0, 10);
  const updatedLabel = showUpdated
    ? t("updated", { date: formatDate(article.updatedAt, locale) })
    : undefined;

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#fbf9f7] text-[#151c2c]">
      <JsonLd
        data={blogPostingJsonLd({
          title: article.seo.title ?? article.title,
          description: article.seo.description ?? (article.excerpt || undefined),
          url: path,
          language: locale,
          image: image?.url,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          author: article.author?.name,
        })}
      />
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tNav("blog"), url: localizedPath(locale, "/blog") },
          { name: article.title, url: path },
        ])}
      />

      <ReadingProgress targetId="article-body" />

      <article>
        <ArticleHeader
          article={article}
          isDraft={draft.isEnabled}
          updatedLabel={updatedLabel}
          labels={{
            home: tNav("home"),
            blog: tNav("blog"),
            back: t("backToBlog"),
            breadcrumbs: tA11y("breadcrumbs"),
            draft: t("draftPreview"),
          }}
        />
        <ArticleBody
          html={article.bodyHtml}
          toc={article.toc}
          tocLabel={t("tableOfContents")}
          tags={article.tags}
          tagsLabel={t("articleTopicsLabel")}
          author={article.author}
          authorLabels={{
            writtenBy: t("writtenBy"),
            aboutTeam: t("authorAboutLink"),
            socialLabelTemplate: t.raw("authorSocialLabel") as string,
          }}
          sidebarCta={{
            eyebrow: t("sidebarCtaEyebrow"),
            title: t("sidebarCtaTitle"),
            body: t("sidebarCtaBody"),
            buttonLabel: t("sidebarCtaButton"),
          }}
          updatedLabel={updatedLabel}
          share={{
            url: absoluteUrl(path),
            title: article.title,
            labels: {
              share: t("share"),
              copy: t("copyLink"),
              copied: t("linkCopied"),
              openInNewTab: tA11y("openInNewTab"),
            },
          }}
        />
      </article>

      <RelatedArticles
        locale={locale}
        title={t("relatedHeading")}
        kicker={t("relatedEyebrow")}
        allArticlesLabel={t("allArticlesCta")}
        articles={article.related}
      />
    </main>
  );
}
