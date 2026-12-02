import { VolcanoImage } from "@/components/site/VolcanoImage";
import { Check, Clock, Layers } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { FaqGroups } from "@/components/sections/faq/FaqGroups";
import { StepIcon } from "@/components/sections/process/step-icon";
import { serviceDisciplines } from "@/components/sections/services/disciplines";
import { ServiceIcon } from "@/components/sections/services/service-icons";
import { ServiceImage } from "@/components/sections/services/ServiceImage";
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
import { ServiceTiles } from "@/components/sections/services/ServiceTiles";
import { TechnologyLogo } from "@/components/sections/technologies/TechnologyLogo";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { JsonLd, breadcrumbListJsonLd, serviceJsonLd } from "@/lib/jsonld";
import { formatNumber } from "@/lib/i18n-content";
import { buildMetadata, localizedPath } from "@/lib/seo";
import {
  getAllSlugs,
  getFaqs,
  getProcessSteps,
  getServiceBySlug,
  getServices,
  getTechnologies,
} from "@/server/queries";
import "@/components/sections/forms/conversion.css";
import "@/components/sections/services/services.css";

type Props = { params: Promise<{ locale: AppLocale; slug: string }> };

export async function generateStaticParams({ params }: { params: { locale?: string } }) {
  const locales = hasLocale(routing.locales, params.locale) ? [params.locale] : routing.locales;
  const { services } = await getAllSlugs();
  return locales.flatMap((locale) => services.map(({ slug }) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const service = await getServiceBySlug(slug, locale);
  if (!service) notFound();
  return buildMetadata({
    locale,
    path: `/services/${slug}`,
    title: service.seo.title || service.title,
    description: service.seo.description || service.summary || service.tagline,
    image: service.seo.image ?? service.cover,
    canonical: service.seo.canonical,
    noindex: service.seo.noindex,
  });
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const service = await getServiceBySlug(slug, locale);
  if (!service) notFound();

  const [t, common, processCopy, faqCopy, workCopy, nav, homeCopy, steps, faqs, allServices, technologies] =
    await Promise.all([
      getTranslations("services"),
      getTranslations("common"),
      getTranslations("process"),
      getTranslations("faq"),
      getTranslations("work"),
      getTranslations("nav"),
      getTranslations("home"),
      getProcessSteps(locale),
      getFaqs({ category: slug }, locale),
      getServices(locale),
      getTechnologies({}, locale),
    ]);

  const quoteHref = `/quote?service=${encodeURIComponent(slug)}`;
  const url = localizedPath(locale, `/services/${slug}`);
  const serviceQuestions = faqs.filter(({ question, answerHtml }) => question && answerHtml);
  const projects = service.relatedProjects;
  const visibleSteps = steps.filter(({ title }) => title.trim()).slice(0, 4);
  const related = allServices.filter((item) => item.slug !== slug).slice(0, 3);
  const stack = technologies
    .filter(({ category }) => serviceDisciplines[slug]?.includes(category))
    .slice(0, 12);
  const hasBody = Boolean(service.bodyHtml);
  const hasDeliverables = service.deliverables.length > 0;

  const formatOrdinal = (num: number) =>
    formatNumber(num, locale, {
      minimumIntegerDigits: locale === "ar" ? 1 : 2,
      useGrouping: false,
    });

  const formatProjectsBadge = (count: number) =>
    t("projectsBadge", { count, formatted: formatNumber(count, locale) });

  const [titleLine1, titleLine2] = splitServiceHeadline(service.title);

  // Smart project grid layout — eliminates single orphaned cards on 2- or 4-project services
  const projectGridClass =
    projects.length === 1
      ? "grid-cols-1"
      : projects.length === 2 || projects.length === 4
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <main id="main-content" className="relative bg-[#f7f3f1] text-[#151c2c]">
      <JsonLd
        data={serviceJsonLd({
          title: service.title,
          serviceType: service.title,
          url,
          language: locale,
          description: service.summary || service.tagline,
          image: service.cover?.url,
        })}
      />
      <JsonLd
        data={breadcrumbListJsonLd([
          { name: nav("home"), url: localizedPath(locale) },
          { name: t("title"), url: localizedPath(locale, "/services") },
          { name: service.title, url },
        ])}
      />

      {/* 1. DARK VOLCANIC SERVICE HERO */}
      <section data-hero-dark="true" className="svc-hero">
        <VolcanoImage className="svc-hero__volcano" />
        <div aria-hidden="true" className="svc-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start Column: Back Pill + Display Headline + Lead + Volcanic CTAs */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <div className="mb-5 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/services"
                  data-cursor="pointer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.07] px-3.5 py-1.5 text-xs font-semibold text-[#f7ece4] backdrop-blur-md transition-[border-color,background-color,color] duration-200 hover:border-[#ff9c3c]/65 hover:bg-[#ff7a14]/18 hover:text-white"
                >
                  <ArrowLeftIcon size={14} />
                  <span>{t("allServices")}</span>
                </Link>
                {service.projectCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a1f]/45 bg-[#ff7a14]/20 px-3 py-1.5 text-xs font-semibold text-[#ffe2c7] tabular-nums">
                    <Layers size={12} aria-hidden="true" className="text-[#ff9c3c]" />
                    <span>{formatProjectsBadge(service.projectCount)}</span>
                  </span>
                ) : null}
              </div>

              <h1 className="svc-title svc-title--hero svc-heading--dark">
                {titleLine1 ? <span className="svc-title__line1 text-white">{titleLine1}</span> : null}
                {titleLine2 ? (
                  <span className="svc-title__accent-wrap">
                    <span
                      className="svc-title__line2"
                      style={{
                        backgroundImage:
                          "linear-gradient(96deg, #ff9d3b 0%, #ff7a18 52%, #f25800 100%)",
                      }}
                    >
                      {titleLine2}
                    </span>
                    <ServiceBrushSwoosh />
                  </span>
                ) : null}
              </h1>

              {service.tagline ? (
                <p className="mt-5 max-w-[46ch] text-lg font-medium leading-relaxed text-[#f7ece4]/92">
                  {service.tagline}
                </p>
              ) : null}

              {service.summary && service.summary !== service.tagline ? (
                <p className="mt-3 max-w-[54ch] text-[0.98rem] leading-relaxed text-[#dfd2c8]/78">
                  {service.summary}
                </p>
              ) : null}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ServicePillCta
                  href={quoteHref}
                  label={common("requestQuote")}
                  variant="lava"
                  rings
                />
                {projects.length > 0 ? (
                  <ServicePillCta
                    href="#service-projects"
                    label={t("viewServiceProjects")}
                    variant="dark-glass"
                    direction="down"
                  />
                ) : (
                  <ServicePillCta
                    href="/contact"
                    label={common("getInTouch")}
                    variant="dark-glass"
                  />
                )}
              </div>
            </div>

            {/* End Column: Volcanic Obsidian Studio Frame */}
            <div className="min-w-0 lg:col-span-5">
              <div className="svc-studio-stage">
                <div className="svc-studio-frame">
                  <div className="svc-studio-chrome">
                    <span aria-hidden="true" className="svc-studio-dots">
                      <span className="svc-studio-dot svc-studio-dot--hot" />
                      <span className="svc-studio-dot" />
                      <span className="svc-studio-dot" />
                    </span>
                    <ServiceCodeTag label={t("previewLabel")} />
                  </div>

                  {service.cover?.kind === "image" ? (
                    <ServiceImage
                      media={service.cover}
                      priority
                      sizes="(max-width: 1024px) 100vw, 42vw"
                    />
                  ) : (
                    <div className="svc-emblem-panel" aria-hidden="true">
                      <ServiceDisciplineGlyph
                        slug={service.slug}
                        iconName={service.icon}
                        size={74}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Luminous Wave Transition with </> Emblem: Dark Hero -> Warm Pearl */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#f7f3f1" innerBg="#0c080d" />

      {/* 2. WARM PEARL — EDITORIAL NARRATIVE + OBSIDIAN DELIVERABLES DOSSIER */}
      {hasBody || hasDeliverables ? (
        <section className="svc-band svc-band--pearl">
          <div className="container-lava">
            <Reveal mode="block">
              <div className="grid items-start gap-[var(--space-split)] lg:grid-cols-12">
                {hasBody ? (
                  <article
                    className={cn(
                      "flex flex-col gap-6",
                      hasDeliverables ? "lg:col-span-6 lg:pt-2" : "lg:col-span-12",
                    )}
                  >
                    <p className="svc-eyebrow !mb-0">
                      <span aria-hidden="true" className="svc-eyebrow__rule" />
                      <span className="svc-eyebrow__text">{t("narrativeEyebrow")}</span>
                    </p>
                    <div className="svc-narrative">
                      <div
                        className="conversion-prose text-[1.08rem] leading-[1.82] [&>p:first-child]:text-[#151c2c]"
                        dangerouslySetInnerHTML={{ __html: service.bodyHtml }}
                      />
                    </div>
                    <div className="pt-2">
                      <ServicePillCta
                        href={quoteHref}
                        label={common("discussProject")}
                        variant="obsidian"
                      />
                    </div>
                  </article>
                ) : null}

                {hasDeliverables ? (
                  <aside
                    aria-labelledby="service-deliverables"
                    className={cn(
                      "svc-deliverables-card",
                      hasBody ? "lg:col-span-6" : "lg:col-span-12",
                    )}
                  >
                    <ServiceLavaFissure />

                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
                      <div className="space-y-1">
                        <ServiceCodeTag label={t("deliverablesSubtitle")} />
                        <h2
                          id="service-deliverables"
                          className="pt-1 font-display text-2xl font-bold text-white"
                        >
                          {t("deliverables")}
                        </h2>
                      </div>
                      <span
                        dir="ltr"
                        className="inline-flex items-center rounded-full border border-[#ff8a1f]/45 bg-[#ff7a14]/20 px-3 py-1 font-mono text-xs font-bold text-[#ffe2c7] tabular-nums"
                      >
                        {formatOrdinal(service.deliverables.length)}
                      </span>
                    </div>

                    <ul className="relative z-10 mt-5 divide-y divide-white/[0.08]">
                      {service.deliverables.map((value, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-3.5 py-3.5 text-[0.95rem] leading-relaxed text-[#f2e5dc]/90 first:pt-1 last:pb-0"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-[#ff8a1f]/48 bg-[#ff7a14]/22 text-[#ffb066]"
                          >
                            <Check size={13} strokeWidth={2.6} />
                          </span>
                          <span>{value}</span>
                        </li>
                      ))}
                    </ul>
                  </aside>
                ) : null}
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* 3. WARM IVORY — WHAT'S INCLUDED (CORE CAPABILITIES) */}
      {service.features.length > 0 ? (
        <section
          aria-labelledby="service-features"
          className="svc-band svc-band--ivory svc-band--seam-top"
        >
          <div className="container-lava">
            <div className="grid items-start gap-[var(--space-split)] lg:grid-cols-12">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:col-span-4">
                <ServiceSectionHeading
                  eyebrow={t("includedEyebrow")}
                  title={t("features")}
                  description={service.tagline}
                  titleId="service-features"
                  size="md"
                />
                <div className="mt-7">
                  <ServicePillCta
                    href={quoteHref}
                    label={t("readyToScope")}
                    variant="glass"
                  />
                </div>
              </div>

              <ul className="grid gap-[var(--space-grid)] sm:grid-cols-2 lg:col-span-8">
                {service.features.map(({ title, description, icon }, index) => (
                  <Reveal as="li" mode="block" delay={index * 65} key={index} className="min-w-0">
                    <div className="svc-feature-card">
                      <ServiceSilkContour />

                      <div className="relative z-10 flex items-start justify-between gap-3">
                        <span
                          aria-hidden="true"
                          className="inline-grid size-13 place-items-center rounded-[15px] border border-[#ff8a1f]/20 bg-[linear-gradient(145deg,#fff3ea_0%,#ffe6d5_100%)] text-[#e45500]"
                        >
                          <ServiceIcon name={icon} size={23} />
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs font-bold text-[#c2470a]/55"
                        >
                          &lt;/&gt;
                        </span>
                      </div>

                      <h3 className="relative z-10 mt-5 font-display text-lg font-bold leading-snug text-[#131826]">
                        {title}
                      </h3>
                      {description ? (
                        <p className="relative z-10 mt-2.5 text-sm leading-relaxed text-[#52596a]">
                          {description}
                        </p>
                      ) : null}

                      <div className="relative z-10 mt-auto pt-5">
                        <span aria-hidden="true" className="svc-card-index-wrap">
                          <span dir="ltr" className="svc-card-index">
                            {formatOrdinal(index + 1)}
                          </span>
                          <span className="svc-card-rule" />
                        </span>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. WARM PEARL — PROJECTS BUILT IN THIS SERVICE */}
      {projects.length > 0 ? (
        <section
          id="service-projects"
          aria-labelledby="service-projects-title"
          className="svc-band svc-band--pearl svc-band--seam-top scroll-mt-[calc(var(--header-h)+1rem)]"
        >
          <div className="container-lava space-y-[var(--space-heading)]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <ServiceSectionHeading
                eyebrow={service.title}
                title={t("relatedProjects")}
                description={t("relatedProjectsLead")}
                titleId="service-projects-title"
                size="md"
              />
              <ServicePillCta
                href={`/work?service=${encodeURIComponent(slug)}`}
                label={t("allInPortfolio")}
                variant="glass"
              />
            </div>

            <ul className={cn("grid gap-[var(--space-grid)]", projectGridClass)}>
              {projects.map((project, index) => {
                const yearText = project.year
                  ? formatNumber(project.year, locale, { useGrouping: false })
                  : null;
                const meta = [project.clientName, project.clientCountryName, yearText].filter(
                  Boolean,
                );
                const isSingle = projects.length === 1;
                const spanHero = projects.length === 5 && index === 0;

                return (
                  <Reveal
                    as="li"
                    mode="block"
                    delay={index * 70}
                    key={project.id}
                    className={cn("min-w-0", spanHero && "lg:col-span-2")}
                  >
                    <Link
                      href={`/work/${project.slug}`}
                      data-cursor="view"
                      className={cn(
                        "svc-project-card group",
                        isSingle
                          ? "flex-col lg:grid lg:grid-cols-12 lg:items-center lg:gap-4"
                          : "flex-col",
                      )}
                    >
                      <div
                        className={cn(
                          "relative overflow-hidden rounded-[20px] bg-[#140f14]",
                          isSingle && "lg:col-span-7",
                        )}
                      >
                        {project.cover ? (
                          <ServiceImage
                            media={project.cover}
                            sizes={
                              isSingle
                                ? "(max-width: 1024px) 100vw, 58vw"
                                : projects.length === 2 || projects.length === 4
                                  ? "(max-width: 640px) 100vw, 50vw"
                                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            }
                            className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="aspect-[16/10] w-full bg-[#151a29]" />
                        )}

                        {project.highlightMetric ? (
                          <span className="pointer-events-none absolute start-3 bottom-3 inline-flex items-center gap-2 rounded-full border border-[#ff8a1f]/40 bg-[#120c10]/88 px-3.5 py-1.5 text-xs text-[#fbf7f2] shadow-lg backdrop-blur-md">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8f26]" />
                            <strong
                              dir="ltr"
                              className="font-display text-sm font-bold text-[#ffb066] tabular-nums"
                            >
                              {project.highlightMetric.value}
                            </strong>
                            <span className="text-[#dfd2c8]">{project.highlightMetric.label}</span>
                          </span>
                        ) : null}
                      </div>

                      <div
                        className={cn(
                          "flex flex-1 flex-col gap-2.5 p-3.5 pt-4",
                          isSingle && "lg:col-span-5 lg:p-6",
                        )}
                      >
                        {meta.length > 0 ? (
                          <p className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                            {meta.map((entry, idx) => (
                              <span
                                key={`${entry}-${idx}`}
                                className="inline-flex items-center rounded-full border border-[#151c2c]/10 bg-[#f7f3f1] px-2.5 py-0.5 text-[#4e5567]"
                              >
                                {entry}
                              </span>
                            ))}
                          </p>
                        ) : null}

                        <h3 className="font-display text-xl font-bold leading-snug text-[#131826] transition-colors group-hover:text-[#c2470a]">
                          {project.title}
                        </h3>

                        {project.summary ? (
                          <p className="line-clamp-3 text-sm leading-relaxed text-[#52596a]">
                            {project.summary}
                          </p>
                        ) : null}

                        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#c2470a]">
                            <span>{workCopy("openCaseStudy")}</span>
                            <ArrowUpRightIcon
                              size={14}
                              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5"
                            />
                          </span>
                          <span
                            aria-hidden="true"
                            className="inline-grid size-9 place-items-center rounded-full border border-[#151c2c]/14 bg-white text-[#151c2c] transition-all duration-300 group-hover:border-transparent group-hover:bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] group-hover:text-white group-hover:shadow-[0_0_16px_rgba(255,114,20,0.6)]"
                          >
                            <ArrowRightIcon size={15} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 5. DARK VOLCANIC OBSIDIAN BAND — DELIVERY PROCESS */}
      {visibleSteps.length > 0 ? (
        <section aria-labelledby="service-process" className="svc-volcanic-band">
          <ServiceWaveEdge
            position="top"
            emblem
            outerBg={projects.length > 0 ? "#f7f3f1" : service.features.length > 0 ? "#fbf9f7" : "#f7f3f1"}
            innerBg="#1d1310"
          />

          <div className="svc-volcanic-band__body">
            <div aria-hidden="true" className="svc-volcanic-band__grid" />
            <div className="container-lava relative z-10 space-y-[var(--space-heading)]">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <ServiceSectionHeading
                  eyebrow={nav("process")}
                  title={processCopy("title")}
                  titleId="service-process"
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
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-12 z-0 hidden h-[1.5px] bg-[image:var(--gradient-heat-seam)] opacity-85 lg:block"
                />
                <ol className="relative z-10 grid gap-[var(--space-grid)] sm:grid-cols-2 lg:grid-cols-4">
                  {visibleSteps.map(({ id, title, description, duration, icon }, index) => (
                    <Reveal as="li" mode="block" delay={index * 75} key={id} className="min-w-0">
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
                        <h3 className="mt-5 font-display text-lg font-bold text-white">{title}</h3>
                        {description ? (
                          <p className="mt-2.5 text-sm leading-relaxed text-[#e2d7cf]/80">
                            {description}
                          </p>
                        ) : null}
                        {duration ? (
                          <span className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-full border border-[#ff8a1f]/32 bg-[#ff7a14]/15 px-3 py-1 text-xs font-semibold text-[#ffd1a3] mt-5">
                            <Clock aria-hidden="true" className="size-3.5 text-[#ff9436]" />
                            <span>{duration}</span>
                          </span>
                        ) : null}
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          <ServiceWaveEdge position="bottom" outerBg="#fbf9f7" innerBg="#1a110e" />
        </section>
      ) : null}

      {/* 6. WARM IVORY — TECHNOLOGIES & SERVICE FAQ */}
      {stack.length > 0 || serviceQuestions.length > 0 ? (
        <div className="svc-band svc-band--ivory space-y-[var(--section-y)]">
          {stack.length > 0 ? (
            <section aria-labelledby="service-tech" className="container-lava">
              <div className="svc-tech-panel space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#151c2c]/10 pb-5">
                  <div className="space-y-1.5">
                    <p className="svc-eyebrow !mb-0">
                      <span aria-hidden="true" className="svc-eyebrow__rule" />
                      <span className="svc-eyebrow__text">{nav("technologies")}</span>
                    </p>
                    <h2
                      id="service-tech"
                      className="font-display text-xl font-bold text-[#131826] sm:text-2xl"
                    >
                      {t("technologies")}
                    </h2>
                  </div>
                  <ServicePillCta
                    href="/technologies"
                    label={homeCopy("exploreTechnologies")}
                    variant="glass"
                  />
                </div>

                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {stack.map((tech) => (
                    <li key={tech.slug} className="svc-tech-tile">
                      <TechnologyLogo technology={tech} size="sm" bare />
                      <span
                        dir="auto"
                        className="min-w-0 font-display text-sm font-semibold leading-snug text-[#151c2c]"
                      >
                        {tech.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {serviceQuestions.length > 0 ? (
            <section aria-labelledby="service-faq" className="container-lava">
              <div className="grid items-start gap-[var(--space-split)] lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <ServiceSectionHeading
                    eyebrow={nav("faq")}
                    title={faqCopy("title")}
                    titleId="service-faq"
                    size="md"
                  />
                  <div className="mt-6">
                    <ServicePillCta href="/faq" label={nav("faq")} variant="glass" />
                  </div>
                </div>
                <div className="min-w-0 lg:col-span-8">
                  <FaqGroups
                    groups={[{ id: slug, title: "", items: serviceQuestions }]}
                    searchable={false}
                    locale={locale}
                  />
                </div>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {/* 7. WARM PEARL — RELATED SERVICES */}
      {related.length > 0 ? (
        <section
          aria-labelledby="service-related"
          className="svc-band svc-band--pearl svc-band--seam-top svc-band--footer-blend"
        >
          <div className="container-lava space-y-[var(--space-heading)]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <ServiceSectionHeading
                eyebrow={t("title")}
                title={t("relatedServices")}
                titleId="service-related"
                size="md"
              />
              <ServicePillCta href="/services" label={t("allServices")} variant="obsidian" />
            </div>

            <ServiceTiles
              services={related}
              actionLabel={t("viewService")}
              projectsBadge={formatProjectsBadge}
              featuredFirst
              locale={locale}
            />
          </div>
        </section>
      ) : null}
    </main>
  );
}
