import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  AboutHero,
  AboutMilestones,
  AboutStory,
  AboutTeam,
  AboutValues,
  AboutWhyUs,
} from "@/components/sections/about";
import { HomeTestimonials } from "@/components/sections/home";
import { sectionRegistry } from "@/content/sections";
import { routing, type AppLocale } from "@/i18n/routing";
import { countryName } from "@/lib/i18n-content";
import { JsonLd, breadcrumbListJsonLd } from "@/lib/jsonld";
import { buildMetadata, localizedPath } from "@/lib/seo";
import {
  getAchievements,
  getClientLogos,
  getPageMeta,
  getPageSections,
  getTeam,
  getTestimonials,
} from "@/server/queries";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/about/about.css";

type AboutParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: AboutParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [t, pageMeta, sections] = await Promise.all([
    getTranslations({ locale, namespace: "about" }),
    getPageMeta("about", locale),
    getPageSections("about", locale),
  ]);
  const hero = sections.find((s) => s.sectionKey === "hero")?.content;

  return buildMetadata({
    locale,
    path: "/about",
    title: pageMeta?.title || t("title"),
    description: pageMeta?.description || hero?.description || t("heroDescription"),
    image: pageMeta?.image ?? null,
    noindex: pageMeta?.noindex,
    canonical: pageMeta?.canonical,
  });
}

/**
 * About CodeLava — Volcanic Editorial architecture (alternating dark/light):
 * 1. Dark volcanic hero with brand story headline & obsidian monolith
 * 2. Warm pearl: brand story, contrasting mission & vision cards + regional footprint
 * 3. Dark volcanic obsidian wave band: 6-card values grid + studio commitments bar
 * 4. Warm ivory: live DB key numbers + 4-chapter milestones timeline
 * 5. Warm pearl: live DB leadership & team portrait grid
 * 6. Dark volcanic obsidian wave band: why choose CodeLava + comparison + client wall
 * 7. Warm sand: live DB verified client testimonials
 * Shared CtaBanner renders directly below <main> via SiteFooter.
 */
export default async function AboutPage({ params }: AboutParams) {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale: AppLocale = rawLocale;
  setRequestLocale(locale);

  const [t, tHome, tNav, tA11y, sections, team, achievements, clients, testimonials] =
    await Promise.all([
      getTranslations({ locale, namespace: "about" }),
      getTranslations({ locale, namespace: "home" }),
      getTranslations({ locale, namespace: "nav" }),
      getTranslations({ locale, namespace: "a11y" }),
      getPageSections("about", locale),
      getTeam(locale),
      getAchievements(locale),
      getClientLogos(locale),
      getTestimonials({ limit: 16 }, locale),
    ]);

  const section = (key: string) => sections.find((s) => s.sectionKey === key)?.content;
  const hero = section("hero");
  const intro = section("intro");
  const heroDefaults = sectionRegistry.about.hero.defaults;
  const introDefaults = sectionRegistry.about.intro.defaults;

  const customHeroTitle =
    hero?.title && hero.title !== heroDefaults.title[locale] ? hero.title : undefined;
  const customHeroDescription =
    hero?.description && hero.description !== heroDefaults.description[locale]
      ? hero.description
      : undefined;
  const customIntroTitle =
    intro?.title && intro.title !== introDefaults.title[locale] ? intro.title : undefined;
  const customIntroLead =
    intro?.description && intro.description !== introDefaults.description[locale]
      ? intro.description
      : undefined;

  const heroHighlights = achievements.slice(0, 3).map((item) => ({
    value: `${item.prefix ?? ""}${item.value}${item.suffix ?? ""}`,
    label: item.label,
  }));

  const markets = [
    {
      icon: "Landmark",
      title: t("markets.gulf.title"),
      body: t("markets.gulf.body"),
      places: ["SA", "AE", "KW", "QA"].map((code) => countryName(code, locale)),
    },
    { icon: "Building2", title: t("markets.egypt.title"), body: t("markets.egypt.body") },
    {
      icon: "Globe",
      title: t("markets.international.title"),
      body: t("markets.international.body"),
    },
  ];

  const values = (["clarity", "bilingual", "ai", "handover", "ownership", "craft"] as const).map(
    (key) => ({
      icon: {
        clarity: "Compass",
        bilingual: "Languages",
        ai: "BrainCircuit",
        handover: "ShieldCheck",
        ownership: "Handshake",
        craft: "Sparkles",
      }[key],
      title: t(`values.${key}.title`),
      body: t(`values.${key}.body`),
      tag: t(`values.${key}.tag`),
    }),
  );

  const milestones = (["m1", "m2", "m3", "m4"] as const).map((key) => ({
    year: t(`milestones.${key}.year`),
    title: t(`milestones.${key}.title`),
    body: t(`milestones.${key}.body`),
    metric: t(`milestones.${key}.metric`),
  }));

  const whyCompareRows = (["r1", "r2", "r3", "r4"] as const).map((key) => ({
    typical: t(`whyCompareRows.${key}.typical`),
    codelava: t(`whyCompareRows.${key}.codelava`),
  }));

  const whyItems = (["product", "bilingual", "ai", "velocity"] as const).map((key) => ({
    icon: {
      product: "Compass",
      bilingual: "Languages",
      ai: "BrainCircuit",
      velocity: "Rocket",
    }[key],
    title: t(`whyItems.${key}.title`),
    body: t(`whyItems.${key}.body`),
    proof: t(`whyItems.${key}.proof`),
  }));

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#f7f3f1] text-[#151c2c]">
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tNav("about"), url: localizedPath(locale, "/about") },
        ])}
      />

      {/* 1. DARK VOLCANIC HERO */}
      <AboutHero
        eyebrow={hero?.eyebrow || t("heroEyebrow")}
        title={customHeroTitle || t("heroTitle")}
        description={customHeroDescription || t("heroDescription")}
        primaryLabel={tHome("startProject")}
        secondaryLabel={t("heroExploreStory")}
        imageAlt={t("heroImageAlt")}
        badgeTag={t("heroBadgeTag")}
        regionsTag={t("heroRegionsTag")}
        pillars={{
          senior: t("heroHighlights.senior"),
          bilingual: t("heroHighlights.bilingual"),
          ownership: t("heroHighlights.ownership"),
        }}
        highlights={heroHighlights}
      />

      {/* 2. WARM PEARL — BRAND STORY, MISSION & VISION + REGIONAL FOOTPRINT */}
      <AboutStory
        locale={locale}
        eyebrow={t("story")}
        title={customIntroTitle || t("storyTitle")}
        lead={customIntroLead || t("storyLead")}
        story={t("storyBody")}
        secondParagraph={t("storySecondParagraph")}
        signatureLabel={t("storySignatureLabel")}
        signatureNote={t("storySignatureNote")}
        mission={{
          label: t("missionLabel"),
          title: t("missionTitle"),
          body: t("mission"),
          tags: t("missionTags").split("|").filter(Boolean),
        }}
        vision={{
          label: t("visionLabel"),
          title: t("visionTitle"),
          body: t("vision"),
          tags: t("visionTags").split("|").filter(Boolean),
        }}
        marketsKicker={t("marketsKicker")}
        marketsTitle={t("marketsTitle")}
        markets={markets}
      />

      {/* 3. DARK VOLCANIC OBSIDIAN WAVE BAND — VALUES GRID */}
      <AboutValues
        locale={locale}
        eyebrow={t("valuesKicker")}
        title={t("valuesTitle")}
        lead={t("valuesLead")}
        ctaLabel={t("valuesCta")}
        values={values}
        commitments={[
          t("valuesCommitments.direct"),
          t("valuesCommitments.bilingual"),
          t("valuesCommitments.handover"),
        ]}
      />

      {/* 4. WARM IVORY — KEY NUMBERS & MILESTONES TIMELINE */}
      <AboutMilestones
        locale={locale}
        eyebrow={t("milestonesKicker")}
        title={t("milestonesTitle")}
        lead={t("milestonesLead")}
        verifiedBadge={t("milestonesBadge")}
        achievements={achievements}
        timelineHeading={t("timelineHeading")}
        timelineSubheading={t("timelineSubheading")}
        milestones={milestones}
      />

      {/* 5. WARM PEARL — LEADERSHIP & TEAM */}
      <AboutTeam
        locale={locale}
        eyebrow={t("teamKicker")}
        title={t("teamTitle")}
        lead={t("teamLead")}
        badgeLabel={t("teamBadge")}
        linkLabel={t.raw("socialLink") as string}
        members={team}
      />

      {/* 6. DARK VOLCANIC OBSIDIAN WAVE BAND — WHY CHOOSE US + CLIENT LOGOS */}
      <AboutWhyUs
        locale={locale}
        eyebrow={t("whyKicker")}
        title={t("whyTitle")}
        lead={t("whyLead")}
        ctaLabel={t("whyCta")}
        compareTitle={t("whyCompareTitle")}
        compareTypicalLabel={t("whyCompareLeft")}
        compareCodelavaLabel={t("whyCompareRight")}
        compareRows={whyCompareRows}
        items={whyItems}
        clientsEyebrow={t("clientsEyebrow")}
        clients={clients}
        bottomOuterBg={testimonials.length > 0 ? "#f3eeeb" : "#f6f5f3"}
      />

      {/* 7. WARM SAND — VERIFIED CLIENT REVIEWS (shared CtaBanner renders below via SiteFooter) */}
      {testimonials.length > 0 ? (
        <HomeTestimonials
          locale={locale}
          eyebrow={tHome("clientReviews")}
          title={t("testimonials")}
          testimonials={testimonials}
          labels={{
            previous: tA11y("previousSlide"),
            next: tA11y("nextSlide"),
            rating: tHome.raw("rating") as string,
            viewSource: tHome.raw("viewReview") as string,
            region: tHome("testimonialsRegion"),
            allPlatforms: tHome("allPlatforms"),
            deliveredProject: tHome("deliveredProject"),
            ratedReviewsLabel: tHome.raw("ratedReviews") as string,
            sources: {
              upwork: tHome("sources.upwork"),
              mostaql: tHome("sources.mostaql"),
              khamsat: tHome("sources.khamsat"),
              fiverr: tHome("sources.fiverr"),
              bahr: tHome("sources.bahr"),
              freelancer: tHome("sources.freelancer"),
              clutch: tHome("sources.clutch"),
              direct: tHome("sources.direct"),
              other: tHome("sources.other"),
            },
          }}
        />
      ) : null}
    </main>
  );
}
