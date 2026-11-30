import type { Metadata } from "next";
import {
  CalendarCheck2,
  Compass,
  Eye,
  KeyRound,
  Languages,
  MessageSquare,
  Milestone,
  Presentation,
  ShieldCheck,
  Video,
} from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  ProcessCadence,
  ProcessFaq,
  ProcessHero,
  ProcessPrinciples,
  ProcessTimeline,
  StepIcon,
  type CadenceRhythm,
  type ProcessPhase,
  type ProcessPrincipleItem,
  type ToolingGroup,
} from "@/components/sections/process";
import { sectionRegistry } from "@/content/sections";
import { routing, type AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { breadcrumbListJsonLd, JsonLd } from "@/lib/jsonld";
import { buildMetadata, localizedPath } from "@/lib/seo";
import { getFaqs, getPageMeta, getPageSections } from "@/server/queries";

type Props = { params: Promise<{ locale: string }> };

const PHASE_SPECS = [
  { key: "discovery", icon: "Compass" },
  { key: "design", icon: "PenTool" },
  { key: "build", icon: "Code2" },
  { key: "qa", icon: "ShieldCheck" },
  { key: "launch", icon: "Rocket" },
  { key: "support", icon: "HeartHandshake" },
] as const;

const PRINCIPLE_SPECS = [
  { key: "clarity", icon: Compass },
  { key: "demos", icon: Eye },
  { key: "bilingual", icon: Languages },
  { key: "quality", icon: ShieldCheck },
  { key: "scope", icon: Milestone },
  { key: "ownership", icon: KeyRound },
] as const;

const RHYTHM_SPECS = [
  { key: "daily", icon: MessageSquare },
  { key: "weekly", icon: Presentation },
  { key: "reviews", icon: Video },
  { key: "signoff", icon: CalendarCheck2 },
] as const;

const TOOLING_GROUP_KEYS: ToolingGroup["key"][] = [
  "tracking",
  "design",
  "engineering",
  "comms",
  "qa",
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [t, pageMeta, sections] = await Promise.all([
    getTranslations({ locale, namespace: "process" }),
    getPageMeta("process", locale),
    getPageSections("process", locale),
  ]);
  const hero = sections.find((s) => s.sectionKey === "hero")?.content;
  return buildMetadata({
    locale,
    path: "/process",
    title: pageMeta?.title ?? t("title"),
    description: pageMeta?.description ?? hero?.description ?? t("heroDescription"),
    image: pageMeta?.image ?? null,
    noindex: pageMeta?.noindex,
    canonical: pageMeta?.canonical,
  });
}

export default async function ProcessPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale: AppLocale = rawLocale;
  setRequestLocale(locale);

  const [t, tNav, tCommon, sections, faqs] = await Promise.all([
    getTranslations({ locale, namespace: "process" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    getPageSections("process", locale),
    getFaqs({}, locale),
  ]);

  const section = (key: string) => sections.find((s) => s.sectionKey === key)?.content;
  const hero = section("hero");
  const cta = section("cta");
  const heroDefaults = sectionRegistry.process.hero.defaults;

  const customHeroTitle =
    hero?.title && hero.title !== heroDefaults.title[locale] ? hero.title : undefined;
  const customHeroDescription =
    hero?.description && hero.description !== heroDefaults.description[locale]
      ? hero.description
      : undefined;

  const formatOrdinal = (num: number) =>
    formatNumber(num, locale, { minimumIntegerDigits: 2, useGrouping: false });

  const phases: ProcessPhase[] = PHASE_SPECS.map((spec, idx) => {
    const number = formatOrdinal(idx + 1);
    const activities = (["1", "2", "3"] as const).map((k) =>
      t(`timeline.phases.${spec.key}.activities.${k}`),
    );
    const deliverables = (["1", "2", "3", "4"] as const).map((k) =>
      t(`timeline.phases.${spec.key}.deliverables.${k}`),
    );

    return {
      key: spec.key,
      number,
      stepLabel: t("step", { step: number }),
      title: t(`timeline.phases.${spec.key}.title`),
      duration: t(`timeline.phases.${spec.key}.duration`),
      owner: t(`timeline.phases.${spec.key}.owner`),
      summary: t(`timeline.phases.${spec.key}.summary`),
      activities,
      deliverables,
      exitGate: t(`timeline.phases.${spec.key}.exitGate`),
      icon: <StepIcon icon={spec.icon} className="size-5 sm:size-6" />,
    };
  });

  const principles: ProcessPrincipleItem[] = PRINCIPLE_SPECS.map((spec, idx) => ({
    key: spec.key,
    number: formatOrdinal(idx + 1),
    title: t(`principles.items.${spec.key}.title`),
    body: t(`principles.items.${spec.key}.body`),
    tag: t(`principles.items.${spec.key}.tag`),
    icon: spec.icon,
  }));

  const rhythms: CadenceRhythm[] = RHYTHM_SPECS.map((spec, idx) => ({
    key: spec.key,
    number: formatOrdinal(idx + 1),
    frequency: t(`cadence.rhythms.${spec.key}.frequency`),
    channel: t(`cadence.rhythms.${spec.key}.channel`),
    title: t(`cadence.rhythms.${spec.key}.title`),
    body: t(`cadence.rhythms.${spec.key}.body`),
    icon: spec.icon,
  }));

  const toolingGroups: ToolingGroup[] = TOOLING_GROUP_KEYS.map((key) => {
    const rawTools = t(`cadence.tooling.groups.${key}.tools`);
    const tools = rawTools
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);
    return {
      key,
      label: t(`cadence.tooling.groups.${key}.label`),
      tools,
    };
  });

  // Prioritize general process/engagement FAQs (kickoff, pricing, IP, post-launch, bilingual)
  const validFaqs = faqs.filter((f) => f.question.trim() && f.answerHtml.trim());
  const generalFaqs = validFaqs.filter((f) => f.category === "general");
  const questions = (generalFaqs.length >= 4 ? generalFaqs : validFaqs).slice(0, 6);

  const phasesCountLabel = t("phasesCount", { formatted: formatOrdinal(phases.length) });

  return (
    <main id="main-content" className="relative bg-[#f7f3f1] text-[#151c2c]">
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: tNav("home"), url: localizedPath(locale, "/") },
          { name: tNav("process"), url: localizedPath(locale, "/process") },
        ])}
      />

      {/* 1. DARK VOLCANIC HERO + 6-PHASE ROADMAP INDEX */}
      <ProcessHero
        eyebrow={hero?.eyebrow || t("heroEyebrow")}
        title={customHeroTitle || t("heroTitle")}
        description={customHeroDescription || t("heroDescription")}
        ctaLabel={cta?.ctaLabel || tCommon("discussProject")}
        stagesLabel={t("seeStages")}
        glanceLabel={t("glance")}
        glanceSubtitle={t("glanceSubtitle")}
        durationLabel={t("duration")}
        phasesCountLabel={phasesCountLabel}
        typicalTimelineLabel={t("typicalTimeline")}
        highlights={{
          demos: t("highlights.demos"),
          ownership: t("highlights.ownership"),
          bilingual: t("highlights.bilingual"),
        }}
        phases={phases.map(({ key, number, title, duration }) => ({
          key,
          number,
          title,
          duration,
        }))}
      />

      {/* 2. WARM PEARL — 6-PHASE INTERACTIVE TIMELINE WITH DELIVERABLES & DURATIONS */}
      <ProcessTimeline
        eyebrow={t("timeline.eyebrow")}
        title={t("timeline.title")}
        description={t("timeline.description")}
        phasesCountLabel={phasesCountLabel}
        typicalTimelineLabel={t("typicalTimeline")}
        navigatorTitle={t("timeline.navigatorTitle")}
        navigatorLead={t("timeline.navigatorLead")}
        startPhaseCta={t("timeline.startPhaseCta")}
        activitiesLabel={t("timeline.activitiesLabel")}
        deliverablesLabel={t("timeline.deliverablesLabel")}
        exitGateLabel={t("timeline.exitGateLabel")}
        durationLabel={t("duration")}
        phases={phases}
      />

      {/* 3. DARK VOLCANIC OBSIDIAN WAVE BAND — PRINCIPLES / HOW WE WORK */}
      <ProcessPrinciples
        eyebrow={t("principles.eyebrow")}
        title={t("principles.title")}
        description={t("principles.description")}
        ctaLabel={t("principles.cta")}
        items={principles}
        commitments={[
          t("principles.commitments.nda"),
          t("principles.commitments.direct"),
          t("principles.commitments.overlap"),
        ]}
      />

      {/* 4. WARM IVORY — TOOLS & COMMUNICATION CADENCE */}
      <ProcessCadence
        eyebrow={t("cadence.eyebrow")}
        title={t("cadence.title")}
        description={t("cadence.description")}
        rhythms={rhythms}
        tooling={{
          tag: t("cadence.tooling.tag"),
          title: t("cadence.tooling.title"),
          subtitle: t("cadence.tooling.subtitle"),
          groups: toolingGroups,
          footnote: t("cadence.tooling.footnote"),
        }}
      />

      {/* 5. WARM PEARL FOOTER-BLENDED FAQ (shared CtaBanner renders directly below in SiteFooter) */}
      <ProcessFaq
        kicker={t("faq.eyebrow")}
        title={t("faq.title")}
        lead={t("faq.description")}
        allLabel={t("allQuestions")}
        items={questions}
      />
    </main>
  );
}
