import { asc, desc, eq } from "drizzle-orm";
import { ArrowLeft, ExternalLink, Filter, Plus, RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ContentEditor } from "@/components/admin/content-editor";
import { type FormField } from "@/components/admin/content-fields";
import { ContentOrder } from "@/components/admin/content-order";
import { Badge, Empty, Label, PageHeading } from "@/components/admin/ui/frame";
import { DeleteButton } from "@/components/admin/ui/mutation-form";
import {
  buttonClass,
  cellClass,
  inputClass,
  linkClass,
  paneClass,
  primaryClass,
  rowClass,
  tableHeadClass,
  tableWrapClass,
} from "@/components/admin/ui/styles";
import { sectionRegistry } from "@/content/sections";
import { db } from "@/db";
import { media, projectMedia, projectServices, projectTechnologies } from "@/db/schema";
import { getAdminTranslations } from "@/server/admin-locale";
import { canPreviewSite, permits } from "@/server/auth/permissions";
import { requirePermission, type CurrentUser } from "@/server/auth/session";
import { deleteContent } from "@/server/content/actions";
import { catalog, contentTitle, isEntity, type Entity } from "@/server/content/catalog";
import {
  contentId,
  contentOptions,
  defaultTranslations,
  groupContent,
  listContent,
  orderContent,
  readContent,
} from "@/server/content/data";
import { type Field } from "@/server/content/fields";
import { createPreviewLink, safePreviewPath } from "@/server/content/preview";

const basePath = (entity: Entity) => `/admin/content/${entity}`;
const href = (entity: Entity, id: string) => `${basePath(entity)}/${encodeURIComponent(id)}`;
const defaultStatus = (row: Record<string, unknown>) =>
  String(row.status ?? (row.visible !== undefined ? (row.visible ? "visible" : "hidden") : ""));

const knownStatuses = new Set(["draft", "published", "archived", "visible", "hidden"]);

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ContentPage({
  params,
  searchParams,
}: {
  params: Promise<{ entity: string; record?: string[] }>;
  searchParams: Promise<SearchParams>;
}) {
  const { entity, record = [] } = await params;
  if (!isEntity(entity) || record.length > 1) notFound();
  const user = await requirePermission(`${entity}:read`);
  if (!record.length) return <ContentList entity={entity} user={user} search={await searchParams} />;
  const create = record[0] === "new";
  return <Edit entity={entity} user={user} id={create ? null : record[0]} />;
}

async function ContentList({
  entity,
  user,
  search,
}: {
  entity: Entity;
  user: CurrentUser;
  search: SearchParams;
}) {
  const [config, stored, t] = [catalog[entity], await listContent(entity), await getAdminTranslations()];
  const entityLabel = t(`entities.${entity}`);
  const rows = [...stored];
  const translations = entity === "ui_translations" ? defaultTranslations() : undefined;
  if (translations) {
    const keys = new Set(stored.map((row) => row.key));
    for (const key of Object.keys(translations.en)) if (!keys.has(key)) rows.push({ key });
  }
  const single = (key: string) => (typeof search[key] === "string" ? search[key] : "");
  const query = single("q").trim().toLowerCase();
  const group = single("group");
  const filter = single("status");
  const sort = single("sort");
  const byFacet = single("facet");
  const facets: Partial<Record<Entity, { key: string; label: string }>> = {
    projects: { key: "categoryId", label: t("content.facets.category") },
    faqs: { key: "category", label: t("content.facets.category") },
    technologies: { key: "category", label: t("content.facets.category") },
    testimonials: { key: "source", label: t("content.facets.source") },
    articles: { key: "tags", label: t("content.facets.tag") },
  };
  const facet = facets[entity];
  function facetValues(row: Record<string, unknown>) {
    const value = facet && row[facet.key];
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : typeof value === "string" && value
        ? [value]
        : [];
  }
  const facetOptions =
    entity === "projects" && permits(user.permissions, "project_categories:read")
      ? await contentOptions("project_categories")
      : [...new Set(rows.flatMap(facetValues))].sort().map((value) => ({ value, label: value }));
  const rawPage = z.coerce.number().int().positive().max(10000).safeParse(single("page"));
  const page = rawPage.data ?? 1;
  const title = (row: Record<string, unknown>) => contentTitle(row[config.title]);
  const groups = [...new Set(rows.map((row) => groupContent(entity, row)).filter(Boolean))].sort();
  const statuses = [...new Set(rows.map(defaultStatus).filter(Boolean))].sort();
  const matched = rows
    .filter((row) => {
      const key = contentId(entity, row);
      const copy = translations ? [row.en, row.ar, translations.en[key], translations.ar[key]] : [];
      const localized = row[config.title];
      const name =
        typeof localized === "object" && localized && "en" in localized && "ar" in localized
          ? [localized.en, localized.ar]
          : [title(row)];
      return (
        (!group || groupContent(entity, row) === group) &&
        (!filter || defaultStatus(row) === filter) &&
        (!byFacet || facetValues(row).includes(byFacet)) &&
        (!query ||
          [key, ...name, row.slug, ...copy].some((value) =>
            String(value ?? "").toLowerCase().includes(query),
          ))
      );
    })
    .sort((a, b) =>
      sort === "name" || (!config.ordered && sort !== "updated")
        ? title(a).localeCompare(title(b))
        : sort === "updated"
          ? Number(b.updatedAt ?? 0) - Number(a.updatedAt ?? 0)
          : groupContent(entity, a).localeCompare(groupContent(entity, b)) || orderContent(a, b),
    );
  const pageSize = 35;
  const shown = matched.slice((page - 1) * pageSize, page * pageSize);
  const canWrite = permits(user.permissions, `${entity}:write`);
  const canReorder = config.ordered && canWrite && permits(user.permissions, `${entity}:publish`);
  const partitions = config.groupBy ? (group ? [group] : groups) : [""];
  const more = (value: number) =>
    `?${new URLSearchParams({ q: single("q"), sort, status: filter, group, facet: byFacet, page: String(value) })}`;
  const hasFilters = Boolean(query || filter || group || byFacet || sort);

  const statusLabel = (value: string) =>
    knownStatuses.has(value)
      ? t(`status.${value as "draft" | "published" | "archived" | "visible" | "hidden"}`)
      : value;

  return (
    <>
      <PageHeading
        eyebrow={
          ["page_sections", "page_meta", "ui_translations"].includes(entity)
            ? t("nav.groups.pages")
            : t("nav.groups.content")
        }
        title={entityLabel}
        detail={t("content.recordCount", { count: matched.length })}
        actions={
          canWrite && (
            <Link href={href(entity, "new")} className={primaryClass}>
              <Plus size={16} aria-hidden />
              {t("content.newRecord")}
            </Link>
          )
        }
      />

      <form className={`${paneClass} mb-5 flex flex-wrap items-end gap-3`}>
        <div className="min-w-48 flex-1">
          <Label title={t("common.search")}>
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-faint"
                aria-hidden
              />
              <input
                className={`${inputClass} ps-9`}
                name="q"
                type="search"
                defaultValue={single("q")}
                placeholder={t("content.searchPlaceholder", { entity: entityLabel.toLowerCase() })}
              />
            </div>
          </Label>
        </div>

        {statuses.length > 0 && (
          <div className="min-w-36">
            <Label title={t("content.status")}>
              <select className={inputClass} name="status" defaultValue={filter}>
                <option value="">{t("content.allStatuses")}</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {statusLabel(status)}
                  </option>
                ))}
              </select>
            </Label>
          </div>
        )}

        {groups.length > 0 && (
          <div className="min-w-36">
            <Label title={t("content.page")}>
              <select className={inputClass} name="group" defaultValue={group}>
                <option value="">{t("content.allPages")}</option>
                {groups.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </Label>
          </div>
        )}

        {facet && facetOptions.length > 0 && (
          <div className="min-w-36">
            <Label title={facet.label}>
              <select className={inputClass} name="facet" defaultValue={byFacet}>
                <option value="">{t("common.all")}</option>
                {facetOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Label>
          </div>
        )}

        <div className="min-w-36">
          <Label title={t("content.sortBy")}>
            <select className={inputClass} name="sort" defaultValue={sort}>
              {config.ordered && <option value="">{t("content.displayOrder")}</option>}
              <option value="name">{t("content.sortName")}</option>
              <option value="updated">{t("content.sortUpdated")}</option>
            </select>
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <button className={`${primaryClass} min-h-11 px-4`}>
            <Filter size={15} aria-hidden />
            {t("common.applyFilters")}
          </button>
          {hasFilters && (
            <Link href={basePath(entity)} className={`${buttonClass} min-h-11 px-3`} title={t("common.clearFilters")}>
              <RotateCcw size={15} aria-hidden />
            </Link>
          )}
        </div>
      </form>

      {shown.length ? (
        <div className={tableWrapClass}>
          <table className="w-full text-start text-sm">
            <thead className={tableHeadClass}>
              <tr>
                <th scope="col" className={`${cellClass} text-start`}>
                  {translations ? t("content.columns.key") : t("content.columns.name")}
                </th>
                {translations ? (
                  <>
                    <th scope="col" className={`${cellClass} text-start`}>
                      {t("content.columns.english")}
                    </th>
                    <th scope="col" className={`${cellClass} text-start`}>
                      {t("content.columns.arabic")}
                    </th>
                  </>
                ) : (
                  <>
                    <th scope="col" className={`${cellClass} text-start`}>
                      {config.groupBy ? t("content.columns.page") : t("content.columns.status")}
                    </th>
                    <th scope="col" className={`${cellClass} whitespace-nowrap text-start`}>
                      {t("content.columns.updated")}
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => {
                const id = contentId(entity, row);
                const rawGroup = groupContent(entity, row);
                const rawStatus = defaultStatus(row);
                const badgeValue = rawGroup || rawStatus;
                return (
                  <tr className={rowClass} key={id}>
                    <td className={cellClass}>
                      <Link className={`${linkClass} font-semibold`} href={href(entity, id)}>
                        {title(row) || id}
                      </Link>
                    </td>
                    {translations ? (
                      <>
                        <td className={`${cellClass} max-w-sm truncate text-ash-200 xl:max-w-md`} dir="ltr">
                          {String(row.en ?? translations.en[id] ?? "—")}
                        </td>
                        <td dir="rtl" lang="ar" className={`${cellClass} max-w-sm truncate text-ash-200 xl:max-w-md`}>
                          {String(row.ar ?? translations.ar[id] ?? "—")}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className={cellClass}>
                          {badgeValue ? (
                            <Badge status={rawGroup ? "neutral" : rawStatus} dot={!rawGroup}>
                              {rawGroup ? rawGroup : statusLabel(rawStatus)}
                            </Badge>
                          ) : (
                            <span className="text-faint">—</span>
                          )}
                        </td>
                        <td className={`${cellClass} whitespace-nowrap font-mono text-xs text-muted tabular-nums`} dir="ltr">
                          {row.updatedAt instanceof Date ? row.updatedAt.toISOString().slice(0, 10) : "—"}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          action={
            hasFilters ? (
              <Link href={basePath(entity)} className={buttonClass}>
                {t("common.clearFilters")}
              </Link>
            ) : undefined
          }
        >
          {query || filter || group || byFacet ? t("content.emptyFiltered") : t("content.emptyInitial")}
        </Empty>
      )}

      {(page > 1 || matched.length > page * pageSize) && (
        <div className="mt-5 flex items-center justify-between gap-2 text-sm">
          <div className="flex gap-2">
            {page > 1 && (
              <Link className={buttonClass} href={more(page - 1)}>
                {t("common.previousPage")}
              </Link>
            )}
            {matched.length > page * pageSize && (
              <Link className={buttonClass} href={more(page + 1)}>
                {t("common.nextPage")}
              </Link>
            )}
          </div>
          <span className="font-mono text-xs text-faint">{t("common.pageNumber", { page })}</span>
        </div>
      )}

      {canReorder && !query && !filter && !sort && !byFacet && (
        <div className="mt-5 grid gap-4">
          {partitions.map((partition) => {
            const items = rows
              .filter((row) => groupContent(entity, row) === partition)
              .sort(orderContent)
              .map((row) => {
                const id = contentId(entity, row);
                return { id, label: title(row) || id, href: href(entity, id) };
              });
            return (
              items.length > 1 && (
                <div className={paneClass} key={partition}>
                  <ContentOrder entity={entity} group={partition} items={items} />
                </div>
              )
            );
          })}
        </div>
      )}
    </>
  );
}

async function Edit({ entity, user, id }: { entity: Entity; user: CurrentUser; id: string | null }) {
  const config = catalog[entity];
  const canWrite = permits(user.permissions, `${entity}:write`);
  const canPublish = permits(user.permissions, `${entity}:publish`);
  if (id === null && !canWrite) notFound();
  if (id && !config.key && !z.uuid().safeParse(id).success) notFound();

  const [stored, t] = await Promise.all([
    id ? readContent(entity, id) : undefined,
    getAdminTranslations(),
  ]);
  const entityLabel = t(`entities.${entity}`);
  const translationDefaults = id && entity === "ui_translations" ? defaultTranslations() : null;
  const defaultStrings =
    translationDefaults && id ? [translationDefaults.en[id], translationDefaults.ar[id]] : null;
  if (id && !stored && !defaultStrings?.some((copy) => copy !== undefined)) notFound();
  const record = stored ?? (id && config.key ? { [config.key]: id } : {});

  async function clientFields(fields: Field[]): Promise<FormField[]> {
    return Promise.all(
      fields.map(async ({ schema: _schema, fields: nested, relation, ...field }) => {
        void _schema;
        return {
          ...field,
          relation,
          fields: nested ? await clientFields(nested) : undefined,
          choices: relation
            ? permits(user.permissions, `${relation}:read`)
              ? await contentOptions(relation)
              : []
            : field.choices,
        };
      }),
    );
  }

  const [fields, assets, gallery, linkedTechnologies, linkedServices] = await Promise.all([
    clientFields(config.fields),
    permits(user.permissions, "media:read")
      ? db
          .select({
            id: media.id,
            url: media.url,
            name: media.originalName,
            kind: media.kind,
            folder: media.folder,
          })
          .from(media)
          .orderBy(desc(media.createdAt))
      : [],
    id && entity === "projects"
      ? db.select().from(projectMedia).where(eq(projectMedia.projectId, id)).orderBy(asc(projectMedia.sortOrder))
      : [],
    id && entity === "projects"
      ? db.select().from(projectTechnologies).where(eq(projectTechnologies.projectId, id))
      : [],
    id && entity === "projects"
      ? db.select().from(projectServices).where(eq(projectServices.projectId, id))
      : [],
  ]);

  if (entity === "projects") {
    record.technologyIds = linkedTechnologies.map((row) => row.technologyId);
    record.serviceIds = linkedServices.map((row) => row.serviceId);
  }
  if (defaultStrings) {
    const en = fields.find((field) => field.key === "en");
    const ar = fields.find((field) => field.key === "ar");
    if (en) en.label = t("content.englishOverride");
    if (ar) ar.label = t("content.arabicOverride");
  }

  let sectionLabels: Record<string, string> | undefined;
  if (entity === "page_sections") {
    const pages = sectionRegistry[String(record.pageKey) as keyof typeof sectionRegistry];
    const found = pages?.[String(record.sectionKey) as keyof typeof pages];
    if (found) {
      sectionLabels = Object.fromEntries(
        Object.entries((found as { fields: Record<string, { label: string }> }).fields).map(([key, field]) => [
          key,
          field.label,
        ]),
      );
    }
  }

  let publicPath = config.publicPath;
  if (entity === "page_sections" || entity === "page_meta") publicPath = String(record.pageKey ?? "");
  publicPath = publicPath?.replace("{slug}", String(record.slug ?? "{slug}"));
  if (publicPath === "home") publicPath = "";
  if (publicPath === "portfolio") publicPath = "work";
  const paths =
    stored && canPreviewSite(user.permissions) && publicPath !== undefined
      ? ["en", "ar"].map((locale) => safePreviewPath(`/${locale}${publicPath ? "/" + publicPath : ""}`))
      : [];

  return (
    <>
      <Link
        href={basePath(entity)}
        className={`${linkClass} mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-lava-300`}
      >
        <ArrowLeft size={16} className="rtl-flip" aria-hidden />
        {entityLabel}
      </Link>

      <PageHeading
        title={
          id
            ? contentTitle(record[config.title]) || id
            : t("content.newRecordTitle", { entity: entityLabel })
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {paths.map(
              (path, index) =>
                path && (
                  <a
                    key={path}
                    href={createPreviewLink(user.id, path)}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClass}
                  >
                    {t("content.previewLocale", { locale: index === 0 ? "EN" : "AR" })}
                    <ExternalLink size={14} className="rtl-flip" aria-hidden />
                  </a>
                ),
            )}
            {stored && id && permits(user.permissions, `${entity}:delete`) && (
              <DeleteButton
                item={t("content.deleteRecordItem")}
                action={deleteContent.bind(null, entity, id)}
                onDeleted={basePath(entity)}
              />
            )}
          </div>
        }
      />

      {defaultStrings && (
        <div className={`${paneClass} mb-5 grid gap-4 text-sm sm:grid-cols-2`}>
          <div className="rounded-xl border border-line bg-obsidian-900/70 p-3.5">
            <h2 className="text-xs font-semibold text-muted">{t("content.englishDefault")}</h2>
            <p className="mt-1.5 text-ash-50" dir="ltr">
              {defaultStrings[0] ?? "—"}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-obsidian-900/70 p-3.5">
            <h2 className="text-xs font-semibold text-muted">{t("content.arabicDefault")}</h2>
            <p className="mt-1.5 text-ash-50" lang="ar" dir="rtl">
              {defaultStrings[1] ?? "—"}
            </p>
          </div>
        </div>
      )}

      <ContentEditor
        entity={entity}
        id={stored ? id : null}
        titleKey={config.title}
        fields={fields}
        record={record}
        assets={assets}
        initialGallery={gallery}
        sectionLabels={sectionLabels}
        canWrite={canWrite}
        canPublish={canPublish}
        fixedKey={id ? config.key : undefined}
      />
    </>
  );
}
