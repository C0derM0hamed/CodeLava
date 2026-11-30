import { desc, eq } from "drizzle-orm";
import { ArrowLeft, Download, FileText, Paperclip } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Badge, Label, PageHeading, Panel } from "@/components/admin/ui/frame";
import { MutationForm } from "@/components/admin/ui/mutation-form";
import { inputClass, linkClass } from "@/components/admin/ui/styles";
import { db } from "@/db";
import { leadAttachments, leadNotes, leads, roles, users } from "@/db/schema";
import { getAdminTranslations } from "@/server/admin-locale";
import { permits } from "@/server/auth/permissions";
import { requirePermission } from "@/server/auth/session";
import { contentOptions } from "@/server/content/data";
import { addLeadNote, updateLead } from "@/server/leads/admin-actions";
import { transitions, type LeadStatus } from "@/server/leads/pipeline";

export default async function LeadDetail({ params }: { params: Promise<{ id: string }> }) {
  const [actor, rawParams, t] = await Promise.all([
    requirePermission("leads:read"),
    params,
    getAdminTranslations(),
  ]);
  const id = z.uuid().safeParse(rawParams.id).data;
  if (!id) notFound();
  const [lead] = await db.select().from(leads).where(eq(leads.id, id));
  if (!lead) notFound();

  const [notes, attachments, assignees, serviceList] = await Promise.all([
    db
      .select({ text: leadNotes.body, createdAt: leadNotes.createdAt, author: users.name, id: leadNotes.id })
      .from(leadNotes)
      .leftJoin(users, eq(leadNotes.userId, users.id))
      .where(eq(leadNotes.leadId, id))
      .orderBy(desc(leadNotes.createdAt)),
    db
      .select({ id: leadAttachments.id, name: leadAttachments.originalName, size: leadAttachments.size })
      .from(leadAttachments)
      .where(eq(leadAttachments.leadId, id))
      .orderBy(desc(leadAttachments.createdAt)),
    db
      .select({ id: users.id, name: users.name, active: users.active, permissions: roles.permissions })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id)),
    contentOptions("services"),
  ]);

  const canWrite = permits(actor.permissions, "leads:write");
  const currentAssignee = assignees.find(({ id: uid }) => uid === lead.assignedTo);
  const assigneeOptions = assignees.filter(
    ({ id: uid, active, permissions }) => uid === lead.assignedTo || (active && permits(permissions, "leads:read")),
  );
  const serviceNames = new Map(serviceList.map(({ value, label }) => [value, label]));
  const statusKey = lead.status as LeadStatus;

  const fields: { label: string; value: string; ltr?: boolean }[] = [
    { label: t("leads.detail.fields.email"), value: lead.email, ltr: true },
    { label: t("leads.detail.fields.phone"), value: lead.phone ?? "", ltr: true },
    { label: t("leads.detail.fields.company"), value: lead.company ?? "" },
    { label: t("leads.detail.fields.country"), value: lead.country ?? "" },
    { label: t("leads.detail.fields.locale"), value: lead.locale ?? "" },
    {
      label: t("leads.detail.fields.services"),
      value: lead.serviceIds.map((serviceId) => serviceNames.get(serviceId) ?? serviceId).join(", "),
    },
    { label: t("leads.detail.fields.budget"), value: [lead.budget, lead.currency].filter(Boolean).join(" ") },
    { label: t("leads.detail.fields.timeline"), value: lead.timeline ?? "" },
    { label: t("leads.detail.fields.sourcePath"), value: lead.sourcePath ?? "", ltr: true },
    { label: t("leads.detail.fields.referrer"), value: lead.referrer ?? "", ltr: true },
    {
      label: t("leads.detail.fields.consent"),
      value: lead.metadata.consent === true ? String(lead.metadata.consentAt ?? t("leads.detail.consentGiven")) : "",
      ltr: true,
    },
    ...Object.entries(lead.utm).map(([key, value]) => ({ label: key, value: String(value ?? ""), ltr: true })),
  ].filter((item) => Boolean(item.value));

  return (
    <>
      <Link
        className={`${linkClass} mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-lava-300`}
        href="/admin/leads"
      >
        <ArrowLeft size={16} className="rtl-flip" aria-hidden />
        {t("leads.detail.back")}
      </Link>

      <PageHeading
        title={lead.name}
        detail={`${lead.type === "quote" ? t("leadType.quoteRequest") : t("leadType.contactInquiry")} · ${lead.createdAt.toISOString().slice(0, 16).replace("T", " ")} ${t("common.utc")}`}
        actions={
          <Badge status={lead.status} dot>
            {t(`leadStatus.${statusKey}`)}
          </Badge>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,26rem)]">
        <div className="grid gap-5">
          <Panel title={t("leads.detail.message")}>
            <div className="rounded-xl border border-line bg-obsidian-900/80 p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-ash-50" dir="auto">
                {lead.message}
              </p>
            </div>
          </Panel>

          <Panel title={t("leads.detail.requestDetails")}>
            <dl className="grid gap-4 sm:grid-cols-2">
              {fields.map(({ label, value, ltr }, index) => (
                <div
                  className="rounded-xl border border-line bg-obsidian-900/55 px-3.5 py-2.5 text-sm break-all"
                  key={`${label}-${index}`}
                >
                  <dt className="text-xs font-medium text-muted">{label}</dt>
                  <dd className="mt-1 font-medium text-ash-50" dir={ltr ? "ltr" : "auto"}>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {!!Object.keys(lead.details).length && (
              <dl className="mt-4 grid gap-3 border-t border-line pt-4">
                {Object.entries(lead.details).map(([key, value]) => (
                  <div key={key} className="min-w-0 break-words rounded-xl border border-line bg-obsidian-900/55 px-3.5 py-2.5 text-sm">
                    <dt className="text-xs font-medium text-muted">{key}</dt>
                    <dd className="mt-1 text-ash-50" dir="auto">
                      {typeof value === "string" ? value : JSON.stringify(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </Panel>

          <Panel title={t("leads.detail.attachments")}>
            {attachments.length ? (
              <ul className="grid gap-2.5">
                {attachments.map((file) => (
                  <li
                    key={file.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-obsidian-900/75 px-3.5 py-2.5 text-sm"
                  >
                    <a
                      download
                      href={`/api/admin/leads/attachments/${file.id}`}
                      className={`${linkClass} flex min-w-0 items-center gap-2.5 break-all`}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-lava-500/30 bg-lava-500/12 text-lava-300">
                        <FileText size={15} aria-hidden />
                      </span>
                      <span className="truncate">{file.name}</span>
                      <Download size={14} className="shrink-0 text-muted" aria-hidden />
                    </a>
                    <span className="rounded-md border border-line bg-obsidian-800 px-2 py-0.5 font-mono text-xs text-muted" dir="ltr">
                      {Math.max(1, Math.round(file.size / 1024))} KB
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center gap-2.5 text-sm text-muted">
                <Paperclip size={15} className="text-faint" aria-hidden />
                <span>{t("leads.detail.noAttachments")}</span>
              </div>
            )}
          </Panel>
        </div>

        <div className="grid gap-5">
          <Panel title={t("leads.detail.pipeline")}>
            {canWrite ? (
              <MutationForm
                key={`${lead.status}-${lead.assignedTo}`}
                success={t("leads.detail.leadUpdated")}
                label={t("leads.detail.updateLead")}
                action={async (form) => {
                  "use server";
                  return updateLead({ id, status: form.get("status"), assignedTo: form.get("assignedTo") || null });
                }}
              >
                <Label title={t("leads.detail.stage")}>
                  <select name="status" className={inputClass} defaultValue={lead.status}>
                    {[lead.status, ...transitions[lead.status]].map((status) => (
                      <option key={status} value={status}>
                        {t(`leadStatus.${status as LeadStatus}`)}
                      </option>
                    ))}
                  </select>
                </Label>
                <Label title={t("leads.detail.assignedTo")}>
                  <select name="assignedTo" className={inputClass} defaultValue={lead.assignedTo ?? ""}>
                    <option value="">{t("leads.detail.unassigned")}</option>
                    {assigneeOptions.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </Label>
              </MutationForm>
            ) : (
              <p className="text-sm text-muted">
                {t("leads.detail.assignedToReadonly", {
                  name: currentAssignee?.name ?? t("leads.detail.noOne"),
                })}
              </p>
            )}
          </Panel>

          <Panel title={t("leads.detail.notes")}>
            {canWrite && (
              <MutationForm
                resetOnSuccess
                success={t("leads.detail.noteAdded")}
                label={t("leads.detail.addNote")}
                action={async (form) => {
                  "use server";
                  return addLeadNote({ id, body: form.get("body") });
                }}
              >
                <Label title={t("leads.detail.internalNote")}>
                  <textarea
                    className={inputClass}
                    name="body"
                    rows={3}
                    maxLength={5000}
                    placeholder={t("leads.detail.notePlaceholder")}
                    required
                  />
                </Label>
              </MutationForm>
            )}
            {notes.length ? (
              <ol className="mt-5 grid gap-3 border-t border-line pt-4">
                {notes.map((note) => (
                  <li
                    key={note.id}
                    className="rounded-xl border border-line border-s-2 border-s-lava-500/70 bg-obsidian-900/70 px-3.5 py-3"
                  >
                    <p className="text-xs text-muted">
                      <span className="font-semibold text-ash-200">
                        {note.author ?? t("leads.detail.formerTeammate")}
                      </span>
                      {" · "}
                      <span className="font-mono tabular-nums" dir="ltr">
                        {note.createdAt.toISOString().slice(0, 16).replace("T", " ")} {t("common.utc")}
                      </span>
                    </p>
                    <p className="mt-1.5 whitespace-pre-wrap break-words text-sm text-ash-50" dir="auto">
                      {note.text}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-sm text-muted">{t("leads.detail.noNotes")}</p>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
