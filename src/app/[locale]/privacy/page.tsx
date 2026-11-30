import { getTranslations, setRequestLocale } from "next-intl/server";
import { conversionMetadata, publicHttpLink } from "@/components/sections/forms/page-data";
import {
  PrivacyCommitments,
  PrivacyContactCard,
  PrivacyDocument,
  PrivacyHero,
  type PrivacyClause,
  type PrivacyDirectChannel,
  type PrivacyRightItem,
  type PrivacyRightKey,
} from "@/components/sections/privacy";
import type { AppLocale } from "@/i18n/routing";
import { formatDate, formatNumber } from "@/lib/i18n-content";
import { breadcrumbListJsonLd, JsonLd } from "@/lib/jsonld";
import { renderMarkdown } from "@/lib/markdown";
import { localizedPath } from "@/lib/seo";
import { getPageSections, getSiteSettings, type PageSection } from "@/server/queries";
import { PRIVACY_LAST_UPDATED_ISO, privacy } from "./content";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/work/work-prose.css";
import "@/components/sections/privacy/privacy.css";

type Props = { params: Promise<{ locale: AppLocale }> };

const RIGHT_KEYS: PrivacyRightKey[] = ["access", "correction", "deletion", "confidentiality"];

function policyRows(sections: PageSection[]) {
  return sections.filter(({ content, sectionKey }) =>
    (content.body ?? content.markdown ?? (sectionKey !== "hero" ? content.description : undefined))?.trim(),
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const sections = await getPageSections("privacy", locale);
  const hero = sections.find(({ sectionKey }) => sectionKey === "hero")?.content;
  const policy = policyRows(sections)[0]?.content;
  return conversionMetadata(
    locale,
    "privacy",
    hero?.title || policy?.title || privacy[locale].title,
    hero?.description || privacy[locale].intro,
  );
}

/**
 * Privacy Policy Page — Volcanic Magma Editorial Architecture (alternating dark/light):
 * 1. Dark volcanic hero with Last Updated pill, two-tone display H1 & Obsidian Document Brief Console
 * 2. Warm ivory editorial reading band: sticky scroll-spy TOC + comfortable EN/AR legal prose
 * 3. Dark volcanic obsidian wave band: 4 privacy rights & data handling commitment cards
 * 4. Warm ivory footer-blended band: sculpted obsidian privacy contact card above SiteFooter CtaBanner
 */
export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, sections, t, tNav, tA11y, tFooter] = await Promise.all([
    getSiteSettings(locale),
    getPageSections("privacy", locale),
    getTranslations({ locale, namespace: "privacy" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "a11y" }),
    getTranslations({ locale, namespace: "footer" }),
  ]);

  const fallback = privacy[locale];
  const hero = sections.find(({ sectionKey }) => sectionKey === "hero")?.content;
  const policy = policyRows(sections);
  const pageTitle = hero?.title?.trim() || t("heroTitle");
  const plainTitle = hero?.title?.trim() || fallback.title;

  const formatOrdinal = (num: number) =>
    formatNumber(num, locale, { minimumIntegerDigits: 2, useGrouping: false });

  const entries: PrivacyClause[] = policy.length
    ? policy.map(({ content, sectionKey }, index) => ({
        id: `policy-${sectionKey}-${index + 1}`,
        number: formatOrdinal(index + 1),
        heading: content.title && content.title !== plainTitle ? content.title : undefined,
        html: renderMarkdown(content.body || content.markdown || content.description || "").html,
      }))
    : fallback.sections.map((section, index) => ({
        id: section.id,
        number: formatOrdinal(index + 1),
        heading: section.heading,
        paragraphs: section.paragraphs,
        bullets: "bullets" in section ? section.bullets : undefined,
      }));

  const lastUpdatedDate = formatDate(PRIVACY_LAST_UPDATED_ISO, locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const sectionsCountFormatted = t("console.sectionsCount", {
    count: entries.length,
    formatted: formatOrdinal(entries.length),
  });

  const rightsItems: PrivacyRightItem[] = RIGHT_KEYS.map((key, idx) => ({
    key,
    number: formatOrdinal(idx + 1),
    title: t(`rights.items.${key}.title`),
    body: t(`rights.items.${key}.body`),
    tag: t(`rights.items.${key}.tag`),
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
        : t("contact.directWhatsappLabel");
  const whatsappUrl =
    publicHttpLink(whatsapp) ?? (whatsappNumber ? `https://wa.me/${whatsappNumber}` : undefined);

  const directChannels: PrivacyDirectChannel[] = (
    [
      email
        ? {
            key: "email",
            label: t("contact.directEmailLabel"),
            value: email,
            href: `mailto:${email}`,
            ltr: true,
          }
        : null,
      whatsappUrl
        ? {
            key: "whatsapp",
            label: t("contact.directWhatsappLabel"),
            value: whatsappDisplay,
            href: whatsappUrl,
            ltr: Boolean(whatsappNumber),
          }
        : null,
    ] as (PrivacyDirectChannel | null)[]
  ).filter((item): item is PrivacyDirectChannel => item !== null);

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#fbf9f7] text-[#151c2c]">
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tFooter("privacy"), url: localizedPath(locale, "/privacy") },
        ])}
      />

      {/* 1. DARK VOLCANIC HERO WITH LAST-UPDATED DATE */}
      <PrivacyHero
        breadcrumbs={{
          ariaLabel: tA11y("breadcrumbs"),
          home: tNav("home"),
          current: tFooter("privacy"),
        }}
        eyebrow={hero?.eyebrow?.trim() || t("heroEyebrow")}
        lastUpdatedLabel={t("lastUpdatedLabel")}
        lastUpdatedDate={lastUpdatedDate}
        lastUpdatedIso={PRIVACY_LAST_UPDATED_ISO}
        title={pageTitle}
        description={hero?.description?.trim() || t("heroDescription")}
        primaryCta={{ href: "#policy-sections", label: t("heroPrimaryCta") }}
        secondaryCta={{ href: "#privacy-contact", label: t("heroSecondaryCta") }}
        highlights={{
          noTrackers: t("highlights.noTrackers"),
          privateFiles: t("highlights.privateFiles"),
          control: t("highlights.control"),
        }}
        console={{
          badge: t("console.badge"),
          subtitle: t("console.subtitle"),
          updatedTitle: t("console.updatedTitle"),
          sectionsTitle: t("console.sectionsTitle"),
          sectionsValue: sectionsCountFormatted,
          summaryTitle: t("console.summaryTitle"),
          summaryPoints: [
            t("console.summaryPoints.1"),
            t("console.summaryPoints.2"),
            t("console.summaryPoints.3"),
          ],
        }}
      />

      {/* 2. WARM IVORY EDITORIAL DOCUMENT WITH STICKY TOC */}
      <PrivacyDocument
        entries={entries}
        tocLabel={t("tocLabel")}
        lastUpdatedLabel={t("lastUpdatedLabel")}
        lastUpdatedDate={lastUpdatedDate}
        lastUpdatedIso={PRIVACY_LAST_UPDATED_ISO}
        sidebarCard={{
          eyebrow: t("sidebar.eyebrow"),
          title: t("sidebar.title"),
          body: t("sidebar.body"),
          ctaLabel: t("sidebar.cta"),
          email,
        }}
      />

      {/* 3. DARK VOLCANIC OBSIDIAN WAVE BAND — YOUR PRIVACY RIGHTS */}
      <PrivacyCommitments
        eyebrow={t("rights.eyebrow")}
        title={t("rights.title")}
        description={t("rights.description")}
        items={rightsItems}
        topOuterBg="#fbf9f7"
        bottomOuterBg="#fbf9f7"
      />

      {/* 4. WARM IVORY FOOTER-BLENDED BAND — PRIVACY CONTACT CARD */}
      <PrivacyContactCard
        eyebrow={t("contact.eyebrow")}
        title={t("contact.title")}
        description={t("contact.description")}
        highlights={[
          t("contact.highlights.human"),
          t("contact.highlights.requests"),
          t("contact.highlights.nda"),
        ]}
        cardTag={t("contact.cardTag")}
        cardTitle={t("contact.cardTitle")}
        cardBody={t("contact.cardBody")}
        email={email}
        emailCtaLabel={t("contact.emailCta")}
        contactCtaLabel={t("contact.contactCta")}
        faqCtaLabel={t("contact.faqCta")}
        directChannels={directChannels}
      />
    </main>
  );
}
