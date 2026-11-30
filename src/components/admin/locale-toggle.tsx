"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { AppLocale } from "@/i18n/routing";
import { setAdminLocale } from "@/server/admin-locale-actions";

export function AdminLocaleToggle({
  variant = "light",
}: {
  variant?: "light" | "sidebar" | "compact";
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("admin.common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function select(next: AppLocale) {
    if (next === locale || pending) return;
    startTransition(async () => {
      await setAdminLocale(next);
      router.refresh();
    });
  }

  if (variant === "compact") {
    const nextLocale: AppLocale = locale === "en" ? "ar" : "en";
    return (
      <button
        type="button"
        disabled={pending}
        aria-label={nextLocale === "ar" ? t("switchToArabic") : t("switchToEnglish")}
        title={nextLocale === "ar" ? t("switchToArabic") : t("switchToEnglish")}
        onClick={() => select(nextLocale)}
        className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--sidebar-border-strong)] bg-[var(--sidebar-surface)] text-[11px] font-bold text-[var(--sidebar-text)] transition-colors hover:border-lava-400/50 hover:bg-[var(--sidebar-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-400/70 disabled:opacity-50"
      >
        {locale === "en" ? "AR" : "EN"}
      </button>
    );
  }

  const isSidebar = variant === "sidebar";

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={
        isSidebar
          ? "grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-[var(--sidebar-border-strong)] bg-[var(--sidebar-surface)] p-1 text-xs font-semibold"
          : "inline-flex h-10 items-center gap-0.5 rounded-xl border border-line-strong bg-surface-2 p-1 text-xs font-semibold shadow-xs"
      }
    >
      {!isSidebar && (
        <Globe size={14} className="ms-1.5 me-1 shrink-0 text-muted max-sm:hidden" aria-hidden />
      )}
      <button
        type="button"
        disabled={pending}
        aria-pressed={locale === "en"}
        aria-label={t("switchToEnglish")}
        onClick={() => select("en")}
        className={`h-8 rounded-lg px-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-400/70 ${
          locale === "en"
            ? "bg-[image:var(--gradient-admin-cta)] text-white shadow-xs"
            : isSidebar
              ? "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text)]"
              : "text-muted hover:bg-surface hover:text-text"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        disabled={pending}
        aria-pressed={locale === "ar"}
        aria-label={t("switchToArabic")}
        onClick={() => select("ar")}
        lang="ar"
        className={`h-8 rounded-lg px-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-400/70 ${
          locale === "ar"
            ? "bg-[image:var(--gradient-admin-cta)] text-white shadow-xs"
            : isSidebar
              ? "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text)]"
              : "text-muted hover:bg-surface hover:text-text"
        }`}
      >
        العربية
      </button>
    </div>
  );
}
