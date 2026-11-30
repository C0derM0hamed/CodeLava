import { ExternalLink } from "lucide-react";
import { buttonClass } from "@/components/admin/ui/styles";
import type { SectionPageKey } from "@/content/sections";
import { getAdminTranslations } from "@/server/admin-locale";
import { createPreviewLink } from "@/server/content/preview";

export async function DraftLinks({ page, userId }: { page: SectionPageKey; userId: string }) {
  const t = await getAdminTranslations();
  return (
    <>
      {(["en", "ar"] as const).map((locale) => (
        <a
          key={locale}
          className={buttonClass}
          target="_blank"
          rel="noreferrer"
          href={createPreviewLink(userId, `/${locale}${page === "home" ? "" : `/${page}`}`)}
        >
          {t("pages.previewDraftLocale", { locale: locale.toUpperCase() })}
          <ExternalLink size={14} className="rtl-flip" aria-hidden />
        </a>
      ))}
    </>
  );
}
