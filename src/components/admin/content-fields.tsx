"use client";

import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import { renderMarkdown } from "@/lib/markdown";
import type { Field, Option } from "@/server/content/fields";
import { MediaPicker, type MediaOption } from "./media-picker";
import { Label } from "./ui/frame";
import { buttonClass, inputClass } from "./ui/styles";

export type FormField = Omit<Field, "schema" | "fields"> & { fields?: FormField[]; choices?: Option[] };
export type FormValues = Record<string, unknown>;
export const objectValue = (value: unknown): FormValues =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as FormValues) : {};
export const textValue = (value: unknown) => (typeof value === "string" ? value : "");
export const arrayValue = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const lines = (value: unknown) => arrayValue(value).map(String).join("\n");
const splitLines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);

const statusChoiceKeys = new Set(["draft", "published", "archived", "visible", "hidden"]);

export function defaultValue(field: FormField): unknown {
  switch (field.type) {
    case "localized":
    case "markdown":
      return { en: "", ar: "" };
    case "localizedLines":
      return { en: [], ar: [] };
    case "boolean":
      return field.key === "visible";
    case "select":
      return field.relation ? null : (field.choices?.[0]?.value ?? "");
    case "lines":
    case "multi":
    case "repeat":
      return [];
    case "group":
      return initializeFields(field.fields ?? [], {});
    case "section":
      return field.key === "draftContent" ? null : {};
    default:
      return field.key === "category" ? "general" : null;
  }
}

export function initializeFields(fields: FormField[], record: FormValues): FormValues {
  return Object.fromEntries(
    fields.map((field) => {
      const value = record[field.key];
      if (field.type === "date" && value instanceof Date) return [field.key, value.toISOString().slice(0, 10)];
      if (field.type === "group") return [field.key, initializeFields(field.fields ?? [], objectValue(value))];
      if (field.type === "repeat") {
        return [
          field.key,
          arrayValue(value).map((item) => initializeFields(field.fields ?? [], objectValue(item))),
        ];
      }
      if (field.type === "localized" || field.type === "markdown") {
        const copy = objectValue(value);
        return [field.key, { en: typeof value === "string" ? value : textValue(copy.en), ar: textValue(copy.ar) }];
      }
      if (field.type === "localizedLines") {
        const copy = objectValue(value);
        return [field.key, { en: arrayValue(copy.en), ar: arrayValue(copy.ar) }];
      }
      return [field.key, value === "" && field.type === "text" ? defaultValue(field) : (value ?? defaultValue(field))];
    }),
  );
}

function useFieldLabel() {
  const locale = useLocale();
  const t = useTranslations("admin");
  return (key: string, fallback: string) => {
    if (locale !== "ar") return fallback;
    const messageKey = `fields.${key}`;
    return t.has(messageKey) ? t(messageKey) : fallback;
  };
}

export function ContentFields({
  fields,
  values,
  assets,
  change,
  placeholder,
  sectionLabels,
}: {
  fields: FormField[];
  values: FormValues;
  assets: MediaOption[];
  change: (key: string, value: unknown) => void;
  placeholder?: string;
  sectionLabels?: Record<string, string>;
}) {
  return (
    <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
      {fields.map((field) => (
        <div
          key={field.key}
          className={`min-w-0 ${
            ["localized", "markdown", "localizedLines", "group", "repeat", "section"].includes(field.type)
              ? "md:col-span-2"
              : ""
          }`}
        >
          <FieldControl
            field={field}
            value={values[field.key]}
            change={(value) => change(field.key, value)}
            assets={assets}
            placeholder={field.key === "slug" ? placeholder : undefined}
            sectionLabels={sectionLabels}
          />
        </div>
      ))}
    </div>
  );
}

function FieldControl({
  field,
  value,
  change,
  assets,
  placeholder,
  sectionLabels,
}: {
  field: FormField;
  value: unknown;
  change: (value: unknown) => void;
  assets: MediaOption[];
  placeholder?: string;
  sectionLabels?: Record<string, string>;
}) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const fieldLabel = useFieldLabel()(field.key, field.label);

  switch (field.type) {
    case "localized":
    case "markdown":
    case "localizedLines":
      return <Bilingual field={field} fieldLabel={fieldLabel} value={objectValue(value)} change={change} />;
    case "boolean":
      return (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-line-input bg-[var(--admin-input)] px-3.5 py-2 text-sm font-medium text-ash-50 transition-colors hover:border-ash-50/40 hover:bg-[var(--admin-input-hover)]">
          <input
            type="checkbox"
            className="size-4 accent-lava-500"
            checked={Boolean(value)}
            onChange={(event) => change(event.target.checked)}
          />
          {fieldLabel}
        </label>
      );
    case "media":
      return (
        <MediaPicker
          label={fieldLabel.toLowerCase()}
          assets={assets}
          kind={field.mediaKind}
          selected={typeof value === "string" ? [value] : []}
          onChange={(ids) => change(ids[0] ?? null)}
        />
      );
    case "select":
      return (
        <Label title={fieldLabel}>
          <select
            className={inputClass}
            value={textValue(value)}
            onChange={(event) => change(event.target.value || null)}
          >
            {field.relation && <option value="">{t("common.none")}</option>}
            {(field.choices ?? []).map(({ value: optionValue, label }) => {
              const display =
                locale === "ar" && statusChoiceKeys.has(optionValue)
                  ? t(`status.${optionValue as "draft"}`)
                  : label;
              return (
                <option key={optionValue} value={optionValue}>
                  {display}
                </option>
              );
            })}
          </select>
        </Label>
      );
    case "multi":
      return (
        <fieldset className="min-w-0 rounded-xl border border-line-strong bg-surface-2/55 p-3.5">
          <legend className="px-1.5 text-xs font-semibold text-ash-200">{fieldLabel}</legend>
          <div className="max-h-44 overflow-y-auto">
            {(field.choices ?? []).map(({ value: id, label }) => (
              <label
                key={id}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-ash-200 hover:bg-surface-2"
              >
                <input
                  type="checkbox"
                  checked={arrayValue(value).includes(id)}
                  className="size-4 accent-lava-500"
                  onChange={(event) =>
                    change(
                      event.target.checked
                        ? [...arrayValue(value), id]
                        : arrayValue(value).filter((item) => item !== id),
                    )
                  }
                />
                {label}
              </label>
            ))}
            {!field.choices?.length && (
              <p className="px-2 py-1 text-sm text-muted">{t("content.noRecordsAvailable")}</p>
            )}
          </div>
        </fieldset>
      );
    case "group":
      return (
        <fieldset className="w-full min-w-0 rounded-2xl border border-line-strong bg-surface-2/40 p-4 sm:p-5">
          <legend className="px-2 font-display text-base font-semibold text-ash-50">{fieldLabel}</legend>
          <ContentFields
            fields={field.fields ?? []}
            assets={assets}
            values={objectValue(value)}
            change={(key, item) => change({ ...objectValue(value), [key]: item })}
          />
        </fieldset>
      );
    case "repeat":
      return <RepeatFields field={field} fieldLabel={fieldLabel} value={arrayValue(value)} assets={assets} change={change} />;
    case "section":
      return <SectionFields field={field} fieldLabel={fieldLabel} value={value} change={change} labels={sectionLabels} />;
    case "lines":
      return (
        <Label title={fieldLabel}>
          <Lines value={value} change={change} />
        </Label>
      );
    default: {
      const ltrKey =
        field.key === "slug" ||
        field.key === "email" ||
        field.key === "phone" ||
        field.key === "whatsapp" ||
        field.key === "key" ||
        field.key === "en" ||
        field.key === "canonical" ||
        field.key === "url" ||
        field.key.endsWith("Url") ||
        field.type === "number" ||
        field.type === "date";
      return (
        <Label title={fieldLabel}>
          <input
            className={inputClass}
            placeholder={placeholder}
            dir={field.key === "ar" ? "rtl" : ltrKey ? "ltr" : undefined}
            lang={field.key === "ar" ? "ar" : undefined}
            type={field.type === "number" || field.type === "date" ? field.type : "text"}
            step={field.type === "number" ? "any" : undefined}
            value={
              field.type === "number"
                ? Number.isFinite(value)
                  ? String(value)
                  : ""
                : textValue(value)
            }
            onChange={(event) => {
              const next = event.target.value;
              change(next ? (field.type === "number" ? Number(next) : next) : null);
            }}
          />
        </Label>
      );
    }
  }
}

function Lines({
  id,
  value,
  change,
  dir,
  lang,
  ariaLabel,
}: {
  id?: string;
  value: unknown;
  change: (value: string[]) => void;
  dir?: "ltr" | "rtl";
  lang?: string;
  ariaLabel?: string;
}) {
  const t = useTranslations("admin.content");
  const [text, setText] = useState(lines(value));
  return (
    <textarea
      id={id}
      aria-label={ariaLabel}
      className={inputClass}
      dir={dir}
      lang={lang}
      value={text}
      rows={4}
      placeholder={t("oneItemPerLine")}
      onChange={(event) => {
        setText(event.target.value);
        change(splitLines(event.target.value));
      }}
    />
  );
}

function Bilingual({
  field,
  fieldLabel,
  value,
  change,
}: {
  field: FormField;
  fieldLabel: string;
  value: FormValues;
  change: (next: FormValues) => void;
}) {
  const t = useTranslations("admin");
  const id = useId();

  return (
    <fieldset className="w-full min-w-0">
      <legend className="mb-2.5 text-sm font-semibold text-ash-50">{fieldLabel}</legend>
      <div className="grid gap-4 md:grid-cols-2">
        {(["en", "ar"] as const).map((locale) => {
          const language = locale === "en" ? t("common.english") : t("common.arabic");
          const axes = { lang: locale, dir: locale === "ar" ? ("rtl" as const) : ("ltr" as const) };
          const label = t("content.fieldWithLang", { label: fieldLabel, language });
          const content = textValue(value[locale]);
          const onChange = (next: string | string[]) => change({ ...value, [locale]: next });
          const fieldId = `${id}-${locale}`;
          return (
            <div
              key={locale}
              className="grid min-w-0 content-start gap-2.5 rounded-xl border border-line bg-surface-2/55 p-3.5 sm:p-4"
            >
              <label
                htmlFor={fieldId}
                className="flex items-center gap-2 text-xs font-medium text-ash-200"
              >
                <span className="rounded-md border border-lava-400/35 bg-lava-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-lava-300">
                  {locale.toUpperCase()}
                </span>
                <span>{language}</span>
              </label>
              {field.type === "localizedLines" && (
                <Lines
                  id={fieldId}
                  ariaLabel={label}
                  value={value[locale]}
                  dir={locale === "ar" ? "rtl" : "ltr"}
                  lang={locale}
                  change={onChange}
                />
              )}
              {field.type === "localized" && (
                <textarea
                  id={fieldId}
                  aria-label={label}
                  className={inputClass}
                  rows={3}
                  {...axes}
                  value={content}
                  onChange={(event) => onChange(event.target.value)}
                />
              )}
              {field.type === "markdown" && (
                <MarkdownInput id={fieldId} label={label} value={content} change={onChange} {...axes} />
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function MarkdownInput({
  id,
  label,
  value,
  change,
  lang,
  dir,
}: {
  id: string;
  label: string;
  value: string;
  change: (value: string) => void;
  lang: string;
  dir: "ltr" | "rtl";
}) {
  const t = useTranslations("admin.content");
  const [preview, setPreview] = useState(false);

  return (
    <div className="grid gap-2">
      <textarea
        id={id}
        aria-label={label}
        className={`${inputClass} font-mono`}
        lang={lang}
        dir={dir}
        rows={7}
        value={value}
        onChange={(event) => change(event.target.value)}
      />
      <button
        type="button"
        className={`${buttonClass} min-h-9 justify-self-start text-xs`}
        aria-expanded={preview}
        onClick={() => setPreview(!preview)}
      >
        {preview ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
        {preview ? t("hideMarkdownPreview") : t("showMarkdownPreview")}
      </button>
      {preview && (
        <div
          lang={lang}
          dir={dir}
          className="min-h-12 overflow-auto rounded-xl border border-line-strong bg-bg-elevated p-3.5 text-sm text-ash-200 [&_a]:text-accent-text [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-ash-50 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ash-50 [&_li]:ms-5 [&_li]:list-disc [&_p]:mb-2"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value).html }}
        />
      )}
    </div>
  );
}

function RepeatFields({
  field,
  fieldLabel,
  value,
  assets,
  change,
}: {
  field: FormField;
  fieldLabel: string;
  value: unknown[];
  assets: MediaOption[];
  change: (value: unknown) => void;
}) {
  const t = useTranslations("admin.content");
  return (
    <fieldset className="grid w-full min-w-0 gap-3.5 rounded-2xl border border-line-strong bg-surface-2/40 p-4">
      <legend className="px-2 font-display text-base font-semibold text-ash-50">{fieldLabel}</legend>
      {value.map((item, index) => {
        const record = objectValue(item);
        return (
          <div key={index} className="grid gap-3 rounded-xl border border-line-strong bg-surface p-4">
            <ContentFields
              fields={field.fields ?? []}
              values={record}
              assets={assets}
              change={(key, next) =>
                change(value.map((current, at) => (at === index ? { ...record, [key]: next } : current)))
              }
            />
            <button
              className={`${buttonClass} min-h-9 justify-self-start text-xs`}
              type="button"
              onClick={() => change(value.filter((_, at) => at !== index))}
            >
              <Trash2 size={14} aria-hidden />
              {t("removeItem", { index: index + 1 })}
            </button>
          </div>
        );
      })}
      <button
        className={`${buttonClass} justify-self-start`}
        type="button"
        onClick={() => change([...value, initializeFields(field.fields ?? [], {})])}
      >
        <Plus size={15} aria-hidden />
        {t("addItemTo", { label: fieldLabel.toLowerCase() })}
      </button>
    </fieldset>
  );
}

function SectionFields({
  field,
  fieldLabel,
  value,
  change,
  labels = {},
}: {
  field: FormField;
  fieldLabel: string;
  value: unknown;
  change: (next: unknown) => void;
  labels?: Record<string, string>;
}) {
  const t = useTranslations("admin.content");
  const getLabel = useFieldLabel();
  const [newKey, setNewKey] = useState("");
  const record = objectValue(value);
  const keys = [...new Set([...Object.keys(labels), ...Object.keys(record)])];

  if (value === null) {
    return (
      <button className={buttonClass} type="button" onClick={() => change({})}>
        {t("startDraft")}
      </button>
    );
  }

  return (
    <fieldset className="grid w-full min-w-0 gap-5 rounded-2xl border border-line-strong bg-surface-2/40 p-4 sm:p-5">
      <legend className="px-2 font-display text-base font-semibold text-ash-50">{fieldLabel}</legend>
      {keys.map((key) => {
        const current = record[key];
        const copy = objectValue(current);
        const isCopy = current === undefined || "en" in copy || "ar" in copy;
        const label = getLabel(key, labels[key] || key);
        return (
          <div className="grid gap-2.5 border-b border-line pb-4 last:border-b-0 last:pb-0" key={key}>
            {isCopy ? (
              <Bilingual
                field={{ key, label, type: "localized" }}
                fieldLabel={label}
                value={copy}
                change={(next) => change({ ...record, [key]: { en: "", ar: "", ...next } })}
              />
            ) : (
              <JsonValue
                label={label}
                value={current}
                change={(next) => change({ ...record, [key]: next })}
              />
            )}
            {Object.hasOwn(record, key) && (
              <button
                className={`${buttonClass} min-h-9 justify-self-start text-xs`}
                type="button"
                onClick={() => {
                  const next = { ...record };
                  delete next[key];
                  change(next);
                }}
              >
                <Trash2 size={14} aria-hidden />
                {t("removeField", { label })}
              </button>
            )}
          </div>
        );
      })}
      {!Object.keys(labels).length && (
        <div className="flex flex-wrap items-end gap-2.5">
          <Label title={t("newFieldKey")}>
            <input
              className={inputClass}
              dir="ltr"
              value={newKey}
              onChange={(event) => setNewKey(event.target.value)}
            />
          </Label>
          <button
            className={buttonClass}
            type="button"
            disabled={!/^[\w.-]{1,150}$/.test(newKey) || Object.hasOwn(record, newKey)}
            onClick={() => {
              change({ ...record, [newKey]: { en: "", ar: "" } });
              setNewKey("");
            }}
          >
            <Plus size={15} aria-hidden />
            {t("addLocalizedField")}
          </button>
        </div>
      )}
      {field.key === "draftContent" && (
        <button
          type="button"
          className={`${buttonClass} justify-self-start`}
          onClick={() => change(null)}
        >
          {t("discardDraft")}
        </button>
      )}
    </fieldset>
  );
}

function JsonValue({
  label,
  value,
  change,
}: {
  label: string;
  value: unknown;
  change: (next: unknown) => void;
}) {
  const t = useTranslations("admin.content");
  const [input, setInput] = useState(JSON.stringify(value));
  const [invalid, setInvalid] = useState(false);

  return (
    <Label title={label}>
      <input
        className={`${inputClass} font-mono`}
        dir="ltr"
        value={input}
        aria-invalid={invalid}
        onChange={(event) => {
          const text = event.target.value;
          setInput(text);
          try {
            change(JSON.parse(text) as unknown);
            setInvalid(false);
          } catch {
            setInvalid(true);
          }
        }}
      />
      {invalid && <span className="text-xs text-red-400">{t("invalidJson")}</span>}
    </Label>
  );
}
