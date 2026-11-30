import { LogOut } from "lucide-react";
import { draftMode } from "next/headers";
import type { ReactNode } from "react";
import { AdminShell, type AdminIconKey, type AdminNavGroup } from "@/components/admin/navigation";
import { buttonClass, dangerClass } from "@/components/admin/ui/styles";
import { getAdminTranslations } from "@/server/admin-locale";
import { logout } from "@/server/auth/actions";
import { contentEntities, permits } from "@/server/auth/permissions";
import { requireUser } from "@/server/auth/session";
import { catalog } from "@/server/content/catalog";

const knownRoles = new Set(["owner", "admin", "editor", "sales", "viewer"]);

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const [user, previewState, t] = await Promise.all([
    requireUser(),
    draftMode(),
    getAdminTranslations(),
  ]);
  const preview = previewState.isEnabled;

  const groups: AdminNavGroup[] = [
    {
      label: t("nav.groups.workspace"),
      links: [
        { href: "/admin", label: t("nav.overview"), icon: "overview" },
        ...(permits(user.permissions, "leads:read")
          ? [{ href: "/admin/leads", label: t("nav.leads"), icon: "leads" as const }]
          : []),
        ...(permits(user.permissions, "media:read")
          ? [{ href: "/admin/media", label: t("nav.media"), icon: "media" as const }]
          : []),
      ],
    },
    {
      label: t("nav.groups.pages"),
      links: [
        ...(permits(user.permissions, "page_sections:read")
          ? [
              { href: "/admin/pages/home", label: t("nav.pageBuilder"), icon: "page_builder" as const },
              {
                href: "/admin/content/page_sections",
                label: t("nav.pageSections"),
                icon: "page_sections" as const,
              },
            ]
          : []),
        ...(permits(user.permissions, "page_meta:read")
          ? [{ href: "/admin/content/page_meta", label: t("nav.pageSeo"), icon: "page_meta" as const }]
          : []),
        ...(permits(user.permissions, "ui_translations:read")
          ? [
              {
                href: "/admin/content/ui_translations",
                label: t("nav.uiTranslations"),
                icon: "ui_translations" as const,
              },
            ]
          : []),
      ],
    },
    {
      label: t("nav.groups.content"),
      links: contentEntities
        .filter(
          (entity) =>
            !["page_sections", "page_meta", "ui_translations"].includes(entity) &&
            permits(user.permissions, `${entity}:read`),
        )
        .map((entity) => ({
          href: `/admin/content/${entity}`,
          label: t(`entities.${entity}`) || catalog[entity].label,
          icon: entity as AdminIconKey,
        })),
    },
    {
      label: t("nav.groups.administration"),
      links: [
        ...(permits(user.permissions, "settings:manage")
          ? [{ href: "/admin/settings", label: t("nav.settings"), icon: "settings" as const }]
          : []),
        ...(permits(user.permissions, "users:manage")
          ? [{ href: "/admin/access", label: t("nav.access"), icon: "access" as const }]
          : []),
        ...(permits(user.permissions, "audit:read")
          ? [{ href: "/admin/audit", label: t("nav.audit"), icon: "audit" as const }]
          : []),
      ],
    },
  ];

  const roleLabel = knownRoles.has(user.role)
    ? t(`roles.${user.role as "owner" | "admin" | "editor" | "sales" | "viewer"}`)
    : user.role;

  const accountActions = (
    <>
      <form action={logout.bind(null, false)}>
        <button className={`${buttonClass} w-full justify-start`}>
          <LogOut size={15} className="rtl-flip" aria-hidden />
          {t("common.signOut")}
        </button>
      </form>
      <form action={logout.bind(null, true)}>
        <button className={`${dangerClass} w-full justify-start`}>
          <LogOut size={15} className="rtl-flip" aria-hidden />
          {t("common.signOutEverywhere")}
        </button>
      </form>
    </>
  );

  return (
    <AdminShell
      groups={groups}
      user={{ name: user.name, email: user.email, role: user.role }}
      roleLabel={roleLabel}
      preview={preview}
      accountActions={accountActions}
      signOutAction={logout.bind(null, false)}
    >
      {children}
    </AdminShell>
  );
}
