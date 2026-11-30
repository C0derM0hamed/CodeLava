"use client";

import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveContent } from "@/server/content/actions";
import { slugify } from "@/server/content/fields";
import {
  ContentFields,
  initializeFields,
  objectValue,
  textValue,
  type FormField,
  type FormValues,
} from "./content-fields";
import { MediaPicker, type MediaOption } from "./media-picker";
import { useToast } from "./ui/feedback";
import { Label, Panel } from "./ui/frame";
import { buttonClass, inputClass, paneClass, primaryClass } from "./ui/styles";

export type GalleryItem = { mediaId: string; role: string; caption: { en: string; ar: string } | null };

export function ContentEditor({
  entity,
  id,
  titleKey,
  fields,
  record,
  assets,
  initialGallery,
  sectionLabels,
  canWrite,
  canPublish,
  fixedKey,
}: {
  entity: string;
  id: string | null;
  titleKey: string;
  fields: FormField[];
  record: FormValues;
  assets: MediaOption[];
  initialGallery?: GalleryItem[];
  sectionLabels?: Record<string, string>;
  canWrite: boolean;
  canPublish: boolean;
  fixedKey?: string;
}) {
  const t = useTranslations("admin");
  const [values, setValues] = useState(() => initializeFields(fields, record));
  const [gallery, setGallery] = useState(initialGallery ?? []);
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const title = values[titleKey];
  const slug = slugify(
    textValue(title) || textValue(objectValue(title).en) || textValue(objectValue(title).ar),
  );
  const ready = canWrite && !pending;
  const hasDraft = entity === "page_sections" && values.draftContent !== null;
  const canQuickPublish =
    canPublish && (entity === "page_sections" ? hasDraft : values.status && record.status !== "published");

  async function submit(publish: boolean) {
    if (!ready) return;
    const update = { ...values, gallery };
    if (publish) {
      Object.assign(
        update,
        entity === "page_sections"
          ? { content: { ...objectValue(values.content), ...objectValue(values.draftContent) }, draftContent: null }
          : { status: "published" },
      );
    }
    setPending(true);
    try {
      const result = await saveContent(entity, id, update);
      toast(result.ok ? (publish ? t("common.published") : t("common.saved")) : result.error, !result.ok);
      if (result.ok) {
        setValues({ ...update, slug: values.slug || slug });
        if (result.id && result.id !== id) {
          router.push(`/admin/content/${entity}/${encodeURIComponent(result.id)}`);
        }
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(false);
      }}
    >
      <fieldset disabled={!ready} className={`${paneClass} w-full min-w-0`}>
        <ContentFields
          fields={fields.filter((field) => !fixedKey || field.key !== fixedKey)}
          values={values}
          assets={assets}
          change={(key, value) => setValues({ ...values, [key]: value })}
          placeholder={slug}
          sectionLabels={sectionLabels}
        />
      </fieldset>

      {entity === "projects" && (
        <Panel title={t("content.galleryTitle")}>
          <fieldset className="grid gap-4" disabled={!ready}>
            <MediaPicker
              label={t("content.galleryImagesLabel")}
              assets={assets}
              kind="image"
              multiple
              selected={gallery.map((item) => item.mediaId)}
              onChange={(ids) =>
                setGallery(
                  ids.map(
                    (mediaId) =>
                      gallery.find((item) => item.mediaId === mediaId) ?? {
                        mediaId,
                        caption: { en: "", ar: "" },
                        role: "gallery",
                      },
                  ),
                )
              }
            />
            {gallery.map((item) => (
              <div
                key={item.mediaId}
                className="grid gap-3 rounded-xl border border-line bg-surface-2/60 p-4 sm:grid-cols-3"
              >
                <Label
                  title={t("content.roleForAsset", {
                    name:
                      assets.find((asset) => asset.id === item.mediaId)?.name ??
                      t("content.imageFallback"),
                  })}
                >
                  <select
                    className={inputClass}
                    value={item.role}
                    onChange={(event) =>
                      setGallery(
                        gallery.map((asset) =>
                          asset.mediaId === item.mediaId ? { ...asset, role: event.target.value } : asset,
                        ),
                      )
                    }
                  >
                    <option value="gallery">{t("content.galleryRoles.gallery")}</option>
                    <option value="mockup">{t("content.galleryRoles.mockup")}</option>
                    <option value="screenshot">{t("content.galleryRoles.screenshot")}</option>
                  </select>
                </Label>
                {(["en", "ar"] as const).map((locale) => (
                  <Label key={locale} title={locale === "en" ? t("content.captionEn") : t("content.captionAr")}>
                    <input
                      className={inputClass}
                      lang={locale}
                      dir={locale === "ar" ? "rtl" : "ltr"}
                      value={item.caption?.[locale] ?? ""}
                      onChange={(event) =>
                        setGallery(
                          gallery.map((asset) =>
                            asset.mediaId === item.mediaId
                              ? { ...asset, caption: { en: "", ar: "", ...asset.caption, [locale]: event.target.value } }
                              : asset,
                          ),
                        )
                      }
                    />
                  </Label>
                ))}
              </div>
            ))}
          </fieldset>
        </Panel>
      )}

      {canWrite && (
        <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2.5 rounded-2xl border border-line-strong bg-obsidian-900/90 px-4 py-3 shadow-pop backdrop-blur-md">
          <button className={primaryClass} disabled={!ready}>
            {pending ? t("common.saving") : t("common.saveChanges")}
          </button>
          {Boolean(canQuickPublish) && (
            <button
              className={buttonClass}
              type="button"
              disabled={!ready}
              onClick={() => void submit(true)}
            >
              <Send size={15} className="rtl-flip" aria-hidden />
              {entity === "page_sections" ? t("content.publishDraft") : t("content.publish")}
            </button>
          )}
        </div>
      )}
    </form>
  );
}
