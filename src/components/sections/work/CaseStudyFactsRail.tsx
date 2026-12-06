import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { ProjectDetail } from "@/server/queries";
import { SilkContourArt } from "../home/HomePrimitives";

export interface CaseStudyFactsRailProps {
  locale: AppLocale;
  project: ProjectDetail;
  labels: {
    overview: string;
    client: string;
    country: string;
    industry: string;
    year: string;
    duration: string;
    services: string;
    technologies: string;
    visitSite: string;
    appStore: string;
    playStore: string;
    liveLinks?: string;
    openInNewTab: string;
  };
}

export function CaseStudyFactsRail({ locale, project, labels }: CaseStudyFactsRailProps) {
  const isRtl = locale === "ar";
  const facts: Array<{ label: string; value: string; mono?: boolean }> = [];

  if (project.clientName) {
    facts.push({ label: labels.client, value: project.clientName });
  }
  if (project.clientCountryName) {
    facts.push({ label: labels.country, value: project.clientCountryName });
  }
  if (project.industry) {
    facts.push({ label: labels.industry, value: project.industry });
  }
  if (project.year) {
    facts.push({
      label: labels.year,
      value: formatNumber(project.year, locale, { useGrouping: false }),
      mono: true,
    });
  }
  if (project.duration) {
    facts.push({ label: labels.duration, value: project.duration });
  }

  const externalLinks = [
    project.liveUrl ? { href: project.liveUrl, label: labels.visitSite } : null,
    project.appStoreUrl ? { href: project.appStoreUrl, label: labels.appStore } : null,
    project.playStoreUrl ? { href: project.playStoreUrl, label: labels.playStore } : null,
  ].filter((item): item is { href: string; label: string } => item !== null);

  const hasLowerTier =
    project.services.length > 0 ||
    project.technologies.length > 0 ||
    externalLinks.length > 0;

  if (facts.length === 0 && !hasLowerTier) return null;

  const factsColsClass =
    facts.length >= 5
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
      : facts.length === 4
        ? "grid-cols-2 lg:grid-cols-4"
        : facts.length === 3
          ? "grid-cols-1 sm:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2";

  return (
    <section aria-label={labels.overview} className="bg-[#fbf9f7] pt-8 pb-6 sm:pt-12 sm:pb-8">
      <div className="container-lava">
        <div className="wk-dossier">
          <SilkContourArt className="opacity-70" />

          {/* Tier 1: Balanced horizontal project dossier bar */}
          {facts.length > 0 ? (
            <dl
              className={`relative z-10 grid ${factsColsClass} divide-y divide-[rgba(21,28,44,0.08)] sm:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse`}
            >
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex flex-col gap-1.5 px-5 py-4 sm:px-6 sm:py-5 [&:last-child:nth-child(odd)]:col-span-2 sm:[&:last-child:nth-child(odd)]:col-span-1"
                >
                  <dt className="text-[11px] font-bold tracking-[0.14em] text-[#6d7384] uppercase rtl:tracking-normal rtl:normal-case">
                    {fact.label}
                  </dt>
                  <dd
                    className={
                      fact.mono
                        ? "font-display text-base font-bold text-[#151c2c] tabular-nums sm:text-lg"
                        : "text-sm font-bold text-[#151c2c] sm:text-[0.95rem]"
                    }
                  >
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {/* Tier 2: Services, Technologies & Live Links */}
          {hasLowerTier ? (
            <div className="relative z-10 grid grid-cols-1 gap-6 border-t border-[rgba(21,28,44,0.08)] bg-[#f7f2ee]/70 px-5 py-5 sm:px-6 sm:py-6 lg:grid-cols-12 lg:items-center">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-9">
                {project.services.length > 0 ? (
                  <div className="space-y-2.5">
                    <h2 className="text-[11px] font-bold tracking-[0.14em] text-[#6d7384] uppercase rtl:tracking-normal rtl:normal-case">
                      {labels.services}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {project.services.map((service) => (
                        <Link
                          key={service.id}
                          href={`/services/${service.slug}`}
                          data-cursor="pointer"
                          className="group inline-flex items-center gap-1.5 rounded-full border border-[rgba(21,28,44,0.12)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#151c2c] shadow-xs transition-[border-color,background-color,color,transform] active:scale-[0.98] motion-reduce:active:scale-100 hover:border-[#ff8a24]/60 hover:bg-[#fff6ef] hover:text-[#d94c00]"
                        >
                          <span>{service.title}</span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="rtl-flip size-3.5 text-[#8a90a0] transition-colors group-hover:text-[#e45500]"
                          />
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}

                {project.technologies.length > 0 ? (
                  <div className="space-y-2.5">
                    <h2 className="text-[11px] font-bold tracking-[0.14em] text-[#6d7384] uppercase rtl:tracking-normal rtl:normal-case">
                      {labels.technologies}
                    </h2>
                    <ul className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <li key={tech.slug}>
                          <span
                            dir="ltr"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(21,28,44,0.1)] bg-white px-3 py-1 text-xs font-semibold text-[#2a3142]"
                          >
                            {tech.icon ? (
                              <Image
                                src={tech.icon.url}
                                alt=""
                                width={14}
                                height={14}
                                className="size-3.5 object-contain"
                              />
                            ) : (
                              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a1f]" />
                            )}
                            <span>{tech.name}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              {externalLinks.length > 0 ? (
                <div className="flex flex-col items-start gap-2.5 border-t border-[rgba(21,28,44,0.08)] pt-4 lg:col-span-3 lg:items-end lg:border-s lg:border-t-0 lg:ps-6 lg:pt-0">
                  <span className="text-[11px] font-bold tracking-[0.14em] text-[#6d7384] uppercase rtl:tracking-normal rtl:normal-case">
                    {labels.liveLinks || (isRtl ? "روابط مباشرة" : "Live links")}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {externalLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="pointer"
                        aria-label={`${link.label} (${labels.openInNewTab})`}
                        className="group inline-flex h-10 items-center gap-2 rounded-full border border-[#ff8a24]/50 bg-[#19100d] px-4 text-xs font-semibold text-white shadow-[0_10px_22px_-12px_rgba(242,92,5,0.5)] transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#ff9c3c] hover:bg-[#ff6e0a] active:scale-[0.98] motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:text-sm"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="rtl-flip size-3.5 text-[#ff9638] transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white rtl:group-hover:-translate-x-0.5"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
