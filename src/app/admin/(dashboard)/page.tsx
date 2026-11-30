import { count, desc, eq, getTableColumns } from "drizzle-orm";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Inbox,
  Layers2,
  LayoutTemplate,
  Plus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { Badge, PageHeading, Panel } from "@/components/admin/ui/frame";
import { buttonClass, linkClass, primaryClass } from "@/components/admin/ui/styles";
import { db } from "@/db";
import { leads, media, projects } from "@/db/schema";
import { getAdminLocale, getAdminTranslations } from "@/server/admin-locale";
import { contentEntities, permits } from "@/server/auth/permissions";
import { requireUser } from "@/server/auth/session";
import { catalog, contentTitle } from "@/server/content/catalog";
import type { LeadStatus } from "@/server/leads/pipeline";

export default async function Dashboard() {
  const [user, locale, t] = await Promise.all([
    requireUser(),
    getAdminLocale(),
    getAdminTranslations(),
  ]);

  const canReadLeads = permits(user.permissions, "leads:read");
  const canReadMedia = permits(user.permissions, "media:read");
  const canReadProjects = permits(user.permissions, "projects:read");
  const draftTypes = contentEntities.filter(
    (entity) => permits(user.permissions, `${entity}:read`) && getTableColumns(catalog[entity].table).status,
  );

  const [groupedDrafts, recent, newLeadTotals, allLeadTotals, assetTotal, publishedProjectsTotal] =
    await Promise.all([
      Promise.all(
        draftTypes.map(async (entity) => {
          const { table, title } = catalog[entity];
          const columns = getTableColumns(table);
          const filter = eq(columns.status, "draft");
          const [items, [total]] = await Promise.all([
            db
              .select({ id: columns.id, title: columns[title], updatedAt: columns.updatedAt })
              .from(table)
              .where(filter)
              .orderBy(desc(columns.updatedAt))
              .limit(5),
            db.select({ total: count() }).from(table).where(filter),
          ]);
          return {
            items: items.map((item) => ({
              id: String(item.id),
              label: contentTitle(item.title),
              entity,
              updatedAt: Number(item.updatedAt),
            })),
            count: total.total,
          };
        }),
      ),
      canReadLeads
        ? db
            .select({
              id: leads.id,
              name: leads.name,
              company: leads.company,
              email: leads.email,
              status: leads.status,
              type: leads.type,
              createdAt: leads.createdAt,
            })
            .from(leads)
            .orderBy(desc(leads.createdAt))
            .limit(5)
        : [],
      canReadLeads ? db.select({ total: count() }).from(leads).where(eq(leads.status, "new")) : [],
      canReadLeads ? db.select({ total: count() }).from(leads) : [],
      canReadMedia ? db.select({ total: count() }).from(media) : [],
      canReadProjects
        ? db.select({ total: count() }).from(projects).where(eq(projects.status, "published"))
        : [],
    ]);

  const drafts = groupedDrafts
    .flatMap(({ items }) => items)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 7);

  const totalDrafts = groupedDrafts.reduce((total, group) => total + group.count, 0);

  const stats = [
    ...(canReadLeads
      ? [
          {
            label: t("overview.newLeads"),
            value: newLeadTotals[0]?.total ?? 0,
            icon: Inbox,
            href: "/admin/leads?status=new",
            accent: "from-orange-100/75 via-orange-50/25 to-transparent",
            iconTone: "border-orange-200 bg-orange-50 text-accent-text",
          },
          {
            label: t("overview.totalLeads"),
            value: allLeadTotals[0]?.total ?? 0,
            icon: Sparkles,
            href: "/admin/leads",
            accent: "from-amber-100/75 via-amber-50/25 to-transparent",
            iconTone: "border-amber-200 bg-amber-50 text-amber-700",
          },
        ]
      : []),
    ...(draftTypes.length
      ? [
          {
            label: t("overview.contentDrafts"),
            value: totalDrafts,
            icon: Layers2,
            href: "#drafts",
            accent: "from-orange-100/65 via-orange-50/20 to-transparent",
            iconTone: "border-orange-200 bg-orange-50 text-accent-text",
          },
        ]
      : []),
    ...(canReadMedia
      ? [
          {
            label: t("overview.mediaAssets"),
            value: assetTotal[0]?.total ?? 0,
            icon: ImageIcon,
            href: "/admin/media",
            accent: "from-sky-100/75 via-sky-50/25 to-transparent",
            iconTone: "border-sky-200 bg-sky-50 text-sky-700",
          },
        ]
      : canReadProjects
        ? [
            {
              label: t("overview.publishedWork"),
              value: publishedProjectsTotal[0]?.total ?? 0,
              icon: FolderKanban,
              href: "/admin/content/projects",
              accent: "from-emerald-100/75 via-emerald-50/25 to-transparent",
              iconTone: "border-emerald-200 bg-emerald-50 text-emerald-700",
            },
          ]
        : []),
  ];

  const quickActions = [
    ...(permits(user.permissions, "page_sections:read")
      ? [
          {
            href: "/admin/pages/home",
            label: t("overview.editHomepage"),
            desc: t("overview.editHomepageDesc"),
            icon: LayoutTemplate,
          },
        ]
      : []),
    ...(permits(user.permissions, "services:write")
      ? [
          {
            href: "/admin/content/services/new",
            label: t("overview.addService"),
            desc: t("overview.addServiceDesc"),
            icon: Plus,
          },
        ]
      : []),
    ...(permits(user.permissions, "projects:write")
      ? [
          {
            href: "/admin/content/projects/new",
            label: t("overview.addProject"),
            desc: t("overview.addProjectDesc"),
            icon: FolderKanban,
          },
        ]
      : []),
    ...(permits(user.permissions, "services:read")
      ? [
          {
            href: "/admin/content/services",
            label: t("overview.browseServices"),
            desc: t("overview.browseServicesDesc"),
            icon: Briefcase,
          },
        ]
      : []),
    {
      href: `/${locale}`,
      label: t("overview.publicSite"),
      desc: t("overview.publicSiteDesc"),
      icon: Globe,
    },
  ];

  return (
    <>
      <PageHeading
        eyebrow={t("nav.groups.workspace")}
        title={t("overview.title")}
        detail={t("overview.signedInAs", { name: user.name })}
        actions={
          <>
            {permits(user.permissions, "leads:read") && (
              <Link href="/admin/leads" className={buttonClass}>
                <Inbox size={15} aria-hidden />
                {t("nav.leads")}
              </Link>
            )}
            {permits(user.permissions, "projects:write") && (
              <Link href="/admin/content/projects/new" className={primaryClass}>
                <Plus size={16} aria-hidden />
                {t("overview.addProject")}
              </Link>
            )}
          </>
        }
      />

      {stats.length > 0 && (
        <section
          aria-label={t("overview.workspaceCountsAria")}
          className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map(({ label, value, icon: Icon, href, accent, iconTone }) => (
            <Link
              key={label}
              href={href}
              className="group relative overflow-hidden rounded-2xl border border-line-strong bg-surface p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-line-lava-strong hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-500/60"
            >
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b ${accent} opacity-75 transition-opacity group-hover:opacity-100`}
                aria-hidden
              />
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-muted">{label}</span>
                  <span className="mt-2 block font-display text-3xl font-bold tracking-tight text-text tabular-nums sm:text-4xl">
                    {value}
                  </span>
                </div>
                <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl border ${iconTone}`}>
                  <Icon size={19} aria-hidden />
                </span>
              </div>
              <div className="relative mt-4 flex items-center gap-1 text-xs font-medium text-muted transition-colors group-hover:text-accent-text">
                <span>{t("common.view")}</span>
                <ArrowUpRight size={13} className="rtl-flip" aria-hidden />
              </div>
            </Link>
          ))}
        </section>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        {canReadLeads && (
          <Panel
            title={t("overview.recentLeads")}
            action={
              <Link href="/admin/leads" className={`${linkClass} inline-flex items-center gap-1 text-xs`}>
                {t("common.viewAll")}
                <ArrowUpRight size={13} className="rtl-flip" aria-hidden />
              </Link>
            }
          >
            {recent.length ? (
              <ul className="divide-y divide-line">
                {recent.map((lead) => {
                  const initials = lead.name.trim().slice(0, 2).toUpperCase() || "LD";
                  const statusKey = lead.status as LeadStatus;
                  return (
                    <li
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      key={lead.id}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface-2 text-xs font-semibold text-muted">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/leads/${lead.id}`}
                            className={`${linkClass} block truncate text-sm text-text hover:text-accent-text`}
                          >
                            {lead.name}
                          </Link>
                          <p className="truncate text-xs text-muted" dir="ltr">
                            {lead.company || lead.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden text-xs text-faint sm:inline">
                          {lead.type === "quote" ? t("leadType.quote") : t("leadType.contact")}
                        </span>
                        <Badge status={lead.status} dot>
                          {t(`leadStatus.${statusKey}`)}
                        </Badge>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <span className="flex size-10 items-center justify-center rounded-xl border border-line-strong bg-surface-2 text-muted">
                  <Inbox size={18} aria-hidden />
                </span>
                <p className="text-sm text-muted">{t("overview.noLeads")}</p>
              </div>
            )}
          </Panel>
        )}

        {draftTypes.length > 0 && (
          <div id="drafts">
            <Panel title={t("overview.draftsTitle")}>
              {drafts.length ? (
                <ul className="divide-y divide-line">
                  {drafts.map((draft) => (
                    <li
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      key={draft.id}
                    >
                      <Link
                        href={`/admin/content/${draft.entity}/${draft.id}`}
                        className={`${linkClass} min-w-0 truncate text-sm`}
                      >
                        {draft.label || t("overview.untitledDraft")}
                      </Link>
                      <Badge status="draft" dot>
                        {t(`entities.${draft.entity}`)}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <span className="flex size-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                    <CheckCircle2 size={18} aria-hidden />
                  </span>
                  <p className="text-sm text-muted">{t("overview.noDrafts")}</p>
                </div>
              )}
            </Panel>
          </div>
        )}
      </div>

      <div className="mt-5">
        <Panel title={t("overview.quickLinks")}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {quickActions.map(({ href, label, desc, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col justify-between gap-3 rounded-xl border border-line-strong bg-surface-2/80 p-4 transition-all hover:border-line-lava-strong hover:bg-accent-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-500/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-9 items-center justify-center rounded-xl border border-line-strong bg-surface text-accent-text shadow-xs transition-colors group-hover:border-line-lava-strong group-hover:bg-accent-soft">
                    <Icon size={17} aria-hidden />
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="rtl-flip text-faint transition-colors group-hover:text-accent-text"
                    aria-hidden
                  />
                </div>
                <div>
                  <span className="block text-sm font-semibold text-text group-hover:text-accent-text">
                    {label}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">{desc}</span>
                </div>
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
