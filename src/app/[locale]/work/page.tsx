import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { FilterPillOption } from "@/components/sections/process/kit";
import {
  WorkEmptyState,
  WorkFeaturedSpotlight,
  WorkFilterBar,
  WorkHero,
  WorkLedger,
  type WorkIndexItem,
} from "@/components/sections/work";
import { routing } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { buildMetadata } from "@/lib/seo";
import {
  getPageMeta,
  getPageSections,
  getProjectBySlug,
  getProjectCategories,
  getProjects,
  getServices,
} from "@/server/queries";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/work/work.css";

type WorkPageParams = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string | string[];
    industry?: string | string[];
    service?: string | string[];
  }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [tWork, pageMeta, sections] = await Promise.all([
    getTranslations({ locale, namespace: "work" }),
    getPageMeta("work", locale),
    getPageSections("work", locale),
  ]);

  const hero = sections.find((s) => s.sectionKey === "hero")?.content ?? {};

  return buildMetadata({
    locale,
    path: "/work",
    title: pageMeta?.title ?? tWork("title"),
    description: pageMeta?.description ?? hero.description,
    image: pageMeta?.image ?? null,
    noindex: pageMeta?.noindex,
    canonical: pageMeta?.canonical,
  });
}

export default async function WorkPage({ params, searchParams }: WorkPageParams) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const resolvedSearch = await searchParams;
  const rawCategory = Array.isArray(resolvedSearch.category)
    ? resolvedSearch.category[0]
    : resolvedSearch.category;
  const rawIndustry = Array.isArray(resolvedSearch.industry)
    ? resolvedSearch.industry[0]
    : resolvedSearch.industry;
  const rawService = Array.isArray(resolvedSearch.service)
    ? resolvedSearch.service[0]
    : resolvedSearch.service;

  const activeCategory = rawCategory?.trim() || "";
  const activeIndustry = rawIndustry?.trim() || "";
  const activeService = rawService?.trim() || "";

  const [tWork, tCommon, tNav, tHome, allProjects, categories, services, sections] =
    await Promise.all([
      getTranslations({ locale, namespace: "work" }),
      getTranslations({ locale, namespace: "common" }),
      getTranslations({ locale, namespace: "nav" }),
      getTranslations({ locale, namespace: "home" }),
      getProjects({}, locale),
      getProjectCategories(locale),
      getServices(locale),
      getPageSections("work", locale),
    ]);

  // Derive distinct localized industries with counts from all published projects
  const industryCounts = new Map<string, number>();
  for (const project of allProjects) {
    if (project.industry) {
      industryCounts.set(project.industry, (industryCounts.get(project.industry) ?? 0) + 1);
    }
  }
  const industries = [...industryCounts.entries()].map(([name, count]) => ({ name, count }));

  const hasFilter = Boolean(activeCategory || activeIndustry || activeService);
  const selectedCategory = categories.find(({ slug }) => slug === activeCategory);
  const selectedIndustry = industries.find(
    ({ name }) => name.toLowerCase() === activeIndustry.toLowerCase(),
  );
  const selectedService = services.find(({ slug }) => slug === activeService);

  const unknownFilter =
    (activeCategory && !selectedCategory) ||
    (activeIndustry && !selectedIndustry) ||
    (activeService && !selectedService);

  const baseProjects = !hasFilter
    ? allProjects
    : unknownFilter
      ? []
      : await getProjects(
          {
            category: selectedCategory?.slug,
            serviceSlug: selectedService?.slug,
          },
          locale,
        );

  const filteredBase = selectedIndustry
    ? baseProjects.filter(
        (p) => p.industry?.toLowerCase() === selectedIndustry.name.toLowerCase(),
      )
    : baseProjects;

  const details = await Promise.all(
    filteredBase.slice(0, 24).map((project) => getProjectBySlug(project.slug, locale)),
  );
  const detailMap = new Map(details.filter((d) => d !== null).map((d) => [d.slug, d]));

  const enrichedProjects: WorkIndexItem[] = filteredBase.map((project) => {
    const detail = detailMap.get(project.slug);
    if (!detail) return project;
    return {
      ...project,
      duration: detail.duration,
      video: detail.video,
      technologies: detail.technologies,
      metrics: detail.metrics,
      screens: detail.gallery.map((g) => g.media),
    };
  });

  const heroContent = sections.find((s) => s.sectionKey === "hero")?.content ?? {};
  const introContent = sections.find((s) => s.sectionKey === "intro")?.content;
  const ctaContent = sections.find((s) => s.sectionKey === "cta")?.content ?? {};

  function filterHref(category: string, industry: string, service: string) {
    const search = new URLSearchParams();
    if (category) search.set("category", category);
    if (industry) search.set("industry", industry);
    if (service) search.set("service", service);
    return search.size ? `/work?${search}` : "/work";
  }

  const activeCategoriesWithProjects = categories.filter(({ count }) => count > 0);
  const uniqueMarkets = new Set(allProjects.map((p) => p.clientCountryName).filter(Boolean));

  const categoryOptions: FilterPillOption[] = [
    {
      value: "",
      label: tWork("allCategories"),
      href: filterHref("", selectedIndustry?.name ?? "", selectedService?.slug ?? ""),
    },
    ...categories
      .filter(({ count, slug }) => count > 0 || slug === activeCategory)
      .map(({ slug, name, count }) => ({
        value: slug,
        label: name,
        href: filterHref(slug, selectedIndustry?.name ?? "", selectedService?.slug ?? ""),
        count:
          activeIndustry || activeService
            ? undefined
            : formatNumber(count, locale, { useGrouping: false }),
      })),
  ];

  const industryOptions: FilterPillOption[] = [
    {
      value: "",
      label: tWork("allIndustries"),
      href: filterHref(selectedCategory?.slug ?? "", "", selectedService?.slug ?? ""),
    },
    ...industries.map(({ name, count }) => ({
      value: name,
      label: name,
      href: filterHref(selectedCategory?.slug ?? "", name, selectedService?.slug ?? ""),
      count:
        activeCategory || activeService
          ? undefined
          : formatNumber(count, locale, { useGrouping: false }),
    })),
  ];

  const showCategories = categoryOptions.length > 1 || Boolean(activeCategory);
  const showIndustries = industryOptions.length > 1 || Boolean(activeIndustry);

  // Feature the primary flagship case study in the monumental 2-panel obsidian spotlight,
  // while keeping the remaining projects flowing in the asymmetric editorial grid below.
  const featuredFlagships = !hasFilter
    ? enrichedProjects.filter((p) => p.featured).slice(0, 1)
    : [];
  const featuredIds = new Set(featuredFlagships.map((p) => p.id));
  const ledgerProjects = enrichedProjects.filter((p) => !featuredIds.has(p.id));

  const activeFilterLabel = [
    selectedCategory?.name,
    selectedIndustry?.name,
    selectedService?.title,
  ]
    .filter(Boolean)
    .join(" · ");

  const shownFormatted = formatNumber(enrichedProjects.length, locale, { useGrouping: false });
  const totalFormatted = formatNumber(allProjects.length, locale, { useGrouping: false });
  const showingText = tWork("showingCount", {
    shown: shownFormatted,
    total: totalFormatted,
  });
  const publishedBadge =
    allProjects.length > 0
      ? tWork("publishedBadge", { count: allProjects.length, formatted: totalFormatted })
      : undefined;

  return (
    <main id="main-content" className="relative bg-[#fbf9f7] text-text">
      <WorkHero
        locale={locale}
        hero={heroContent}
        intro={introContent}
        ctaLabel={ctaContent.ctaLabel || tCommon("discussProject")}
        exploreLabel={tWork("explorePortfolio")}
        totalCount={allProjects.length}
        categoryCount={activeCategoriesWithProjects.length}
        marketCount={uniqueMarkets.size}
        fallbackTitle={tWork("title")}
        publishedBadge={publishedBadge}
        statLabels={{
          caseStudies: tWork("statsCaseStudies"),
          disciplines: tWork("statsDisciplines"),
          markets: tWork("statsMarkets"),
        }}
      />

      {allProjects.length === 0 ? (
        <section className="hs-band hs-band--ivory">
          <div className="container-lava">
            <WorkEmptyState
              mode="empty"
              locale={locale}
              message={tWork("empty")}
              clearFiltersLabel={tCommon("clearFilters")}
              discussProjectLabel={tCommon("discussProject")}
              contactLabel={tNav("contact")}
            />
          </div>
        </section>
      ) : (
        <>
          <WorkFilterBar
            locale={locale}
            categoryOptions={categoryOptions}
            industryOptions={industryOptions}
            activeCategory={selectedCategory?.slug ?? activeCategory}
            activeIndustry={selectedIndustry?.name ?? activeIndustry}
            activeService={selectedService?.slug ?? activeService}
            activeServiceTitle={selectedService?.title}
            clearServiceHref={filterHref(
              selectedCategory?.slug ?? "",
              selectedIndustry?.name ?? "",
              "",
            )}
            showCategories={showCategories}
            showIndustries={showIndustries}
            categoryLabel={tWork("categoryLabel")}
            industryLabel={tWork("industryLabel")}
            serviceLabel={tWork("serviceLabel")}
            categoryAriaLabel={tWork("filterByCategory")}
            industryAriaLabel={tWork("filterByIndustry")}
            showingText={showingText}
            clearLabel={tCommon("clearFilters")}
          />

          {enrichedProjects.length === 0 ? (
            <section className="hs-band hs-band--ivory">
              <div className="container-lava">
                <WorkEmptyState
                  mode="filtered"
                  locale={locale}
                  message={tWork("noResults")}
                  clearFiltersLabel={tCommon("clearFilters")}
                  discussProjectLabel={tCommon("discussProject")}
                  contactLabel={tNav("contact")}
                />
              </div>
            </section>
          ) : (
            <>
              <WorkFeaturedSpotlight
                locale={locale}
                projects={featuredFlagships}
                openLabel={tWork("openCaseStudy")}
                eyebrow={tWork("featuredEyebrow")}
                title={tWork("featuredTitle")}
                description={tWork("featuredDescription")}
                featuredBadgeLabel={tWork("featuredBadge")}
                technologiesLabel={tHome("projectTechnologies")}
              />

              <WorkLedger
                locale={locale}
                projects={ledgerProjects}
                headingKicker={activeFilterLabel || tWork("archiveEyebrow")}
                headingTitle={
                  hasFilter
                    ? activeFilterLabel || tWork("title")
                    : featuredFlagships.length > 0
                      ? tWork("archiveTitle")
                      : tWork("archiveAllTitle")
                }
                openLabel={tWork("openCaseStudy")}
                featuredBadgeLabel={tWork("featuredBadge")}
                startIndex={featuredFlagships.length + 1}
              />
            </>
          )}
        </>
      )}
    </main>
  );
}
