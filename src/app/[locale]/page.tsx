import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  HomeAboutTeaser,
  HomeClientStrip,
  HomeFaqTeaser,
  HomeFeaturedProject,
  HomeHero,
  HomeHeroCopy,
  HomeInsights,
  HomeProcessBand,
  HomeServices,
  HomeTechnologies,
  HomeTestimonials,
  HomeWhyIgnix,
} from "@/components/sections/home";
import { CtaBanner } from "@/components/site/CtaBanner";
import { sectionRegistry } from "@/content/sections";
import { routing, type AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { buildMetadata, localizedPath } from "@/lib/seo";
import type { Project } from "@/server/queries/types";
import {
  getAchievements,
  getArticles,
  getClientLogos,
  getFaqs,
  getPageMeta,
  getPageSections,
  getProcessSteps,
  getProjectBySlug,
  getProjects,
  getServices,
  getSiteSettings,
  getTechnologies,
  getTestimonials,
} from "@/server/queries";
import "@/components/sections/home/home.css";

type HomeParams = { params: Promise<{ locale: string }> };
type SectionCopy = Record<string, string>;

const HOME_SECTION_KEYS = [
  "hero",
  "clients",
  "services",
  "work",
  "process",
  "why",
  "technologies",
  "proof",
  "about",
  "insights",
  "faq",
  "cta",
] as const;
type HomeSectionKey = (typeof HOME_SECTION_KEYS)[number];

function isHomeSectionKey(key: string): key is HomeSectionKey {
  return (HOME_SECTION_KEYS as readonly string[]).includes(key);
}

const LEGACY_HOME_COPY = new Set([
  "Software & AI Solutions",
  "حلول البرمجيات والذكاء الاصطناعي",
  "We Turn Ideas Into\nReal Digital Products.",
  "نحوّل الأفكار إلى\nمنتجات رقمية حقيقية.",
  "CodeLava designs and engineers digital products, custom software and AI solutions around the way your business works.",
  "تصمّم CodeLava وتطوّر منتجات رقمية وبرمجيات مخصّصة وحلول ذكاء اصطناعي تنسجم مع أسلوب عملك.",
  "Start Your Project",
  "ابدأ مشروعك",
  "View Our Work",
  "شاهد أعمالنا",
  "Trusted by teams across the Gulf and beyond",
  "شركاء نجاح في الخليج وخارجه",
  "About CodeLava",
  "عن CodeLava",
  "We’re a team of engineers and designers building custom software, digital products and applied AI for businesses in the Gulf, Egypt and beyond — with the care we’d want for our own company.",
  "نحن فريق من المهندسين والمصمّمين نبني برمجيات مخصّصة ومنتجات رقمية وحلول ذكاء اصطناعي للشركات في الخليج ومصر وخارجهما، بالعناية نفسها التي نريدها لشركتنا.",
  "Answers to common questions about working with CodeLava.",
  "إجابات عن أبرز الأسئلة حول العمل مع CodeLava.",
]);

function freshCopy(value: string | undefined, fallback: string) {
  return !value || LEGACY_HOME_COPY.has(value) ? fallback : value;
}

export async function generateMetadata({ params }: HomeParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [pageMeta, settings] = await Promise.all([
    getPageMeta("home", locale),
    getSiteSettings(locale),
  ]);

  return buildMetadata({
    locale,
    path: "/",
    title: pageMeta?.title || settings.seo.title || undefined,
    description: pageMeta?.description || settings.seo.description || undefined,
    image: pageMeta?.image ?? settings.seo.image ?? null,
    noindex: pageMeta?.noindex ?? settings.seo.noindex,
    canonical: pageMeta?.canonical,
  });
}

export default async function HomePage({ params }: HomeParams) {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale: AppLocale = rawLocale;
  setRequestLocale(locale);

  const [
    t,
    tServices,
    tCommon,
    tA11y,
    tMeta,
    sections,
    settings,
    services,
    allProjects,
    processSteps,
    testimonials,
    achievements,
    clientLogos,
    technologies,
    articles,
    faqs,
  ] = await Promise.all([
    getTranslations({ locale, namespace: "home" }),
    getTranslations({ locale, namespace: "services" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "a11y" }),
    getTranslations({ locale, namespace: "meta" }),
    getPageSections("home", locale),
    getSiteSettings(locale),
    getServices(locale),
    getProjects({ limit: 12 }, locale),
    getProcessSteps(locale),
    getTestimonials({ limit: 16 }, locale),
    getAchievements(locale),
    getClientLogos(locale),
    getTechnologies({}, locale),
    getArticles({ page: 1, pageSize: 3 }, locale),
    getFaqs({}, locale),
  ]);

  const project = allProjects.find((item) => item.featured) ?? allProjects[0] ?? null;
  const remainingProjects = project ? allProjects.filter((item) => item.id !== project.id) : [];
  const secondaryProjects: Project[] = [];
  const seenCategories = new Set<string>(project?.category?.slug ? [project.category.slug] : []);
  for (const candidate of remainingProjects) {
    if (secondaryProjects.length >= 3) break;
    const catSlug = candidate.category?.slug;
    if (catSlug && !seenCategories.has(catSlug)) {
      seenCategories.add(catSlug);
      secondaryProjects.push(candidate);
    }
  }
  for (const candidate of remainingProjects) {
    if (secondaryProjects.length >= 3) break;
    if (!secondaryProjects.some((picked) => picked.id === candidate.id)) {
      secondaryProjects.push(candidate);
    }
  }
  const projectDetail = project ? await getProjectBySlug(project.slug, locale) : null;

  const visibleSections = sections.filter((s) => isHomeSectionKey(s.sectionKey));
  const hasHero = visibleSections.some((s) => s.sectionKey === "hero");
  const startsWithHero = visibleSections[0]?.sectionKey === "hero";
  const servicesDefaults = sectionRegistry.home.services.defaults;
  const workDefaults = sectionRegistry.home.work.defaults;
  const whyDefaults = sectionRegistry.home.why.defaults;
  const ctaDefaults = sectionRegistry.home.cta.defaults;

  const renderers: Record<HomeSectionKey, (copy: SectionCopy) => ReactNode> = {
    hero: (copy) => (
      <HomeHero locale={locale}>
        <HomeHeroCopy
          tone="dark"
          eyebrow={freshCopy(copy.eyebrow, tCommon("tagline"))}
          title={freshCopy(copy.title, t("title"))}
          description={freshCopy(copy.description, t("description"))}
          primaryLabel={freshCopy(copy.ctaLabel, t("startProject"))}
          secondaryLabel={freshCopy(copy.secondaryCtaLabel, t("viewWork"))}
          proofItems={[
            t("heroProof.reviews"),
            t("heroProof.demos"),
            t("heroProof.milestones"),
            t("heroProof.ownership"),
          ]}
          returnTitle={t("heroReturnTitle")}
        />
      </HomeHero>
    ),

    clients: (copy) => <HomeClientStrip label={freshCopy(copy.eyebrow, t("trustedBy"))} clients={clientLogos} />,

    services: (copy) => {
      const customEyebrow =
        copy.eyebrow && copy.eyebrow !== servicesDefaults.eyebrow[locale] ? copy.eyebrow : undefined;
      const customTitle =
        copy.title && copy.title !== servicesDefaults.title[locale] ? copy.title : undefined;
      return (
        <HomeServices
          eyebrow={customEyebrow || t("servicesSection.eyebrow")}
          title={customTitle || t("servicesSection.title")}
          description={copy.description || t("servicesSection.description")}
          exploreLabel={t("servicesSection.cta")}
          moreLabel={t("moreServices")}
          highlights={[
            { icon: "zap", label: t("servicesSection.highlights.faster") },
            { icon: "layers", label: t("servicesSection.highlights.smarter") },
            { icon: "target", label: t("servicesSection.highlights.impact") },
          ]}
          projectsBadge={(count) => tServices("projectsBadge", { count, formatted: formatNumber(count, locale) })}
          services={services}
        />
      );
    },

    work: (copy) => (
      <HomeFeaturedProject
        locale={locale}
        eyebrow={copy.eyebrow || t("selectedWork")}
        title={copy.title !== workDefaults.title[locale] ? copy.title : undefined}
        description={copy.description !== workDefaults.description[locale] ? copy.description : undefined}
        achievementsTitle={t("achievementsTitle")}
        achievementsLabel={t("achievements")}
        caseStudyLabel={t("viewCaseStudy")}
        technologiesLabel={t("projectTechnologies")}
        allWorkLabel={t("allWork")}
        project={project}
        detail={projectDetail}
        secondaryProjects={secondaryProjects}
        achievements={achievements}
      />
    ),

    process: (copy) => (
      <HomeProcessBand
        locale={locale}
        eyebrow={copy.eyebrow}
        title={copy.title || t("seeProcess")}
        description={copy.description}
        ctaLabel={copy.ctaLabel || t("seeProcess")}
        steps={processSteps}
      />
    ),

    why: (copy) => {
      const customEyebrow =
        copy.eyebrow && copy.eyebrow !== whyDefaults.eyebrow[locale] ? copy.eyebrow : undefined;
      const customTitle =
        copy.title && copy.title !== whyDefaults.title[locale] ? copy.title : undefined;
      const customDescription =
        copy.description && copy.description !== whyDefaults.description[locale]
          ? copy.description
          : undefined;
      const customCta =
        copy.ctaLabel && copy.ctaLabel !== whyDefaults.ctaLabel[locale] ? copy.ctaLabel : undefined;

      return (
        <HomeWhyIgnix
          eyebrow={customEyebrow || t("why.eyebrow")}
          title={customTitle || t("why.title")}
          description={customDescription || t("why.description")}
          ctaLabel={customCta || t("why.cta")}
          criterionHeading={t("why.criterionHeading")}
          columns={{
            freelancers: t("why.columns.freelancers"),
            agencies: t("why.columns.agencies"),
            ignix: t("why.columns.ignix"),
          }}
          recommendedBadge={t("why.recommendedBadge")}
          rows={(["kpi", "demo", "coverage", "transparency", "ownership"] as const).map((key) => ({
            key,
            label: t(`why.rows.${key}.label`),
            freelancers: t(`why.rows.${key}.freelancers`),
            agencies: t(`why.rows.${key}.agencies`),
            ignix: t(`why.rows.${key}.ignix`),
          }))}
        />
      );
    },

    technologies: (copy) => (
      <HomeTechnologies
        eyebrow={copy.eyebrow}
        title={copy.title || t("exploreTechnologies")}
        description={copy.description}
        exploreLabel={t("exploreTechnologies")}
        moreLabel={(count) => t("moreTechnologies", { count: formatNumber(count, locale) })}
        technologies={technologies}
      />
    ),

    proof: (copy) =>
      testimonials.length > 0 ? (
        <HomeTestimonials
          locale={locale}
          eyebrow={copy.eyebrow || t("clientReviews")}
          title={copy.title || t("clientPerspectives")}
          description={copy.description}
          testimonials={testimonials}
          labels={{
            previous: tA11y("previousSlide"),
            next: tA11y("nextSlide"),
            rating: t.raw("rating") as string,
            viewSource: t.raw("viewReview") as string,
            region: t("testimonialsRegion"),
            allPlatforms: t("allPlatforms"),
            deliveredProject: t("deliveredProject"),
            ratedReviewsLabel: t.raw("ratedReviews") as string,
            sources: {
              upwork: t("sources.upwork"),
              mostaql: t("sources.mostaql"),
              khamsat: t("sources.khamsat"),
              fiverr: t("sources.fiverr"),
              bahr: t("sources.bahr"),
              freelancer: t("sources.freelancer"),
              clutch: t("sources.clutch"),
              direct: t("sources.direct"),
              other: t("sources.other"),
            },
          }}
        />
      ) : null,

    about: (copy) => (
      <HomeAboutTeaser
        eyebrow={freshCopy(copy.eyebrow, t("about.eyebrow"))}
        title={copy.title || t("about.title")}
        description={freshCopy(copy.description, t("about.description"))}
        ctaLabel={copy.ctaLabel || t("about.cta")}
        imageAlt={t("about.imageAlt")}
        values={(["bilingual", "product", "partner"] as const).map((key) => ({
          icon: { bilingual: "Languages", product: "Target", partner: "Handshake" }[key],
          title: t(`values.${key}.title`),
          body: t(`values.${key}.body`),
        }))}
      />
    ),

    insights: (copy) => (
      <HomeInsights
        eyebrow={copy.eyebrow}
        title={copy.title || t("latestInsights")}
        description={copy.description}
        exploreLabel={t("allArticles")}
        articles={articles.items}
      />
    ),

    faq: (copy) => (
      <HomeFaqTeaser
        eyebrow={copy.eyebrow}
        title={copy.title || t("allQuestions")}
        description={freshCopy(copy.description, sectionRegistry.home.faq.defaults.description[locale])}
        exploreLabel={t("allQuestions")}
        faqs={faqs}
      />
    ),

    cta: (copy) => {
      const customTitle = copy.title && copy.title !== ctaDefaults.title[locale] ? copy.title : undefined;
      const customLead = copy.description && copy.description !== ctaDefaults.description[locale] ? copy.description : undefined;
      const customPrimary =
        copy.ctaLabel && copy.ctaLabel !== ctaDefaults.ctaLabel[locale]
          ? { href: "/quote", label: copy.ctaLabel }
          : undefined;
      return (
        <div className="container-lava relative z-10 py-[clamp(2.5rem,5vw,4.5rem)]">
          <CtaBanner eyebrow={copy.eyebrow !== ctaDefaults.eyebrow[locale] ? copy.eyebrow : undefined} title={customTitle} lead={customLead} primary={customPrimary} />
        </div>
      );
    },
  };

  const sameAs = Object.values(settings.socials).filter(
    (href): href is string => typeof href === "string" && /^https?:\/\//.test(href),
  );

  return (
    <main id="main-content" className="relative overflow-x-clip bg-bg text-text">
      <JsonLd
        data={organizationJsonLd({
          logo: "/brand/icons/icon-512.png",
          sameAs,
          email: settings.contact.email || undefined,
          telephone: settings.contact.phone || undefined,
          description: tMeta("description"),
        })}
      />
      <JsonLd data={websiteJsonLd({ url: localizedPath(locale, "/"), language: [locale] })} />

      {!startsWithHero ? (
        <div className="pt-[var(--header-h)]">
          {!hasHero ? <h1 className="sr-only">{t("title")}</h1> : null}
        </div>
      ) : null}

      {visibleSections.map(({ sectionKey, content }) =>
        isHomeSectionKey(sectionKey) ? (
          <Fragment key={sectionKey}>{renderers[sectionKey](content)}</Fragment>
        ) : null,
      )}
    </main>
  );
}
