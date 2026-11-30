import { desc } from "drizzle-orm";
import { MediaLibrary } from "@/components/admin/media-library";
import { PageHeading } from "@/components/admin/ui/frame";
import { db } from "@/db";
import { media } from "@/db/schema";
import { getAdminTranslations } from "@/server/admin-locale";
import { permits } from "@/server/auth/permissions";
import { requirePermission } from "@/server/auth/session";

export default async function MediaPage() {
  const [user, t] = await Promise.all([
    requirePermission("media:read"),
    getAdminTranslations(),
  ]);
  const assets = await db
    .select({
      id: media.id,
      kind: media.kind,
      name: media.originalName,
      alt: media.alt,
      folder: media.folder,
      url: media.url,
      width: media.width,
      height: media.height,
      size: media.size,
    })
    .from(media)
    .orderBy(desc(media.createdAt));

  return (
    <>
      <PageHeading
        eyebrow={t("nav.groups.workspace")}
        title={t("media.title")}
        detail={t("media.assetCount", { count: assets.length })}
      />
      <MediaLibrary
        assets={assets}
        canWrite={permits(user.permissions, "media:write")}
        canDelete={permits(user.permissions, "media:delete")}
      />
    </>
  );
}
