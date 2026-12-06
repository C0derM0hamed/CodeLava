import { getLocale, getTranslations } from "next-intl/server";
import {
  NotFoundView,
  type NotFoundDestination,
  type NotFoundDestinationKey,
} from "@/components/sections/not-found";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import "@/components/sections/home/home-sections.css";
import "@/components/sections/services/services.css";
import "@/components/sections/not-found/not-found.css";

const KEY_PAGES: readonly {
  key: NotFoundDestinationKey;
  href: string;
  featured?: boolean;
}[] = [
  { key: "services", href: "/services" },
  { key: "work", href: "/work" },
  { key: "process", href: "/process" },
  { key: "blog", href: "/blog" },
  { key: "faq", href: "/faq" },
  { key: "quote", href: "/quote", featured: true },
] as const;

export default async function LocaleNotFound() {
  const [rawLocale, t, tn] = await Promise.all([
    getLocale(),
    getTranslations("notFound"),
    getTranslations("nav"),
  ]);

  const locale: AppLocale = rawLocale === "ar" ? "ar" : "en";

  const destinations: NotFoundDestination[] = KEY_PAGES.map((item, idx) => ({
    key: item.key,
    number: formatNumber(idx + 1, locale, { minimumIntegerDigits: 2, useGrouping: false, arabicIndic: false }),
    href: item.href,
    label: item.key === "quote" ? tn("getQuote") : tn(item.key),
    description: t(`links.${item.key}`),
    featured: item.featured,
  }));

  return (
    <>
      <title>{`${t("title")} — CodeLava`}</title>
      <NotFoundView
        statusBadge={t("badge")}
        eyebrow={t("eyebrow")}
        heroTitle={t("heroTitle")}
        description={t("description")}
        homeCtaLabel={t("home")}
        contactCtaLabel={t("contactCta")}
        destinationsEyebrow={t("destinationsEyebrow")}
        destinationsTitle={t("destinationsTitle")}
        destinationsLead={t("destinationsLead")}
        navAriaLabel={t("destinationsNavLabel")}
        destinations={destinations}
      />
    </>
  );
}
