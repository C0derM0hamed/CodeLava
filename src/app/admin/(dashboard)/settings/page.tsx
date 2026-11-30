import { desc, inArray } from "drizzle-orm";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { PageHeading } from "@/components/admin/ui/frame";
import { db } from "@/db";
import { media, siteSettings } from "@/db/schema";
import { getAdminTranslations } from "@/server/admin-locale";
import { permits } from "@/server/auth/permissions";
import { requirePermission } from "@/server/auth/session";
import { settingFields } from "@/server/content/settings";

export default async function SettingsPage() {
  const [user, t] = await Promise.all([
    requirePermission("settings:manage"),
    getAdminTranslations(),
  ]);
  const [settings, assets] = await Promise.all([
    db.select().from(siteSettings).where(inArray(siteSettings.key, ["contact", "socials", "seo", "features"])),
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
  ]);
  const fields = {
    contact: settingFields.contact.map(({ schema, fields: nested, ...field }) => {
      void schema;
      void nested;
      return field;
    }),
    socials: settingFields.socials.map(({ schema, fields: nested, ...field }) => {
      void schema;
      void nested;
      return field;
    }),
    seo: settingFields.seo.map(({ schema, fields: nested, ...field }) => {
      void schema;
      void nested;
      return field;
    }),
  };

  return (
    <>
      <PageHeading
        eyebrow={t("nav.groups.administration")}
        title={t("settings.title")}
        detail={t("settings.detail")}
      />
      <SettingsEditor
        fields={fields}
        assets={assets}
        initial={Object.fromEntries(settings.map(({ key, value }) => [key, value]))}
      />
    </>
  );
}
