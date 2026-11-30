import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { VolcanicHeading } from "@/components/sections/home/HomePrimitives";
import { serviceDisciplines } from "@/components/sections/services/disciplines";
import {
  resolveTechnologyBrand,
  TechnologiesHero,
  TechnologiesServicesMap,
  TechnologiesWhy,
  TechnologyExplorer,
  type ServiceStackMappingItem,
  type TechPrincipleIconKey,
  type TechPrincipleItem,
} from "@/components/sections/technologies";
import { sectionRegistry } from "@/content/sections";
import { routing, type AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { breadcrumbListJsonLd, JsonLd } from "@/lib/jsonld";
import { buildMetadata, localizedPath } from "@/lib/seo";
import { getPageMeta, getPageSections, getServices, getTechnologies } from "@/server/queries";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/technologies/technologies.css";

type Props = { params: Promise<{ locale: string }> };

const CATEGORY_ORDER = [
  "frontend",
  "backend",
  "mobile",
  "ai",
  "cloud",
  "database",
  "design",
  "other",
] as const;

const PRINCIPLE_KEYS: TechPrincipleIconKey[] = [
  "longevity",
  "typesafety",
  "bilingual",
  "resilience",
  "ai",
  "ownership",
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [t, pageMeta, sections] = await Promise.all([
    getTranslations({ locale, namespace: "technologies" }),
    getPageMeta("technologies", locale),
    getPageSections("technologies", locale),
  ]);
  const hero = sections.find((s) => s.sectionKey === "hero")?.content;
  return buildMetadata({
    locale,
    path: "/technologies",
    title: pageMeta?.title ?? t("title"),
    description: pageMeta?.description ?? hero?.description ?? t("heroDescription"),
    image: pageMeta?.image ?? null,
    noindex: pageMeta?.noindex,
    canonical: pageMeta?.canonical,
  });
}

/**
 * Technologies Page — Volcanic Magma Editorial Architecture (alternating dark/light):
 * 1. Dark volcanic hero with glowing bracket, two-tone display H1 & obsidian stack console
 * 2. Warm pearl band: interactive filterable stack matrix grouped by architectural layer
 * 3. Dark volcanic obsidian wave band: 6 why-this-stack engineering principles + commitments
 * 4. Warm ivory band (footer-blended): tech-to-services mapping connecting stack to service lines
 * Shared CtaBanner renders directly below <main> via SiteFooter.
 */
export default async function TechnologiesPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale: AppLocale = rawLocale;
  setRequestLocale(locale);

  const [t, tNav, tCommon, sections, technologies, services] = await Promise.all([
    getTranslations({ locale, namespace: "technologies" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    getPageSections("technologies", locale),
    getTechnologies({}, locale),
    getServices(locale),
  ]);

  const section = (key: string) => sections.find((s) => s.sectionKey === key)?.content;
  const hero = section("hero");
  const intro = section("intro");
  const cta = section("cta");

  const heroDefaults = sectionRegistry.technologies.hero.defaults;
  const introDefaults = sectionRegistry.technologies.intro.defaults;

  const customHeroTitle =
    hero?.title && hero.title !== heroDefaults.title[locale] ? hero.title : undefined;
  const customHeroDescription =
    hero?.description && hero.description !== heroDefaults.description[locale]
      ? hero.description
      : undefined;
  const customIntroTitle =
    intro?.title && intro.title !== introDefaults.title[locale] ? intro.title : undefined;
  const customIntroDescription =
    intro?.description && intro.description !== introDefaults.description[locale]
      ? intro.description
      : undefined;

  const fmt = (value: number) => formatNumber(value, locale, { useGrouping: false });
  const fmtOrdinal = (value: number) =>
    formatNumber(value, locale, { minimumIntegerDigits: 2, useGrouping: false });

  const categoryLabels = Object.fromEntries(
    CATEGORY_ORDER.map((key) => [key, t(key)]),
  );
  const categorySummaries = Object.fromEntries(
    CATEGORY_ORDER.map((key) => [key, t(`matrix.categories.${key}`)]),
  );

  const byCategory = new Map<string, typeof technologies>();
  for (const tech of technologies) {
    const list = byCategory.get(tech.category) ?? [];
    list.push(tech);
    byCategory.set(tech.category, list);
  }

  const sortedCategories = [...byCategory.keys()].sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a as (typeof CATEGORY_ORDER)[number]);
    const bi = CATEGORY_ORDER.indexOf(b as (typeof CATEGORY_ORDER)[number]);
    return (
      (ai === -1 ? CATEGORY_ORDER.length : ai) - (bi === -1 ? CATEGORY_ORDER.length : bi) ||
      a.localeCompare(b)
    );
  });

  const ordinals = Object.fromEntries(
    sortedCategories.map((key, index) => [key, fmtOrdinal(index + 1)]),
  );

  // Build balanced flagship preview (1–2 from each top category so hero console shows breadth)
  const flagshipPreview: typeof technologies = [];
  for (const cat of sortedCategories) {
    const list = byCategory.get(cat) ?? [];
    if (list[0]) flagshipPreview.push(list[0]);
  }
  for (const tech of technologies) {
    if (flagshipPreview.length >= 8) break;
    if (!flagshipPreview.some((item) => item.id === tech.id)) {
      flagshipPreview.push(tech);
    }
  }

  const heroLayers = sortedCategories.map((key) => ({
    key,
    label: categoryLabels[key] ?? key,
    count: fmt(byCategory.get(key)?.length ?? 0),
  }));

  const principles: TechPrincipleItem[] = PRINCIPLE_KEYS.map((key, idx) => ({
    key,
    number: fmtOrdinal(idx + 1),
    title: t(`why.items.${key}.title`),
    body: t(`why.items.${key}.body`),
    tag: t(`why.items.${key}.tag`),
  }));

  const serviceMappings: ServiceStackMappingItem[] = services.map((service, idx) => {
    const mappedCategories = serviceDisciplines[service.slug] ?? [];
    const matchedTech = technologies
      .filter(({ category }) => mappedCategories.includes(category))
      .slice(0, 8)
      .map((tech) => ({
        id: tech.id,
        name: tech.name,
        brandColor: resolveTechnologyBrand(tech),
      }));

    return {
      id: service.id,
      slug: service.slug,
      ordinal: fmtOrdinal(idx + 1),
      title: service.title,
      tagline: service.tagline || service.summary,
      icon: service.icon,
      categories: mappedCategories
        .map((cat) => categoryLabels[cat] ?? cat)
        .filter(Boolean),
      technologies: matchedTech,
      techCountLabel: t("serviceMap.techCount", {
        count: matchedTech.length,
        formatted: fmt(matchedTech.length),
      }),
    };
  });

  const hasTechnologies = technologies.length > 0;
  const hasServices = serviceMappings.length > 0;

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#f7f3f1] text-[#151c2c]">
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tNav("technologies"), url: localizedPath(locale, "/technologies") },
        ])}
      />

      {/* 1. DARK VOLCANIC HERO + OBSIDIAN STACK CONSOLE */}
      <TechnologiesHero
        eyebrow={hero?.eyebrow || t("heroEyebrow")}
        title={customHeroTitle || t("heroTitle")}
        description={customHeroDescription || t("heroDescription")}
        badgeTag={t("heroBadgeTag")}
        consoleSubtitle={t("heroConsoleSubtitle")}
        stackCountBadge={
          hasTechnologies
            ? t("count", { count: technologies.length, formatted: fmt(technologies.length) })
            : undefined
        }
        primaryCta={{
          href: "/quote",
          label: cta?.ctaLabel && cta.ctaLabel !== sectionRegistry.technologies.cta.defaults.ctaLabel[locale]
            ? cta.ctaLabel
            : t("heroPrimaryCta"),
        }}
        secondaryCta={{
          href: hasTechnologies ? "#stack-matrix" : "/services",
          label: hasTechnologies ? t("heroSecondaryCta") : t("serviceMap.cta"),
        }}
        highlights={{
          proven: t("heroHighlights.proven"),
          bilingual: t("heroHighlights.bilingual"),
          ownership: t("heroHighlights.ownership"),
        }}
        stats={{
          techCount: fmtOrdinal(technologies.length),
          techLabel: t("stats.technologies"),
          layerCount: fmtOrdinal(sortedCategories.length),
          layerLabel: t("stats.layers"),
          serviceCount: hasServices ? fmtOrdinal(serviceMappings.length) : undefined,
          serviceLabel: hasServices ? t("stats.services") : undefined,
        }}
        jumpToLayerLabel={t("jumpToLayer")}
        layers={heroLayers}
        preview={flagshipPreview}
      />

      {/* 2. WARM PEARL — INTERACTIVE STACK MATRIX GROUPED BY CATEGORY */}
      <section
        id="stack-matrix"
        aria-labelledby="tech-matrix-title"
        className="hs-band hs-band--pearl scroll-mt-[calc(var(--header-h)+1rem)]"
      >
        <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={t("matrix.eyebrow")}
              title={t("matrix.title")}
              description={t("matrix.description")}
              titleId="tech-matrix-title"
              size="lg"
              className="max-w-2xl"
            />

            {hasTechnologies ? (
              <div className="inline-flex w-fit items-center gap-3 rounded-full border border-[#151c2c]/10 bg-white/88 px-5 py-2.5 shadow-[0_10px_24px_-14px_rgba(32,20,18,0.14)]">
                <span aria-hidden="true" className="font-mono text-xs font-bold text-[#c2470a]">
                  &lt;/&gt;
                </span>
                <span className="text-sm font-semibold text-[#151c2c] tabular-nums">
                  {t("count", { count: technologies.length, formatted: fmt(technologies.length) })}
                </span>
                <span aria-hidden="true" className="h-4 w-px bg-[#151c2c]/14" />
                <span className="text-sm font-semibold text-[#c2470a] tabular-nums">
                  {t("matrix.layersCount", {
                    count: sortedCategories.length,
                    formatted: fmt(sortedCategories.length),
                  })}
                </span>
              </div>
            ) : null}
          </div>

          {!hasTechnologies ? (
            <div className="mx-auto max-w-xl rounded-[24px] border border-[#151c2c]/10 bg-white/85 p-10 text-center text-[#52596a] shadow-[0_12px_30px_-16px_rgba(32,20,18,0.08)]">
              <p>{t("empty")}</p>
            </div>
          ) : (
            <TechnologyExplorer
              technologies={technologies}
              categoryLabels={categoryLabels}
              categorySummaries={categorySummaries}
              allLabel={tCommon("all")}
              filterLabel={t("filterByCategory")}
              clearFilterLabel={t("matrix.clearFilter")}
              totalCount={fmt(technologies.length)}
              counts={Object.fromEntries(
                [...byCategory].map(([key, list]) => [key, fmt(list.length)]),
              )}
              countLabels={Object.fromEntries(
                [...byCategory].map(([key, list]) => [
                  key,
                  t("count", { count: list.length, formatted: fmt(list.length) }),
                ]),
              )}
              statusLabels={{
                "": t("showing", {
                  count: technologies.length,
                  formatted: fmt(technologies.length),
                }),
                ...Object.fromEntries(
                  [...byCategory].map(([key, list]) => [
                    key,
                    t("showing", { count: list.length, formatted: fmt(list.length) }),
                  ]),
                ),
              }}
              ordinals={ordinals}
            />
          )}
        </div>
      </section>

      {/* 3. DARK VOLCANIC OBSIDIAN WAVE BAND — WHY-THIS-STACK PRINCIPLES */}
      <TechnologiesWhy
        eyebrow={t("why.eyebrow")}
        title={customIntroTitle || t("why.title")}
        description={customIntroDescription || t("why.description")}
        ctaLabel={t("why.cta")}
        principles={principles}
        commitments={[
          t("why.commitments.ownership"),
          t("why.commitments.residency"),
          t("why.commitments.runbooks"),
        ]}
        topOuterBg="#f7f3f1"
        bottomOuterBg={hasServices ? "#fbf9f7" : "#f6f5f3"}
      />

      {/* 4. WARM IVORY (FOOTER-BLENDED) — TECH-TO-SERVICES MAPPING */}
      {/* Shared CtaBanner renders directly below <main> via SiteFooter */}
      {hasServices ? (
        <TechnologiesServicesMap
          eyebrow={t("serviceMap.eyebrow")}
          title={t("serviceMap.title")}
          description={t("serviceMap.description")}
          ctaLabel={t("serviceMap.cta")}
          stackLabel={t("serviceMap.stackLabel")}
          exploreLabel={t("serviceMap.exploreService")}
          items={serviceMappings}
        />
      ) : null}
    </main>
  );
}
