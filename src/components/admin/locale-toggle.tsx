"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { AppLocale } from "@/i18n/routing";
import { setAdminLocale } from "@/server/admin-locale-actions";

export function AdminLocaleToggle() {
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

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="inline-flex h-10 items-center gap-0.5 rounded-xl border border-line-strong bg-obsidian-900 p-1 text-xs font-semibold"
    >
      <Globe size={14} className="ms-1.5 me-1 shrink-0 text-muted max-sm:hidden" aria-hidden />
      <button
        type="button"
        disabled={pending}
        aria-pressed={locale === "en"}
        aria-label={t("switchToEnglish")}
        onClick={() => select("en")}
        className={`h-8 rounded-lg px-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-400/70 ${
          locale === "en"
            ? "bg-[image:var(--gradient-admin-cta)] text-white shadow-xs"
            : "text-muted hover:bg-obsidian-800 hover:text-ash-50"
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
            : "text-muted hover:bg-obsidian-800 hover:text-ash-50"
        }`}
      >
        العربية
      </button>
    </div>
  );
}
