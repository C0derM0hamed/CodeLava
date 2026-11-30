import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBuilder } from "@/components/admin/page-builder";
import { PageHeading } from "@/components/admin/ui/frame";
import { sectionRegistry } from "@/content/sections";
import { getAdminLocale, getAdminTranslations } from "@/server/admin-locale";
import { canPreviewSite, permits } from "@/server/auth/permissions";
import { requirePermission } from "@/server/auth/session";
import { pageKeySchema, readPageBuilder } from "@/server/content/page-builder";
import { DraftLinks } from "../preview-links";

const sectionKeys = new Set([
  "hero",
  "clients",
  "services",
  "work",
  "process",
  "technologies",
  "proof",
  "about",
  "insights",
  "faq",
  "cta",
  "intro",
]);

export default async function PageBuilderRoute({ params }: { params: Promise<{ page: string }> }) {
  const [user, rawParams, locale, t] = await Promise.all([
    requirePermission("page_sections:read"),
    params,
    getAdminLocale(),
    getAdminTranslations(),
  ]);
  const page = pageKeySchema.safeParse(rawParams.page).data;
  if (!page) notFound();
  const { sections, layout, version, hasLayoutDraft } = await readPageBuilder(page);
  const canWrite = permits(user.permissions, "page_sections:write");

  const pageName = t(`pages.names.${page}`);

  return (
    <>
      <PageHeading
        eyebrow={t("nav.groups.pages")}
        title={
          page === "home"
            ? t("pages.homepageBuilderTitle")
            : t("pages.pageBuilderTitle", { page: pageName })
        }
        detail={page === "home" ? t("pages.homeDetail") : t("pages.otherDetail")}
      />

      <nav aria-label={t("pages.navAria")} className="mb-5 flex flex-wrap gap-2">
        {(Object.keys(sectionRegistry) as (keyof typeof sectionRegistry)[]).map((key) => {
          const active = page === key;
          return (
            <Link
              key={key}
              href={`/admin/pages/${key}`}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-9 items-center rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-500/60 ${
                active
                  ? "border-line-lava-strong bg-accent-soft font-semibold text-accent-text shadow-[inset_0_0_0_1px_var(--line-lava)]"
                  : "border-line-strong bg-surface text-muted shadow-xs hover:border-line-lava hover:text-text"
              }`}
            >
              {key === "home" ? t("pages.homepageTab") : t(`pages.names.${key}`)}
            </Link>
          );
        })}
      </nav>

      <PageBuilder
        key={version}
        page={page}
        sections={sections.map(({ key, label, row, visible }) => ({
          key,
          label:
            locale === "ar" && sectionKeys.has(key)
              ? t(`pages.sections.${key as "hero"}`)
              : label,
          draft: row?.draftContent != null,
          liveVisible: visible,
        }))}
        initial={layout}
        version={version}
        hasLayoutDraft={hasLayoutDraft}
        canWrite={canWrite}
        canPublish={canWrite && permits(user.permissions, "page_sections:publish")}
        previews={canPreviewSite(user.permissions) && <DraftLinks page={page} userId={user.id} />}
      />
    </>
  );
}
