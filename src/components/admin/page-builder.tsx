"use client";

import { ArrowLeft, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { savePageCopy, savePageLayout } from "@/server/content/page-builder-actions";
import type { PageLayout } from "@/server/content/page-builder";
import { ContentFields, type FormField, type FormValues } from "./content-fields";
import { useToast } from "./ui/feedback";
import { Badge } from "./ui/frame";
import { SortableList } from "./ui/sortable";
import { buttonClass, linkClass, paneClass, primaryClass } from "./ui/styles";

type Section = { key: string; label: string; draft: boolean; liveVisible: boolean };

export function PageBuilder({
  page,
  sections,
  initial,
  version,
  canWrite,
  canPublish,
  hasLayoutDraft,
  previews,
}: {
  page: string;
  sections: Section[];
  initial: PageLayout;
  version: string;
  canWrite: boolean;
  canPublish: boolean;
  hasLayoutDraft: boolean;
  previews: ReactNode;
}) {
  const t = useTranslations("admin");
  const [layout, setLayout] = useState(initial);
  const [pending, setPending] = useState(false);
  const toast = useToast();
  const router = useRouter();
  const edited = JSON.stringify(layout) !== JSON.stringify(initial);
  const canEditLayout = canWrite && page === "home";
  const hasCopyDraft = sections.some(({ draft }) => draft);
  const byKey = new Map(sections.map((section) => [section.key, section]));
  const byLayoutKey = new Map(layout.map((item) => [item.key, item]));

  async function save(publish: boolean) {
    setPending(true);
    try {
      const result = await savePageLayout({ page, version, layout, publish });
      if (result.ok) {
        toast(publish ? t("pages.pagePublished") : t("pages.layoutDraftSaved"));
        router.refresh();
      } else {
        toast(result.error, true);
      }
    } catch {
      toast(t("common.requestFailed"), true);
    } finally {
      setPending(false);
    }
  }

  function renderItem(id: string) {
    const { label, draft, liveVisible } = byKey.get(id)!;
    const { visible } = byLayoutKey.get(id)!;
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 px-1">
        <div className="min-w-0">
          <Link
            className="block wrap-anywhere text-sm font-semibold text-text underline-offset-4 transition-colors hover:text-accent-text hover:underline"
            href={`/admin/pages/${page}/${encodeURIComponent(id)}`}
          >
            {label}
          </Link>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Badge status={liveVisible ? "visible" : "hidden"} dot>
              {liveVisible ? t("pages.visible") : t("pages.hidden")}
            </Badge>
            {draft && (
              <Badge status="draft" dot>
                {t("pages.copyDraft")}
              </Badge>
            )}
            {visible !== liveVisible && (
              <Badge tone="warning">
                {visible ? t("pages.showOnPublish") : t("pages.hideOnPublish")}
              </Badge>
            )}
          </div>
        </div>
        {canEditLayout && (
          <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-text shadow-xs hover:border-line-lava-strong">
            <input
              type="checkbox"
              aria-label={t("pages.showSectionAria", { label })}
              className="size-4 accent-lava-500"
              disabled={pending}
              checked={visible}
              onChange={(event) =>
                setLayout((items) =>
                  items.map((item) => (item.key === id ? { ...item, visible: event.target.checked } : item)),
                )
              }
            />
            {t("pages.show")}
          </label>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <section aria-label={t("pages.layoutAria")} className={paneClass}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
          <h2 className="font-display text-lg font-semibold text-text">
            {page === "home" ? t("pages.sectionOrder") : t("pages.pageCopy")}
          </h2>
          {hasLayoutDraft && (
            <Badge status="draft" dot>
              {t("pages.layoutDraft")}
            </Badge>
          )}
        </div>
        {canEditLayout ? (
          <SortableList
            items={layout.map(({ key }) => ({ id: key, label: byKey.get(key)!.label }))}
            disabled={pending}
            onChange={(ids) => setLayout(ids.map((id) => byLayoutKey.get(id)!))}
          >
            {({ id }) => renderItem(id)}
          </SortableList>
        ) : (
          <ol className="divide-y divide-line">
            {layout.map(({ key }) => (
              <li className="py-3 first:pt-0 last:pb-0" key={key}>
                {renderItem(key)}
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-2.5" aria-busy={pending}>
        {canPublish && (
          <button
            className={primaryClass}
            type="button"
            disabled={pending || (!edited && !hasLayoutDraft && !hasCopyDraft)}
            onClick={() => void save(true)}
          >
            <Send size={15} className="rtl-flip" aria-hidden />
            {t("pages.publishPage")}
          </button>
        )}
        {canEditLayout && (
          <button
            className={buttonClass}
            type="button"
            disabled={pending || !edited}
            onClick={() => void save(false)}
          >
            {t("pages.saveLayoutDraft")}
          </button>
        )}
        {edited || pending ? (
          <span className="text-sm text-muted" role="status">
            {t("pages.saveToPreview")}
          </span>
        ) : (
          previews
        )}
      </div>
    </div>
  );
}

export function PageCopyEditor({
  page,
  section,
  version,
  fields,
  initial,
  canWrite,
  previews,
}: {
  page: string;
  section: string;
  version: string;
  fields: FormField[];
  initial: FormValues;
  canWrite: boolean;
  previews: ReactNode;
}) {
  const t = useTranslations("admin");
  const [copy, setCopy] = useState(initial);
  const [pending, setPending] = useState(false);
  const toast = useToast();
  const router = useRouter();
  const edited = JSON.stringify(copy) !== JSON.stringify(initial);

  async function save() {
    setPending(true);
    try {
      const result = await savePageCopy({ page, section, version, copy });
      if (result.ok) {
        toast(t("pages.copyDraftSaved"));
        router.refresh();
      } else {
        toast(result.error, true);
      }
    } catch {
      toast(t("common.requestFailed"), true);
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (edited && !pending) void save();
      }}
    >
      <fieldset disabled={!canWrite || pending} className={`${paneClass} w-full min-w-0`}>
        <ContentFields
          fields={fields}
          values={copy}
          assets={[]}
          change={(key, value) => setCopy((current) => ({ ...current, [key]: value }))}
        />
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line-strong bg-surface px-5 py-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2.5">
          {canWrite && (
            <button className={primaryClass} disabled={pending || !edited}>
              {t("pages.saveCopyDraft")}
            </button>
          )}
          {!edited && !pending && previews}
        </div>
        <Link href={`/admin/pages/${page}`} className={`${linkClass} inline-flex items-center gap-1.5 text-sm`}>
          <ArrowLeft size={15} className="rtl-flip" aria-hidden />
          {t("pages.backToBuilder")}
        </Link>
      </div>
    </form>
  );
}
