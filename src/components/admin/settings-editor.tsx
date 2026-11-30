"use client";

import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveSettings } from "@/server/content/settings-action";
import { ContentFields, initializeFields, objectValue, type FormField } from "./content-fields";
import type { MediaOption } from "./media-picker";
import { useToast } from "./ui/feedback";
import { Label, Panel } from "./ui/frame";
import { buttonClass, inputClass, primaryClass } from "./ui/styles";

type SettingsKey = "contact" | "socials" | "seo";

export function SettingsEditor({
  fields,
  initial,
  assets,
}: {
  fields: Record<SettingsKey, FormField[]>;
  initial: Record<string, unknown>;
  assets: MediaOption[];
}) {
  const t = useTranslations("admin");
  const sections = [
    { key: "contact", title: t("settings.contactDetails") },
    { key: "socials", title: t("settings.socialLinks") },
    { key: "seo", title: t("settings.defaultSeo") },
  ] as const;

  const [values, setValues] = useState(() => ({
    contact: initializeFields(fields.contact, {
      ...objectValue(initial.contact),
      mapUrl: objectValue(initial.contact).mapUrl ?? objectValue(initial.contact).map,
    }),
    socials: initializeFields(fields.socials, objectValue(initial.socials)),
    seo: initializeFields(fields.seo, objectValue(initial.seo)),
    features: objectValue(initial.features),
  }));
  const [pending, setPending] = useState(false);
  const [name, setName] = useState("");
  const toast = useToast();
  const router = useRouter();

  const flagEntries = Object.entries(values.features);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        try {
          const result = await saveSettings(values);
          toast(result.ok ? t("settings.settingsSaved") : result.error, !result.ok);
          if (result.ok) router.refresh();
        } finally {
          setPending(false);
        }
      }}
      className="grid gap-5"
    >
      <fieldset disabled={pending} className="grid min-w-0 gap-5">
        {sections.map(({ key, title }) => (
          <Panel key={key} title={title}>
            <ContentFields
              fields={fields[key]}
              assets={assets}
              values={values[key]}
              change={(field, value) => setValues({ ...values, [key]: { ...values[key], [field]: value } })}
            />
          </Panel>
        ))}

        <Panel title={t("settings.featureFlags")}>
          {flagEntries.length ? (
            <div className="mb-4 grid gap-2">
              {flagEntries.map(([key, value]) => (
                <div
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-obsidian-900/70 px-3.5 py-2.5"
                  key={key}
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-2.5 font-mono text-xs text-ash-50" dir="ltr">
                    <input
                      type="checkbox"
                      className="size-4 accent-lava-500"
                      checked={Boolean(value)}
                      onChange={(event) =>
                        setValues({
                          ...values,
                          features: { ...values.features, [key]: event.target.checked },
                        })
                      }
                    />
                    {key}
                  </label>
                  <button
                    type="button"
                    className={`${buttonClass} min-h-8 px-3 text-xs`}
                    onClick={() => {
                      const features = { ...values.features };
                      delete features[key];
                      setValues({ ...values, features });
                    }}
                  >
                    <Trash2 size={13} aria-hidden />
                    {t("common.remove")}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mb-4 text-sm text-muted">{t("settings.noFlags")}</p>
          )}

          <div className="flex flex-wrap items-end gap-2.5">
            <Label title={t("settings.flagKey")}>
              <input
                className={inputClass}
                dir="ltr"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </Label>
            <button
              type="button"
              className={buttonClass}
              disabled={!/^[a-z][a-z0-9_.-]{0,63}$/.test(name) || Object.hasOwn(values.features, name)}
              onClick={() => {
                setValues({ ...values, features: { ...values.features, [name]: false } });
                setName("");
              }}
            >
              <Plus size={15} aria-hidden />
              {t("settings.addFlag")}
            </button>
          </div>
        </Panel>
      </fieldset>

      <div className="sticky bottom-0 z-10 flex rounded-2xl border border-line-strong bg-obsidian-900/90 px-4 py-3 shadow-pop backdrop-blur-md">
        <button className={primaryClass} disabled={pending}>
          {pending ? t("common.saving") : t("settings.saveSettings")}
        </button>
      </div>
    </form>
  );
}
