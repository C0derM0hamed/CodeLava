import { headers } from "next/headers";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  QuoteHero,
  QuoteNextSteps,
  QuoteWorkspace,
  type QuoteDeliverableItem,
  type QuoteNextStepItem,
  type QuoteNextStepKey,
  type QuoteQuickChannel,
} from "@/components/sections/quote";
import { readNativeLead } from "@/components/sections/forms/native";
import { QuoteForm } from "@/components/sections/forms/QuoteForm";
import {
  campaignQuery,
  conversionMetadata,
  formOpenedAt,
  publicHttpLink,
  type SearchParams,
} from "@/components/sections/forms/page-data";
import { sectionRegistry } from "@/content/sections";
import type { AppLocale } from "@/i18n/routing";
import { countryName, formatNumber } from "@/lib/i18n-content";
import { breadcrumbListJsonLd, JsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/seo";
import { getPageSections, getServices, getSiteSettings } from "@/server/queries";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/forms/conversion.css";
import "@/components/sections/quote/quote.css";

type Props = { params: Promise<{ locale: AppLocale }>; searchParams: Promise<SearchParams> };

// ISO 3166-1 alpha-2. Intl.DisplayNames localizes the entries but cannot enumerate them.
const countryCodes = (
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
  "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ " +
  "TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ");

const NEXT_STEP_KEYS: QuoteNextStepKey[] = ["s1", "s2", "s3", "s4"];

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "quote" });
  const hero = (await getPageSections("quote", locale)).find(
    ({ sectionKey }) => sectionKey === "hero",
  )?.content;
  const heroDefaults = sectionRegistry.quote.hero.defaults;
  const customDescription =
    hero?.description && hero.description !== heroDefaults.description[locale]
      ? hero.description
      : t("heroDescription");
  return conversionMetadata(locale, "quote", t("title"), customDescription);
}

/**
 * Quote Request Page — Volcanic Magma Editorial Architecture (dark -> light -> dark):
 * 1. Dark volcanic hero with glowing bracket, two-tone H1 & Obsidian Proposal Blueprint Console
 * 2. Warm pearl workspace: Sculpted porcelain multi-step QuoteForm + Sticky Trust Dossier
 *    (what you get, response time, NDA) and Quick Contact switcher
 * 3. Dark volcanic obsidian wave band: "What happens next" 4-step sequence + Reassurance commitments
 * Note: Shared CtaBanner is skipped automatically on /quote via SiteFooter (hideCtaOn).
 */
export default async function QuotePage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [query, sections, services, settings, t, tNav, tContact, aside, requestHeaders] =
    await Promise.all([
      searchParams,
      getPageSections("quote", locale),
      getServices(locale),
      getSiteSettings(locale),
      getTranslations("quote"),
      getTranslations("nav"),
      getTranslations("contact"),
      getTranslations("reassurance"),
      headers(),
    ]);

  const hero = sections.find(({ sectionKey }) => sectionKey === "hero")?.content;
  const intro = sections.find(({ sectionKey }) => sectionKey === "intro")?.content;
  const heroDefaults = sectionRegistry.quote.hero.defaults;
  const introDefaults = sectionRegistry.quote.intro.defaults;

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

  const collator = new Intl.Collator(locale);
  const countries = countryCodes
    .map((value) => ({ value, label: countryName(value, locale) }))
    .sort((a, b) => collator.compare(a.label, b.label));

  const email = settings.contact.email?.trim();
  const phone = settings.contact.phone?.trim();
  const whatsapp = settings.contact.whatsapp?.trim();
  const whatsappNumber =
    whatsapp && /^\+?[\d\s().-]+$/.test(whatsapp) ? whatsapp.replace(/\D/g, "") : "";
  const whatsappDisplay =
    whatsappNumber && phone && phone.replace(/\D/g, "") === whatsappNumber
      ? phone
      : whatsappNumber
        ? whatsapp!
        : tContact("whatsapp");
  const whatsappUrl =
    publicHttpLink(whatsapp) ?? (whatsappNumber ? `https://wa.me/${whatsappNumber}` : undefined);

  const quickChannels: QuoteQuickChannel[] = (
    [
      email
        ? {
            key: "email",
            label: tContact("email"),
            value: email,
            href: `mailto:${email}`,
            ltr: true,
          }
        : null,
      whatsappUrl
        ? {
            key: "whatsapp",
            label: tContact("whatsapp"),
            value: whatsappDisplay,
            href: whatsappUrl,
            ltr: Boolean(whatsappNumber),
          }
        : null,
    ] as (QuoteQuickChannel | null)[]
  ).filter((item): item is QuoteQuickChannel => item !== null);

  const deliverables: QuoteDeliverableItem[] = [
    {
      key: "scope",
      title: t("trust.deliverables.d1Title"),
      body: t("trust.deliverables.d1Body"),
    },
    {
      key: "timeline",
      title: t("trust.deliverables.d2Title"),
      body: t("trust.deliverables.d2Body"),
    },
    {
      key: "budget",
      title: t("trust.deliverables.d3Title"),
      body: t("trust.deliverables.d3Body"),
    },
  ];

  const formatOrdinal = (num: number) =>
    formatNumber(num, locale, { minimumIntegerDigits: 2, useGrouping: false });

  const nextSteps: QuoteNextStepItem[] = NEXT_STEP_KEYS.map((key, idx) => ({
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

  return (
    <main id="main-content" className="relative overflow-x-clip bg-[#f7f3f1] text-[#151c2c]">
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tNav("quote"), url: localizedPath(locale, "/quote") },
        ])}
      />

      {/* 1. DARK VOLCANIC HERO + OBSIDIAN PROPOSAL BLUEPRINT CONSOLE */}
      <QuoteHero
        eyebrow={customHeroEyebrow || t("heroEyebrow")}
        statusBadge={t("heroStatus")}
        title={customHeroTitle || t("heroTitle")}
        description={customHeroDescription || t("heroDescription")}
        primaryCta={{ href: "#quote-wizard", label: t("heroPrimaryCta") }}
        secondaryCta={{ href: "/contact", label: t("heroSecondaryCta") }}
        highlights={{
          reply: t("heroHighlights.reply"),
          nda: t("heroHighlights.nda"),
          noObligation: t("heroHighlights.noObligation"),
        }}
        console={{
          badge: t("console.badge"),
          subtitle: t("console.subtitle"),
          timeLabel: t("console.timeLabel"),
          timeValue: t("console.timeValue"),
          replyLabel: t("console.replyLabel"),
          replyValue: t("console.replyValue"),
          includesLabel: t("console.includesLabel"),
          includes: [
            t("console.includes.scope"),
            t("console.includes.timeline"),
            t("console.includes.budget"),
          ],
          autosave: t("console.autosave"),
        }}
      />

      {/* 2. WARM PEARL — MULTI-STEP QUOTE WIZARD + STICKY TRUST PANEL */}
      <QuoteWorkspace
        eyebrow={t("workspace.eyebrow")}
        title={t("workspace.title")}
        description={t("workspace.description")}
        autosaveBadge={t("workspace.autosaveBadge")}
        formTag={t("workspace.formTag")}
        formTitle={customIntroTitle || t("workspace.formTitle")}
        formDescription={customIntroDescription || t("workspace.formDescription")}
        formSla={t("workspace.formSla")}
        wizardSlot={
          <QuoteForm
            key={typeof query.service === "string" ? query.service : ""}
            locale={locale}
            preselected={services.find(({ slug }) => slug === query.service)?.id}
            services={services.map(({ id, title, tagline, icon }) => ({
              id,
              title,
              tagline,
              icon,
            }))}
            countries={countries}
            campaign={campaignQuery(query)}
            startedAt={formOpenedAt()}
            initialReferrer={requestHeaders.get("referer") ?? ""}
            nativeResult={readNativeLead(query.result, "quote", locale)}
          />
        }
        trust={{
          badge: t("trust.badge"),
          title: t("trust.title"),
          deliverables,
          responseLabel: t("trust.responseLabel"),
          responseTitle: t("trust.responseTitle"),
          responseBody: t("trust.responseBody"),
          ndaLabel: t("trust.ndaLabel"),
          ndaTitle: t("trust.ndaTitle"),
          ndaBody: t("trust.ndaBody"),
          extraPillars: [aside("bilingual.title"), aside("free.title")],
        }}
        quickHelp={{
          title: t("trust.quickTitle"),
          body: t("trust.quickBody"),
          ctaLabel: t("trust.quickCta"),
          channels: quickChannels,
        }}
      />

      {/* 3. DARK VOLCANIC OBSIDIAN WAVE BAND — WHAT HAPPENS NEXT + COMMITMENTS */}
      <QuoteNextSteps
        eyebrow={t("nextSteps.eyebrow")}
        title={t("nextSteps.title")}
        description={t("nextSteps.description")}
        ctaLabel={t("nextSteps.cta")}
        steps={nextSteps}
        commitments={commitments}
        topOuterBg="#f7f3f1"
      />
    </main>
  );
}
