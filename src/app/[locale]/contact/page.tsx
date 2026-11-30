import { headers } from "next/headers";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ContactFaq,
  ContactHero,
  ContactNextSteps,
  ContactWorkspace,
  type ContactChannelItem,
  type ContactHeroQuickChannel,
  type ContactNextStepItem,
  type ContactNextStepKey,
  type ContactOfficeItem,
} from "@/components/sections/contact";
import { ContactForm } from "@/components/sections/forms/ContactForm";
import { formCopy } from "@/components/sections/forms/copy";
import { readNativeLead } from "@/components/sections/forms/native";
import {
  campaignQuery,
  conversionMetadata,
  formOpenedAt,
  publicHttpLink,
  type SearchParams,
} from "@/components/sections/forms/page-data";
import { detectSocialNetwork } from "@/components/ui/Icons";
import { sectionRegistry } from "@/content/sections";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { breadcrumbListJsonLd, JsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/seo";
import { getFaqs, getPageSections, getSiteSettings } from "@/server/queries";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/forms/conversion.css";
import "@/components/sections/contact/contact.css";

type Props = { params: Promise<{ locale: AppLocale }>; searchParams: Promise<SearchParams> };

const SOCIAL_LABELS: Record<string, string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  x: "X",
  behance: "Behance",
  dribbble: "Dribbble",
  upwork: "Upwork",
};

const NEXT_STEP_KEYS: ContactNextStepKey[] = ["s1", "s2", "s3", "s4"];

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  const hero = (await getPageSections("contact", locale)).find(
    ({ sectionKey }) => sectionKey === "hero",
  )?.content;
  const heroDefaults = sectionRegistry.contact.hero.defaults;
  const customDescription =
    hero?.description && hero.description !== heroDefaults.description[locale]
      ? hero.description
      : t("heroDescription");
  return conversionMetadata(locale, "contact", t("title"), customDescription);
}

/**
 * Contact Page — Volcanic Magma Editorial Architecture (alternating dark/light):
 * 1. Dark volcanic hero with glowing bracket, two-tone H1 & Obsidian Direct-Desk Console
 * 2. Warm pearl workspace: Sculpted porcelain ContactForm + Direct Channels, Offices, Socials & Quote Switcher
 * 3. Dark volcanic obsidian wave band: "What happens next" 4-step journey + Reassurance commitments
 * 4. Warm ivory footer-blended band: Compact pre-contact FAQ accordion
 * Note: Shared CtaBanner is skipped on /contact (SiteFooter hideCtaOn) to avoid a self-loop.
 */
export default async function ContactPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [query, settings, sections, faqs, t, tNav, common, aside, requestHeaders] =
    await Promise.all([
      searchParams,
      getSiteSettings(locale),
      getPageSections("contact", locale),
      getFaqs({}, locale),
      getTranslations("contact"),
      getTranslations("nav"),
      getTranslations("common"),
      getTranslations("reassurance"),
      headers(),
    ]);

  const hero = sections.find(({ sectionKey }) => sectionKey === "hero")?.content;
  const intro = sections.find(({ sectionKey }) => sectionKey === "intro")?.content;
  const heroDefaults = sectionRegistry.contact.hero.defaults;
  const introDefaults = sectionRegistry.contact.intro.defaults;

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

  const contact = settings.contact;
  const email = contact.email?.trim();
  const phone = contact.phone?.trim();
  const whatsapp = contact.whatsapp?.trim();
  const whatsappNumber =
    whatsapp && /^\+?[\d\s().-]+$/.test(whatsapp) ? whatsapp.replace(/\D/g, "") : "";
  const whatsappDisplay =
    whatsappNumber && phone && phone.replace(/\D/g, "") === whatsappNumber
      ? phone
      : whatsappNumber
        ? whatsapp!
        : t("whatsapp");
  const whatsappUrl =
    publicHttpLink(whatsapp) ?? (whatsappNumber ? `https://wa.me/${whatsappNumber}` : undefined);
  const mapUrl = publicHttpLink(contact.mapUrl) ?? publicHttpLink(contact.map);
  const address = contact.address?.trim();
  const hours = contact.hours?.trim();

  const quickChannels: ContactHeroQuickChannel[] = (
    [
      email
        ? {
            key: "email",
            label: t("email"),
            value: email,
            href: `mailto:${email}`,
            ltr: true,
          }
        : null,
      whatsappUrl
        ? {
            key: "whatsapp",
            label: t("whatsapp"),
            value: whatsappDisplay,
            href: whatsappUrl,
            ltr: Boolean(whatsappNumber),
            badge: t("console.whatsappFast"),
          }
        : null,
      phone
        ? {
            key: "phone",
            label: t("phone"),
            value: phone,
            href: `tel:${phone.replace(/[^+\d]/g, "")}`,
            ltr: true,
          }
        : null,
    ] as (ContactHeroQuickChannel | null)[]
  ).filter((item): item is ContactHeroQuickChannel => item !== null);

  const channels: ContactChannelItem[] = (
    [
      email
        ? {
            key: "email",
            kind: "email",
            label: t("email"),
            value: email,
            hint: t("workspace.emailHint"),
            href: `mailto:${email}`,
            ltr: true,
          }
        : null,
      phone
        ? {
            key: "phone",
            kind: "phone",
            label: t("phone"),
            value: phone,
            hint: t("workspace.phoneHint"),
            href: `tel:${phone.replace(/[^+\d]/g, "")}`,
            ltr: true,
          }
        : null,
      whatsappUrl
        ? {
            key: "whatsapp",
            kind: "whatsapp",
            label: t("whatsapp"),
            value: whatsappDisplay,
            hint: t("workspace.whatsappHint"),
            href: whatsappUrl,
            ltr: Boolean(whatsappNumber),
            badge: t("console.whatsappFast"),
          }
        : null,
      {
        key: "response",
        kind: "response",
        label: t("workspace.responseLabel"),
        value: t("workspace.responseValue"),
      },
      hours
        ? {
            key: "hours",
            kind: "hours",
            label: t("hours"),
            value: hours,
          }
        : null,
    ] as (ContactChannelItem | null)[]
  ).filter((item): item is ContactChannelItem => item !== null);

  const offices: ContactOfficeItem[] = [
    {
      key: "riyadh",
      city: t("workspace.offices.riyadh.city"),
      region: t("workspace.offices.riyadh.region"),
      detail: t("workspace.offices.riyadh.detail"),
      mapHref: mapUrl,
      mapLabel: mapUrl ? t("map") : undefined,
    },
    {
      key: "cairo",
      city: t("workspace.offices.cairo.city"),
      region: t("workspace.offices.cairo.region"),
      detail: t("workspace.offices.cairo.detail"),
    },
    {
      key: "global",
      city: t("workspace.offices.global.city"),
      region: t("workspace.offices.global.region"),
      detail: t("workspace.offices.global.detail"),
    },
  ];

  const socials = Object.entries(settings.socials).flatMap(([key, value]) => {
    const href = publicHttpLink(value);
    const label =
      SOCIAL_LABELS[key] ??
      (key === "mostaql"
        ? locale === "ar"
          ? "مستقل"
          : "Mostaql"
        : locale === "ar"
          ? "الموقع الإلكتروني"
          : "Website");
    return href
      ? [
          {
            key,
            label,
            href,
            network: detectSocialNetwork(key) ?? detectSocialNetwork(href) ?? undefined,
          },
        ]
      : [];
  });

  const formatOrdinal = (num: number) =>
    formatNumber(num, locale, { minimumIntegerDigits: 2, useGrouping: false });

  const nextSteps: ContactNextStepItem[] = NEXT_STEP_KEYS.map((key, idx) => ({
    key,
    number: formatOrdinal(idx + 1),
    timing: t(`nextSteps.steps.${key}.timing`),
    title: t(`nextSteps.steps.${key}.title`),
    body: t(`nextSteps.steps.${key}.body`),
  }));

  const commitments = [
    { title: aside("reply.title"), body: aside("reply.body") },
    { title: aside("nda.title"), body: aside("nda.body") },
    { title: aside("bilingual.title"), body: aside("bilingual.body") },
    { title: aside("free.title"), body: aside("free.body") },
  ];

  const validFaqs = faqs.filter((f) => f.question.trim() && f.answerHtml.trim());
  const generalFaqs = validFaqs.filter((f) => f.category === "general");
  const faqItems = (generalFaqs.length >= 4 ? generalFaqs : validFaqs).slice(0, 5);

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#f7f3f1] text-[#151c2c]">
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tNav("contact"), url: localizedPath(locale, "/contact") },
        ])}
      />

      {/* 1. DARK VOLCANIC HERO + OBSIDIAN DIRECT-DESK CONSOLE */}
      <ContactHero
        eyebrow={hero?.eyebrow && hero.eyebrow !== heroDefaults.eyebrow[locale] ? hero.eyebrow : t("heroEyebrow")}
        statusBadge={t("heroStatus")}
        title={customHeroTitle || t("heroTitle")}
        description={customHeroDescription || t("heroDescription")}
        primaryCta={{ href: "#contact-form", label: t("heroPrimaryCta") }}
        secondaryCta={{ href: "/quote", label: t("heroSecondaryCta") }}
        highlights={{
          reply: t("heroHighlights.reply"),
          nda: t("heroHighlights.nda"),
          bilingual: t("heroHighlights.bilingual"),
        }}
        console={{
          badge: t("console.badge"),
          subtitle: t("console.subtitle"),
          responseLabel: t("console.responseLabel"),
          responseValue: t("console.responseValue"),
          zonesLabel: t("console.zonesLabel"),
          zonesValue: t("console.zonesValue"),
          channelsLabel: t("console.channelsLabel"),
          hoursLabel: t("console.hoursLabel"),
          hoursValue: hours,
          quickChannels,
        }}
      />

      {/* 2. WARM PEARL — CONTACT FORM + CHANNELS, OFFICES, SOCIALS & QUOTE SWITCHER */}
      <ContactWorkspace
        eyebrow={t("workspace.eyebrow")}
        title={t("workspace.title")}
        description={t("workspace.description")}
        slaBadge={t("workspace.slaBadge")}
        formTag={t("workspace.formTag")}
        formTitle={customIntroTitle || t("formTitle")}
        formDescription={customIntroDescription || intro?.description}
        formSlaValue={t("console.responseValue")}
        formTrust={[
          t("workspace.formTrust.direct"),
          t("workspace.formTrust.nda"),
          t("workspace.formTrust.noObligation"),
        ]}
        formSlot={
          <ContactForm
            locale={locale}
            campaign={campaignQuery(query)}
            startedAt={formOpenedAt()}
            initialReferrer={requestHeaders.get("referer") ?? ""}
            nativeResult={readNativeLead(query.result, "contact", locale)}
          />
        }
        channelsEyebrow={t("workspace.channelsEyebrow")}
        channelsTitle={t("workspace.channelsTitle")}
        channelsAriaLabel={formCopy(locale, "contactChannels")}
        channels={channels}
        officesEyebrow={t("workspace.officesEyebrow")}
        officesTitle={t("workspace.officesTitle")}
        addressSummary={address}
        offices={offices}
        socialsLabel={t("workspace.socialsLabel")}
        socialsAriaLabel={formCopy(locale, "socials")}
        socials={socials}
        quoteCard={{
          tag: t("workspace.quoteTag"),
          title: t("quoteCardTitle"),
          body: t("quoteCardBody"),
          ctaLabel: common("requestQuote"),
        }}
      />

      {/* 3. DARK VOLCANIC OBSIDIAN WAVE BAND — WHAT HAPPENS NEXT + REASSURANCE */}
      <ContactNextSteps
        eyebrow={t("nextSteps.eyebrow")}
        title={t("nextSteps.title")}
        description={t("nextSteps.description")}
        ctaLabel={t("nextSteps.cta")}
        steps={nextSteps}
        commitments={commitments}
        topOuterBg="#f7f3f1"
        bottomOuterBg={faqItems.length > 0 ? "#fbf9f7" : "#f6f5f3"}
      />

      {/* 4. WARM IVORY FOOTER-BLENDED BAND — COMPACT CONTACT FAQ */}
      <ContactFaq
        eyebrow={t("faq.eyebrow")}
        title={t("faq.title")}
        description={t("faq.description")}
        allLabel={t("faq.allQuestions")}
        helpCard={{
          tag: t("faq.helpTag"),
          title: t("faq.helpTitle"),
          body: t("faq.helpBody"),
          ctaLabel: t("faq.helpCta"),
          ctaHref: "/quote",
        }}
        items={faqItems}
      />
    </main>
  );
}
