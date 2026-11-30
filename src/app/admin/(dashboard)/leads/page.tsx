import { ArrowDownToLine, Filter, RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { Badge, Empty, Label, PageHeading } from "@/components/admin/ui/frame";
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
import { getAdminTranslations } from "@/server/admin-locale";
import { requirePermission } from "@/server/auth/session";
import { contentOptions } from "@/server/content/data";
import { listLeads, parseLeadFilters } from "@/server/leads/admin-data";
import { statuses, type LeadStatus } from "@/server/leads/pipeline";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [, rawParams, t] = await Promise.all([
    requirePermission("leads:read"),
    searchParams,
    getAdminTranslations(),
  ]);
  const filters = parseLeadFilters(rawParams);
  const page = filters.page ?? 1;
  const size = 30;
  const [rows, services] = await Promise.all([
    listLeads(filters, size + 1, (page - 1) * size),
    contentOptions("services"),
  ]);
  const query = new URLSearchParams(
    Object.entries(filters).filter(([key]) => key !== "page") as [string, string][],
  );
  const paging = (next: number) => `?${new URLSearchParams([...query, ["page", String(next)]])}`;
  const hasFilters = query.size > 0;

  return (
    <>
      <PageHeading
        eyebrow={t("nav.groups.workspace")}
        title={t("leads.title")}
        detail={t("leads.detailCount", { count: Math.min(rows.length, size) })}
        actions={
          <a href={`/api/admin/leads/export?${query}`} className={buttonClass}>
            <ArrowDownToLine size={16} aria-hidden />
            {t("leads.exportCsv")}
          </a>
        }
      />

      {/* Quick stage filter pills */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <Link
          href="/admin/leads"
          className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            !filters.status
              ? "border-line-lava-strong bg-accent-soft font-semibold text-accent-text"
              : "border-line-strong bg-surface text-muted shadow-xs hover:border-line-lava hover:text-text"
          }`}
        >
          {t("leads.allStatuses")}
        </Link>
        {statuses.map((status) => {
          const active = filters.status === status;
          const next = new URLSearchParams(query);
          next.set("status", status);
          return (
            <Link
              key={status}
              href={`/admin/leads?${next}`}
              className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors ${
                active
                  ? "border-line-lava-strong bg-accent-soft font-semibold text-accent-text"
                  : "border-line-strong bg-surface text-muted shadow-xs hover:border-line-lava hover:text-text"
              }`}
            >
              {t(`leadStatus.${status}`)}
            </Link>
          );
        })}
      </div>

      {/* Filter toolbar card */}
      <form className={`${paneClass} mb-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 xl:items-end`}>
        <div className="sm:col-span-2">
          <Label title={t("common.search")}>
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-faint"
                aria-hidden
              />
              <input
                name="q"
                type="search"
                className={`${inputClass} ps-9`}
                defaultValue={filters.q}
                placeholder={t("leads.searchPlaceholder")}
              />
            </div>
          </Label>
        </div>
        <Label title={t("leads.status")}>
          <select className={inputClass} name="status" defaultValue={filters.status ?? ""}>
            <option value="">{t("leads.allStatuses")}</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t(`leadStatus.${status}`)}
              </option>
            ))}
          </select>
        </Label>
        <Label title={t("leads.type")}>
          <select className={inputClass} name="type" defaultValue={filters.type ?? ""}>
            <option value="">{t("leads.allTypes")}</option>
            <option value="contact">{t("leadType.contact")}</option>
            <option value="quote">{t("leadType.quote")}</option>
          </select>
        </Label>
        <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
          <Label title={t("leads.service")}>
            <select className={inputClass} name="service" defaultValue={filters.service ?? ""}>
              <option value="">{t("leads.allServices")}</option>
              {services.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Label>
        </div>
        <div className="xl:col-span-2">
          <Label title={t("leads.fromUtc")}>
            <input className={inputClass} name="from" type="date" dir="ltr" defaultValue={filters.from} />
          </Label>
        </div>
        <div className="xl:col-span-2">
          <Label title={t("leads.toUtc")}>
            <input className={inputClass} name="to" type="date" dir="ltr" defaultValue={filters.to} />
          </Label>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3 xl:col-span-2 xl:justify-end">
          <button className={`${primaryClass} min-h-11 flex-1 px-4 sm:flex-none`}>
            <Filter size={15} aria-hidden />
            {t("common.applyFilters")}
          </button>
          {hasFilters && (
            <Link href="/admin/leads" className={`${buttonClass} min-h-11 px-3.5`} title={t("common.clearFilters")}>
              <RotateCcw size={15} aria-hidden />
              <span>{t("common.clearFilters")}</span>
            </Link>
          )}
        </div>
      </form>

      {rows.length ? (
        <div className={tableWrapClass}>
          <table className="w-full text-sm">
            <thead className={tableHeadClass}>
              <tr>
                {[
                  t("leads.columns.lead"),
                  t("leads.columns.type"),
                  t("leads.columns.stage"),
                  t("leads.columns.received"),
                ].map((label) => (
                  <th scope="col" key={label} className={`${cellClass} whitespace-nowrap text-start`}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, size).map((lead) => {
                const initials = lead.name.trim().slice(0, 2).toUpperCase() || "LD";
                const statusKey = lead.status as LeadStatus;
                return (
                  <tr className={rowClass} key={lead.id}>
                    <td className={cellClass}>
                      <div className="flex items-center gap-3">
                        <span className="hidden size-9 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface-2 text-xs font-semibold text-muted sm:flex">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <Link href={`/admin/leads/${lead.id}`} className={`${linkClass} block font-semibold`}>
                            {lead.name}
                          </Link>
                          <p className="break-all text-xs text-muted" dir="ltr">
                            {lead.company || lead.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={cellClass}>
                      <span className="inline-flex rounded-lg border border-line-strong bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-muted">
                        {lead.type === "quote" ? t("leadType.quote") : t("leadType.contact")}
                      </span>
                    </td>
                    <td className={cellClass}>
                      <Badge status={lead.status} dot>
                        {t(`leadStatus.${statusKey}`)}
                      </Badge>
                    </td>
                    <td className={`${cellClass} whitespace-nowrap font-mono text-xs text-muted tabular-nums`} dir="ltr">
                      {lead.createdAt.toISOString().slice(0, 10)}
                    </td>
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
              <Link href="/admin/leads" className={buttonClass}>
                {t("common.clearFilters")}
              </Link>
            ) : undefined
          }
        >
          {hasFilters ? t("leads.emptyFiltered") : t("leads.emptyInitial")}
        </Empty>
      )}

      {(page > 1 || rows.length > size) && (
        <nav aria-label={t("leads.pagesAria")} className="mt-5 flex items-center justify-between gap-2">
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={paging(page - 1)} className={buttonClass}>
                {t("common.previousPage")}
              </Link>
            )}
            {rows.length > size && (
              <Link href={paging(page + 1)} className={buttonClass}>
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
