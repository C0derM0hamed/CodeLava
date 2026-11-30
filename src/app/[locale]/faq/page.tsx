import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  FaqAssurances,
  FaqExperience,
  FaqStillQuestions,
  type FaqAssuranceItem,
  type FaqAssuranceKey,
  type FaqCategoryGroup,
  type FaqDirectChannel,
  type FaqQuickSearch,
} from "@/components/sections/faq";
import { conversionMetadata, publicHttpLink } from "@/components/sections/forms/page-data";
import { sectionRegistry } from "@/content/sections";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { breadcrumbListJsonLd, faqPageJsonLd, JsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/seo";
import {
  getFaqs,
  getPageSections,
  getServices,
  getSiteSettings,
  type Faq,
} from "@/server/queries";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/work/work-prose.css";
import "@/components/sections/faq/faq.css";

type Props = { params: Promise<{ locale: AppLocale }> };

const QUICK_SEARCH_KEYS = ["pricing", "ip", "bilingual", "ai", "launch"] as const;
const ASSURANCE_KEYS: FaqAssuranceKey[] = ["ownership", "milestones", "privacy", "bilingual"];

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const [t, sections] = await Promise.all([
    getTranslations({ locale, namespace: "faq" }),
    getPageSections("faq", locale),
  ]);
  const hero = sections.find(({ sectionKey }) => sectionKey === "hero")?.content;
  const heroDefaults = sectionRegistry.faq.hero.defaults;
  const customDescription =
    hero?.description && hero.description !== heroDefaults.description[locale]
      ? hero.description
      : t("heroDescription");
  return conversionMetadata(locale, "faq", t("title"), customDescription);
}

/**
 * FAQ Page — Volcanic Magma Editorial Architecture (alternating dark/light):
 * 1. Dark volcanic hero with integrated live search, popular search chips & Obsidian Topic Index Console
 * 2. Warm pearl knowledge browser: mobile category tabs, sticky desktop obsidian sidebar & numbered volcanic accordions
 * 3. Dark volcanic obsidian wave band: 4 engagement assurance cards ("Clear Terms, Zero Surprises")
 * 4. Warm ivory footer-blended band: Sculpted obsidian "Still Have Questions?" card linking to /contact & /quote
 * Note: Shared CtaBanner renders directly below in SiteFooter on var(--bg).
 */
export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, tNav, common, sections, faqs, services, settings] = await Promise.all([
    getTranslations("faq"),
    getTranslations("nav"),
    getTranslations("common"),
    getPageSections("faq", locale),
    getFaqs({}, locale),
    getServices(locale),
    getSiteSettings(locale),
  ]);

  const hero = sections.find(({ sectionKey }) => sectionKey === "hero")?.content;
  const intro = sections.find(({ sectionKey }) => sectionKey === "intro")?.content;
  const heroDefaults = sectionRegistry.faq.hero.defaults;
  const introDefaults = sectionRegistry.faq.intro.defaults;

  const customHeroEyebrow =
    hero?.eyebrow && hero.eyebrow !== heroDefaults.eyebrow[locale] ? hero.eyebrow : undefined;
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

  const questions = faqs.filter(({ question, answerHtml }) => question.trim() && answerHtml.trim());

  const categories = new Map<string, Faq[]>();
  for (const item of questions) {
    const category = item.category?.trim() || "general";
    const list = categories.get(category) ?? [];
    list.push(item);
    categories.set(category, list);
  }

  const groups: FaqCategoryGroup[] = [...categories].map(([id, items]) => ({
    id,
    title:
      id === "general"
        ? t("general")
        : services.find(({ slug }) => slug === id)?.title ??
          id.replace(/[-_]+/g, " ").replace(/^./, (letter) => letter.toLocaleUpperCase(locale)),
    items: items.map(({ id: itemId, question, answerHtml }) => ({
      id: itemId,
      question,
      answerHtml,
    })),
  }));

  const formatOrdinal = (num: number) =>
    formatNumber(num, locale, { minimumIntegerDigits: 2, useGrouping: false });

  const answersCount = formatNumber(questions.length, locale, { useGrouping: false });
  const topicsCount = formatOrdinal(groups.length);
  const topicsPlain = formatNumber(groups.length, locale, { useGrouping: false });

  const quickSearches: FaqQuickSearch[] = QUICK_SEARCH_KEYS.map((key) => ({
    key,
    label: t(`quickSearches.${key}.label`),
    query: t(`quickSearches.${key}.query`),
  }));

  const assurances: FaqAssuranceItem[] = ASSURANCE_KEYS.map((key, idx) => ({
    key,
    number: formatOrdinal(idx + 1),
    title: t(`assurances.items.${key}.title`),
    body: t(`assurances.items.${key}.body`),
    tag: t(`assurances.items.${key}.tag`),
  }));

  const contact = settings.contact;
  const email = contact.email?.trim();
  const whatsapp = contact.whatsapp?.trim();
  const phone = contact.phone?.trim();
  const whatsappNumber =
    whatsapp && /^\+?[\d\s().-]+$/.test(whatsapp) ? whatsapp.replace(/\D/g, "") : "";
  const whatsappDisplay =
    whatsappNumber && phone && phone.replace(/\D/g, "") === whatsappNumber
      ? phone
      : whatsappNumber
        ? whatsapp!
        : t("still.directWhatsappLabel");
  const whatsappUrl =
    publicHttpLink(whatsapp) ?? (whatsappNumber ? `https://wa.me/${whatsappNumber}` : undefined);

  const directChannels: FaqDirectChannel[] = (
    [
      email
        ? {
            key: "email",
            label: t("still.directEmailLabel"),
            value: email,
            href: `mailto:${email}`,
            ltr: true,
          }
        : null,
      whatsappUrl
        ? {
            key: "whatsapp",
            label: t("still.directWhatsappLabel"),
            value: whatsappDisplay,
            href: whatsappUrl,
            ltr: Boolean(whatsappNumber),
          }
        : null,
    ] as (FaqDirectChannel | null)[]
  ).filter((item): item is FaqDirectChannel => item !== null);

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#f7f3f1] text-[#151c2c]">
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tNav("faq"), url: localizedPath(locale, "/faq") },
        ])}
      />
      {questions.length > 0 ? <JsonLd data={faqPageJsonLd(questions)} /> : null}

      {/* 1. DARK VOLCANIC HERO WITH SEARCH + 2. WARM PEARL CATEGORY SIDEBAR & NUMBERED ACCORDIONS */}
      <FaqExperience
        locale={locale}
        groups={groups}
        hero={{
          eyebrow: customHeroEyebrow || t("heroEyebrow"),
          statusBadge: t("heroStatus", { answers: answersCount, topics: topicsPlain }),
          title: customHeroTitle || t("heroTitle"),
          description: customHeroDescription || t("heroDescription"),
          searchLabel: t("searchLabel"),
          searchPlaceholder: t("searchPlaceholder"),
          searchAction: t("searchAction"),
          quickSearchLabel: t("quickSearchLabel"),
          quickSearches,
          console: {
            badge: t("console.badge"),
            subtitle: t("console.subtitle"),
            answersLabel: t("console.answersLabel"),
            answersCount: formatOrdinal(questions.length),
            topicsLabel: t("console.topicsLabel"),
            topicsCount,
            directoryLabel: t("console.directoryLabel"),
            footnote: t("console.footnote"),
          },
        }}
        browser={{
          eyebrow: t("browser.eyebrow"),
          title: customIntroTitle || t("browser.title"),
          description: customIntroDescription || t("browser.description"),
          allTopicsLabel: t("allTopics"),
          sidebarTag: t("browser.sidebarTag"),
          sidebarHint: t("browser.sidebarHint"),
          sidebarHelpPrompt: t("browser.sidebarHelpPrompt"),
          sidebarHelpCta: t("browser.sidebarHelpCta"),
          expandAll: t("browser.expandAll"),
          collapseAll: t("browser.collapseAll"),
          copyLink: t("browser.copyLink"),
          copiedLink: t("browser.copiedLink"),
          clearFilters: common("clearFilters"),
          emptyDb: t("empty"),
          noMatchesTitle: t("browser.noMatchesTitle"),
          noMatchesBody: t("browser.noMatchesBody"),
          askDirectly: t("browser.askDirectly"),
          showingTemplate: t.raw("browser.showingCount") as string,
          searchingTemplate: t.raw("browser.searchingFor") as string,
        }}
      />

      {/* 3. DARK VOLCANIC OBSIDIAN WAVE BAND — CLEAR TERMS & ENGAGEMENT ASSURANCES */}
      <FaqAssurances
        eyebrow={t("assurances.eyebrow")}
        title={t("assurances.title")}
        description={t("assurances.description")}
        ctaLabel={t("assurances.cta")}
        items={assurances}
        topOuterBg="#f7f3f1"
        bottomOuterBg="#fbf9f7"
      />

      {/* 4. WARM IVORY FOOTER-BLENDED BAND — STILL HAVE QUESTIONS CARD (CONTACT + QUOTE) */}
      <FaqStillQuestions
        eyebrow={t("still.eyebrow")}
        title={t("still.title")}
        description={t("still.description")}
        highlights={[
          t("still.highlights.reply"),
          t("still.highlights.leads"),
          t("still.highlights.nda"),
        ]}
        cardTag={t("still.cardTag")}
        cardTitle={t("still.cardTitle")}
        cardBody={t("still.cardBody")}
        contactLabel={common("getInTouch")}
        quoteLabel={common("requestQuote")}
        directChannels={directChannels}
      />
    </main>
  );
}
