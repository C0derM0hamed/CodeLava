import { and, desc, eq } from "drizzle-orm";
import { Filter, RotateCcw, ScrollText } from "lucide-react";
import Link from "next/link";
import { Badge, Empty, Label, PageHeading } from "@/components/admin/ui/frame";
import {
  buttonClass,
  cellClass,
  inputClass,
  paneClass,
  primaryClass,
  rowClass,
  tableHeadClass,
  tableWrapClass,
} from "@/components/admin/ui/styles";
import { db } from "@/db";
import { auditLogs, users } from "@/db/schema";
import { getAdminTranslations } from "@/server/admin-locale";
import { requirePermission } from "@/server/auth/session";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; entity?: string; action?: string }>;
}) {
  const [, filters, t] = await Promise.all([
    requirePermission("audit:read"),
    searchParams,
    getAdminTranslations(),
  ]);
  const entity = typeof filters.entity === "string" ? filters.entity.slice(0, 64).trim() : "";
  const action = typeof filters.action === "string" ? filters.action.slice(0, 64).trim() : "";
  const page = /^\d{1,4}$/.test(filters.page ?? "") ? Math.max(1, Number(filters.page)) : 1;
  const size = 40;
  const events = await db
    .select({ log: auditLogs, actor: users.email })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .where(and(entity ? eq(auditLogs.entity, entity) : undefined, action ? eq(auditLogs.action, action) : undefined))
    .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
    .limit(size + 1)
    .offset((page - 1) * size);
  const more = (nextPage: number) => `?${new URLSearchParams({ page: String(nextPage), entity, action })}`;
  const hasFilters = Boolean(entity || action);

  return (
    <>
      <PageHeading
        eyebrow={t("nav.groups.administration")}
        title={t("audit.title")}
        detail={t("audit.detail")}
      />

      <form className={`${paneClass} mb-5 flex flex-wrap items-end gap-3`}>
        <div className="min-w-44 flex-1 sm:max-w-xs">
          <Label title={t("audit.entity")}>
            <input className={inputClass} name="entity" dir="ltr" defaultValue={entity} />
          </Label>
        </div>
        <div className="min-w-44 flex-1 sm:max-w-xs">
          <Label title={t("audit.action")}>
            <input className={inputClass} name="action" dir="ltr" defaultValue={action} />
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <button className={`${primaryClass} min-h-11 px-4`}>
            <Filter size={15} aria-hidden />
            {t("audit.filterLog")}
          </button>
          {hasFilters && (
            <Link href="/admin/audit" className={`${buttonClass} min-h-11 px-3`} title={t("common.clearFilters")}>
              <RotateCcw size={15} aria-hidden />
            </Link>
          )}
        </div>
      </form>

      {events.length ? (
        <div className={tableWrapClass}>
          <table className="w-full text-sm">
            <thead className={tableHeadClass}>
              <tr>
                {[
                  t("audit.columns.time"),
                  t("audit.columns.actor"),
                  t("audit.columns.action"),
                  t("audit.columns.entity"),
                  t("audit.columns.details"),
                ].map((label) => (
                  <th key={label} scope="col" className={`${cellClass} whitespace-nowrap text-start`}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.slice(0, size).map(({ log, actor }) => (
                <tr key={log.id} className={rowClass}>
                  <td className={`${cellClass} whitespace-nowrap font-mono text-xs text-muted tabular-nums`} dir="ltr">
                    {log.createdAt.toISOString().slice(0, 19).replace("T", " ")}
                  </td>
                  <td className={`${cellClass} text-ash-200`} dir={actor ? "ltr" : undefined}>
                    {actor ?? t("audit.systemPublic")}
                  </td>
                  <td className={cellClass}>
                    <Badge status={log.action}>{log.action.replaceAll("_", " ")}</Badge>
                  </td>
                  <td className={cellClass}>
                    <span className="font-medium text-ash-50" dir="ltr">
                      {log.entity}
                    </span>
                    {log.entityId && (
                      <p className="break-all font-mono text-xs text-faint" dir="ltr">
                        {log.entityId}
                      </p>
                    )}
                  </td>
                  <td className={cellClass}>
                    {log.meta ? (
                      <details>
                        <summary className="cursor-pointer text-xs font-medium text-accent-text hover:underline">
                          {t("common.view")}
                        </summary>
                        <pre
                          dir="ltr"
                          className="mt-2 max-w-64 overflow-auto rounded-lg border border-line bg-obsidian-950 p-2.5 font-mono text-xs text-ash-200"
                        >
                          {JSON.stringify(log.meta, null, 2)}
                        </pre>
                      </details>
                    ) : (
                      <span className="text-faint">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon={<ScrollText size={20} aria-hidden />}>{t("audit.empty")}</Empty>
      )}

      {(page > 1 || events.length > size) && (
        <nav className="mt-5 flex items-center justify-between gap-2" aria-label={t("audit.pagesAria")}>
          <div className="flex gap-2">
            {page > 1 && (
              <Link className={buttonClass} href={more(page - 1)}>
                {t("common.previousPage")}
              </Link>
            )}
            {events.length > size && (
              <Link className={buttonClass} href={more(page + 1)}>
                {t("common.nextPage")}
              </Link>
            )}
          </div>
          <span className="font-mono text-xs text-faint">{t("common.pageNumber", { page })}</span>
        </nav>
      )}
    </>
  );
}
