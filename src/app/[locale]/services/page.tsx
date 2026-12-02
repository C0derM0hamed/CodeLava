import { VolcanoImage } from "@/components/site/VolcanoImage";
import { CheckCircle2, Clock, Compass, Layers, Rocket, ShieldCheck, Target, Zap } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { conversionMetadata } from "@/components/sections/forms/page-data";
import { StepIcon } from "@/components/sections/process/step-icon";
import { serviceDisciplines } from "@/components/sections/services/disciplines";
import {
  ServiceBrushSwoosh,
  ServiceCodeTag,
  ServiceDisciplineGlyph,
  ServiceHeroBracket,
  ServiceLavaFissure,
  ServicePillCta,
  ServiceSectionHeading,
  ServiceSilkContour,
  ServiceWaveEdge,
  splitServiceHeadline,
} from "@/components/sections/services/ServicesPrimitives";
import {
  ServiceShowcase,
  type ServiceShowcaseItem,
} from "@/components/sections/services/ServiceShowcase";
import { resolveTechnologyBrand } from "@/components/sections/technologies/TechnologyLogo";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import {
  getPageSections,
  getProcessSteps,
  getServiceBySlug,
  getServices,
  getTechnologies,
} from "@/server/queries";
import "@/components/sections/services/services.css";

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const [t, sections] = await Promise.all([
    getTranslations({ locale, namespace: "services" }),
    getPageSections("services", locale),
  ]);
  return conversionMetadata(
    locale,
    "services",
    t("title"),
    sections.find(({ sectionKey }) => sectionKey === "hero")?.content.description,
  );
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common, processCopy, sections, services, steps, technologies] = await Promise.all([
    getTranslations("services"),
    getTranslations("common"),
    getTranslations("process"),
    getPageSections("services", locale),
    getServices(locale),
    getProcessSteps(locale),
    getTechnologies({}, locale),
  ]);

  // Enrich each service with its real DB deliverables & features via cached slug queries
  const serviceDetails = await Promise.all(
    services.map((service) => getServiceBySlug(service.slug, locale)),
  );

  const hero = sections.find(({ sectionKey }) => sectionKey === "hero")?.content;
  const intro = sections.find(({ sectionKey }) => sectionKey === "intro")?.content;
  const visibleSteps = steps.filter(({ title }) => title.trim()).slice(0, 4);
  const totalProjects = services.reduce((sum, s) => sum + (s.projectCount ?? 0), 0);

  const formatOrdinal = (num: number) =>
    formatNumber(num, locale, {
      minimumIntegerDigits: locale === "ar" ? 1 : 2,
      useGrouping: false,
    });

  const formatProjectsBadge = (count: number) =>
    t("projectsBadge", { count, formatted: formatNumber(count, locale) });

  const [heroLine1, heroLine2] = splitServiceHeadline(hero?.title || t("title"));

  const showcaseItems: ServiceShowcaseItem[] = services.map((service, index) => {
    const detail = serviceDetails[index];
    const allowedCategories = serviceDisciplines[service.slug] ?? [];
    const matchedTech = technologies
      .filter(({ category }) => allowedCategories.includes(category))
      .slice(0, 8)
      .map((tech) => ({
        slug: tech.slug,
        name: tech.name,
        brandColor: resolveTechnologyBrand(tech),
      }));

    return {
      id: service.id,
      slug: service.slug,
      ordinal: formatOrdinal(index + 1),
      title: service.title,
      tagline: service.tagline,
      summary: service.summary,
      icon: service.icon,
      projectCount: service.projectCount,
      projectBadge: service.projectCount > 0 ? formatProjectsBadge(service.projectCount) : null,
      deliverables: detail?.deliverables ?? [],
      featureTitles: (detail?.features ?? []).map((f) => f.title).filter(Boolean),
      technologies: matchedTech,
    };
  });

  const highlights = [
    { icon: Zap, label: t("highlights.faster") },
    { icon: Layers, label: t("highlights.smarter") },
    { icon: Target, label: t("highlights.impact") },
  ];

  const engagements = [
    {
      key: "discovery",
      ordinal: formatOrdinal(1),
      icon: Compass,
      tag: t("engagements.discovery.tag"),
      title: t("engagements.discovery.title"),
      body: t("engagements.discovery.body"),
      featured: false,
    },
    {
      key: "build",
      ordinal: formatOrdinal(2),
      icon: Rocket,
      tag: t("engagements.build.tag"),
      title: t("engagements.build.title"),
      body: t("engagements.build.body"),
      featured: true,
    },
    {
      key: "retainer",
      ordinal: formatOrdinal(3),
      icon: ShieldCheck,
      tag: t("engagements.retainer.tag"),
      title: t("engagements.retainer.title"),
      body: t("engagements.retainer.body"),
      featured: false,
    },
  ];

  return (
    <main id="main-content" className="relative bg-[#f7f3f1] text-[#151c2c]">
      {/* 1. DARK VOLCANIC PAGE HERO */}
      <section data-hero-dark="true" className="svc-hero">
        <VolcanoImage className="svc-hero__volcano" />
        <div aria-hidden="true" className="svc-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Left Editorial Hero Column */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <p className="svc-hero-eyebrow">
                <span className="svc-hero-eyebrow__label">{hero?.eyebrow || t("title")}</span>
                <span aria-hidden="true" className="svc-hero-eyebrow__streak" />
              </p>

              <h1 className="svc-title svc-title--hero svc-heading--dark">
                {heroLine1 ? <span className="svc-title__line1 text-white">{heroLine1}</span> : null}
                {heroLine2 ? (
                  <span className="svc-title__accent-wrap">
                    <span
                      className="svc-title__line2"
                      style={{
                        backgroundImage:
                          "linear-gradient(96deg, #ff9d3b 0%, #ff7a18 52%, #f25800 100%)",
                      }}
                    >
                      {heroLine2}
                    </span>
                    <ServiceBrushSwoosh />
                  </span>
                ) : null}
              </h1>

              {hero?.description ? (
                <p className="svc-lead !text-[#ebe0d8]/82">{hero.description}</p>
              ) : null}

              <ul className="svc-highlights" aria-label={t("capabilitiesEyebrow")}>
                {highlights.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <li key={idx} className="svc-highlight">
                      <span aria-hidden="true" className="svc-highlight__icon">
                        <Icon size={18} strokeWidth={2} />
                      </span>
                      <span className="svc-highlight__label">{item.label}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ServicePillCta
                  href="/quote"
                  label={common("requestQuote")}
                  variant="lava"
                  rings
                />
                {services.length > 0 ? (
                  <ServicePillCta
                    href="#services-catalog"
                    label={t("allServices")}
                    variant="dark-glass"
                    direction="down"
                  />
                ) : null}
              </div>
            </div>

            {/* Right Obsidian Command Index Card */}
            {services.length > 0 ? (
              <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
                <aside className="svc-index-card" aria-label={t("heroIndexTitle")}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
                    <div className="space-y-0.5">
                      <ServiceCodeTag label={t("heroIndexTitle")} />
                      <p className="pt-1 text-xs text-[#d6c9bf]/75">{t("heroIndexSubtitle")}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-white/14 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-[#f4ebe4] tabular-nums">
                        {t("disciplinesCount", { formatted: formatOrdinal(services.length) })}
                      </span>
                      {totalProjects > 0 ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a1f]/40 bg-[#ff7a14]/20 px-2.5 py-1 text-xs font-semibold text-[#ffe2c7] tabular-nums">
                          <Layers size={12} aria-hidden="true" className="text-[#ff9c3c]" />
                          <span>{formatProjectsBadge(totalProjects)}</span>
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <ol className="mt-2.5 divide-y divide-white/[0.08]">
                    {services.map((service, index) => (
                      <li key={service.id}>
                        <a
                          href={`#discipline-${service.slug}`}
                          data-cursor="pointer"
                          className="svc-index-row group"
                        >
                          <span aria-hidden="true" className="svc-index-row__icon">
                            <ServiceDisciplineGlyph
                              slug={service.slug}
                              iconName={service.icon}
                              size={18}
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-display text-[0.95rem] font-semibold text-[#fbf7f2] transition-colors group-hover:text-[#ffb066]">
                              {service.title}
                            </span>
                          </span>
                          <span
                            dir="ltr"
                            className="hidden shrink-0 font-mono text-xs font-semibold text-[#ffb066]/75 tabular-nums sm:inline"
                          >
                            {formatOrdinal(index + 1)}
                          </span>
                          <span aria-hidden="true" className="svc-index-row__arrow">
                            <ArrowRightIcon
                              size={13}
                              className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                            />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </aside>
              </Reveal>
            ) : null}
          </div>
        </div>
      </section>

      {/* Luminous Wave Transition with </> Emblem: Dark Hero -> Warm Pearl */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#f7f3f1" innerBg="#0c080d" />

      {/* 2. WARM PEARL — RICH SERVICES SHOWCASE */}
      <section
        id="services-catalog"
        aria-labelledby="services-showcase-title"
        className="svc-band svc-band--pearl scroll-mt-[calc(var(--header-h)+1rem)]"
      >
        <div className="container-lava space-y-[var(--space-heading)]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <ServiceSectionHeading
              eyebrow={t("capabilitiesEyebrow")}
              title={t("showcaseTitle")}
              description={t("showcaseLead")}
              titleId="services-showcase-title"
              size="lg"
            />
            {totalProjects > 0 ? (
              <div className="inline-flex w-fit items-center gap-3 rounded-full border border-[#151c2c]/10 bg-white/88 px-5 py-2.5 shadow-[0_10px_24px_-14px_rgba(32,20,18,0.14)]">
                <span aria-hidden="true" className="font-mono text-xs font-bold text-[#c2470a]">
                  &lt;/&gt;
                </span>
                <span className="text-sm font-semibold text-[#151c2c] tabular-nums">
                  {t("disciplinesCount", { formatted: formatOrdinal(services.length) })}
                </span>
                <span aria-hidden="true" className="h-4 w-px bg-[#151c2c]/14" />
                <span className="text-sm font-semibold text-[#c2470a] tabular-nums">
                  {formatProjectsBadge(totalProjects)}
                </span>
              </div>
            ) : null}
          </div>

          {showcaseItems.length > 0 ? (
            <ServiceShowcase
              items={showcaseItems}
              labels={{
                allDisciplines: t("allDisciplines"),
                allCountFormatted: formatOrdinal(services.length),
                keyDeliverables: t("keyDeliverables"),
                coreStack: t("coreStack"),
                exploreAction: t("viewService"),
                scopeAction: t("scopeThis"),
                filterAriaLabel: t("allServices"),
              }}
            />
          ) : (
            <div className="grid min-h-48 place-items-center rounded-[24px] border border-[#151c2c]/10 bg-white/80 p-8 text-center text-[#52596a]">
              <p>{t("empty")}</p>
            </div>
          )}
        </div>
      </section>

      {/* 3. DARK VOLCANIC OBSIDIAN BAND — DELIVERY PROCESS */}
      {visibleSteps.length > 0 ? (
        <section aria-labelledby="services-process-title" className="svc-volcanic-band">
          <ServiceWaveEdge position="top" emblem outerBg="#f7f3f1" innerBg="#1d1310" />

          <div className="svc-volcanic-band__body">
            <div aria-hidden="true" className="svc-volcanic-band__grid" />
            <div className="container-lava relative z-10 space-y-[var(--space-heading)]">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <ServiceSectionHeading
                  eyebrow={t("processEyebrow")}
                  title={t("processTitle")}
                  titleId="services-process-title"
                  surface="dark"
                  size="md"
                />
                <ServicePillCta
                  href="/process"
                  label={processCopy("seeStages")}
                  variant="dark-glass"
                />
              </div>

              <div className="relative">
                {/* Connecting molten filament on desktop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-12 z-0 hidden h-[1.5px] bg-[image:var(--gradient-heat-seam)] opacity-85 lg:block"
                />
                <ol className="relative z-10 grid gap-[var(--space-grid)] sm:grid-cols-2 lg:grid-cols-4">
                  {visibleSteps.map(({ id, title, description, duration, icon }, index) => (
                    <Reveal as="li" mode="block" delay={index * 70} key={id} className="min-w-0">
                      <div className="svc-process-card">
                        <div className="flex items-center justify-between gap-3">
                          <span aria-hidden="true" className="svc-process-card__icon">
                            <StepIcon icon={icon} className="size-5" />
                          </span>
                          <span
                            dir="ltr"
                            className="font-mono text-sm font-bold text-[#ff9a3c] tabular-nums"
                          >
                            {formatOrdinal(index + 1)}
                          </span>
                        </div>
                        <h3 className="mt-6 font-display text-lg font-bold leading-snug text-white">
                          {title}
                        </h3>
                        {description ? (
                          <p className="mt-2.5 text-sm leading-relaxed text-[#e2d7cf]/80">
                            {description}
                          </p>
                        ) : null}
                        {duration ? (
                          <span className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-full border border-[#ff8a1f]/32 bg-[#ff7a14]/15 px-3 py-1 text-xs font-semibold text-[#ffd1a3] pt-1 mt-6">
                            <Clock aria-hidden="true" className="size-3.5 text-[#ff9436]" />
                            <span>{duration}</span>
                          </span>
                        ) : null}
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </div>

              {/* Glassy Engineering Commitments Pill Bar */}
              <ul className="svc-commit-bar" aria-label={t("processEyebrow")}>
                {[
                  t("commitments.bilingual"),
                  t("commitments.demos"),
                  t("commitments.handover"),
                ].map((commitment, idx) => (
                  <li
                    key={idx}
                    className="inline-flex items-center gap-2.5 text-sm font-medium text-[#f7ece4]"
                  >
                    <CheckCircle2
                      size={17}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="shrink-0 text-[#ff8f26]"
                    />
                    <span>{commitment}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ServiceWaveEdge position="bottom" outerBg="#fbf9f7" innerBg="#1a110e" />
        </section>
      ) : null}

      {/* 4. WARM IVORY — FIND THE RIGHT SCOPE & ENGAGEMENT MODELS */}
      <section aria-labelledby="services-scope-title" className="svc-band svc-band--ivory svc-band--footer-blend">
        <div className="container-lava">
          <div className="grid items-center gap-[var(--space-split)] xl:grid-cols-12">
            <div className="space-y-8 xl:col-span-5">
              <ServiceSectionHeading
                eyebrow={t("engagementEyebrow")}
                title={intro?.title || t("engagementEyebrow")}
                description={intro?.description}
                titleId="services-scope-title"
                size="md"
              />
              <ServicePillCta
                href="/quote"
                label={common("requestQuote")}
                variant="obsidian"
                rings
              />
            </div>

            <div className="min-w-0 xl:col-span-7">
              <ul className="grid gap-5 md:grid-cols-3">
                {engagements.map((model, idx) => {
                  const Icon = model.icon;
                  return (
                    <Reveal as="li" mode="block" delay={idx * 70} key={model.key} className="min-w-0">
                      <Link
                        href="/quote"
                        data-cursor="pointer"
                        className={cn(
                          "svc-engage-card group h-full",
                          model.featured && "svc-engage-card--featured",
                        )}
                      >
                        {model.featured ? <ServiceLavaFissure /> : <ServiceSilkContour />}

                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "inline-grid size-11 place-items-center rounded-[14px] border",
                              model.featured
                                ? "border-[#ff8a1f]/45 bg-[#ff7a14]/20 text-[#ff9c3c]"
                                : "border-[#ff8a1f]/20 bg-[#fff3ea] text-[#e45500]",
                            )}
                          >
                            <Icon size={21} strokeWidth={1.9} />
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold whitespace-nowrap",
                              model.featured
                                ? "border-[#ff8a1f]/45 bg-[#3a1d0f]/75 text-[#ffe2c7]"
                                : "border-[#f26c16]/25 bg-[#fff6ef] text-[#b83d00]",
                            )}
                          >
                            {model.tag}
                          </span>
                        </div>

                        <div className="relative z-10 space-y-2">
                          <h3
                            className={cn(
                              "font-display text-lg font-bold leading-snug",
                              model.featured ? "text-white" : "text-[#131826]",
                            )}
                          >
                            {model.title}
                          </h3>
                          <p
                            className={cn(
                              "text-[0.88rem] leading-relaxed",
                              model.featured ? "text-[#f2e5dc]/82" : "text-[#4e5567]",
                            )}
                          >
                            {model.body}
                          </p>
                        </div>

                        <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-4">
                          <span aria-hidden="true" className="svc-card-index-wrap">
                            <span
                              dir="ltr"
                              className={cn(
                                "svc-card-index",
                                model.featured && "!text-[#ff9230]",
                              )}
                            >
                              {model.ordinal}
                            </span>
                            <span className="svc-card-rule" />
                          </span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "inline-grid size-9 place-items-center rounded-full border transition-transform duration-300 group-hover:scale-105",
                              model.featured
                                ? "border-[#ffce92]/45 bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] text-white shadow-[0_0_16px_rgba(255,114,20,0.65)]"
                                : "border-[#151c2c]/14 bg-white/85 text-[#151c2c] group-hover:border-transparent group-hover:bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] group-hover:text-white",
                            )}
                          >
                            <ArrowRightIcon
                              size={15}
                              className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                            />
                          </span>
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
