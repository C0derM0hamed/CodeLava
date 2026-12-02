/**
 * Imports real portfolio projects from the staging folder into the database.
 *
 *   STAGING/{edu,local,web}/<slug>/project.json + *.webp (cover.webp first)
 *
 * Idempotent: projects are upserted by slug (stable ids derived from the slug),
 * and on every run their cover/gallery media and technology links are replaced.
 * Folders without project.json are skipped, so new batches can be dropped in later.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import sharp from "sharp";
import { z } from "zod";
import {
  media,
  projectCategories,
  projectMedia,
  projects,
  projectTechnologies,
  technologies,
  type Localized,
  type MediaVariant,
} from "../src/db/schema";

const env = z
  .object({
    DATABASE_URL: z.string().min(1),
    STORAGE_LOCAL_PUBLIC_DIR: z.string().optional(),
    PORTFOLIO_STAGING_DIR: z.string().optional(),
  })
  .parse(process.env);

const PUBLIC_STORAGE_DIR = resolve(env.STORAGE_LOCAL_PUBLIC_DIR || "storage/public");
const STAGING_DIR = resolve(env.PORTFOLIO_STAGING_DIR || "../portfolio-staging");
const GROUPS = ["edu", "local", "web"] as const;
const MEDIA_FOLDER = "portfolio";

/** Stable id prefixes (demo uses de000000-, starter seed uses c0de1a00-). */
const PROJECT_ID_PREFIX = "c0de2a00-0000-4000-8000-";
const MEDIA_ID_PREFIX = "c0de2a01-0000-4000-8000-";
const CATEGORY_ID_PREFIX = "c0de2a02-0000-4000-8000-";
const TECH_ID_PREFIX = "c0de2a03-0000-4000-8000-";

const stableId = (prefix: string, key: string) =>
  prefix + createHash("sha1").update(key).digest("hex").slice(0, 12);

const localized = z.object({ en: z.string(), ar: z.string() });
const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: localized,
  client: z.string().optional(),
  category: z.enum(["web", "mobile", "automation", "ai", "ecommerce", "dashboard"]),
  year: z.number().int().optional(),
  summary: localized,
  challenge: localized,
  solution: localized,
  results: z.object({ en: z.array(z.string()), ar: z.array(z.string()) }),
  stack: z.array(z.string()).default([]),
  liveUrl: z.string().url().optional(),
  repoUrl: z.string().url().optional(),
  images: z.array(z.string()).default([]),
  preserveOriginalImages: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
});
type StagedProject = z.infer<typeof projectSchema> & { dir: string };

/** JSON category -> existing site category (reuses starter categories where they exist). */
const CATEGORY_MAP: Record<StagedProject["category"], { slug: string; name: Localized }> = {
  web: { slug: "web-platforms", name: { en: "Web platforms", ar: "منصات الويب" } },
  mobile: { slug: "mobile", name: { en: "Mobile apps", ar: "تطبيقات الجوال" } },
  automation: { slug: "ai-automation", name: { en: "AI and automation", ar: "الذكاء الاصطناعي والأتمتة" } },
  ai: { slug: "ai-automation", name: { en: "AI and automation", ar: "الذكاء الاصطناعي والأتمتة" } },
  ecommerce: { slug: "ecommerce", name: { en: "E-commerce", ar: "التجارة الإلكترونية" } },
  dashboard: { slug: "dashboards", name: { en: "Dashboards and internal tools", ar: "لوحات التحكم والأدوات الداخلية" } },
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/c#/g, "csharp")
    .replace(/\+\+/g, "pp")
    .replace(/\.js\b/g, "-js")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/**
 * Stack aliases -> one canonical public technology. `null` drops vague/non-tech labels
 * (they are not technologies and should never become public tech tags).
 */
const TECH_ALIASES: Record<string, string | null> = {
  "n8n ai agent": "n8n",
  "whatsapp business api": "WhatsApp API",
  "vue": "Vue.js",
  "openrouter llm": "OpenRouter",
  "gemini": "Gemini API",
  "supabase vector db": "Supabase",
  "ollama embeddings": "Ollama",
  "postgres memory": "PostgreSQL",
  "postgres": "PostgreSQL",
  "zoom api & webhooks": "Zoom API",
  "asp.net core mvc": "ASP.NET Core",
  "mariadb": "MySQL",
  "custom backend code": null,
  "automated billing engine": null,
  "parent messaging/email apis": null,
  "lms webhooks": null,
};

/** Explicit categories for techs the keyword guess gets wrong. */
const TECH_CATEGORIES: Record<string, string> = {
  "n8n": "backend",
  "gmail api": "backend",
  "google sheets api": "backend",
  "whatsapp api": "backend",
  "telegram bot api": "backend",
  "zoom api": "backend",
  "supabase": "database",
  "ollama": "ai",
  "openrouter": "ai",
  "gemini api": "ai",
  "openai api": "ai",
  "langchain": "ai",
  "qdrant": "ai",
  "pgvector": "database",
};

function canonicalTech(raw: string): string | null {
  const key = raw.trim().toLowerCase();
  if (key in TECH_ALIASES) return TECH_ALIASES[key];
  return raw.trim();
}

/** Strongest work goes first (after `featured`), in this order. */
const PRIORITY = [
  "saqa",
  "the-curator",
  "educational-rag-assistant",
  "instructor-crm-billing",
  "zoom-attendance-automation",
  "morshid",
  "mostashar",
  "qut-al-madinah",
];

function guessTechCategory(name: string): string {
  const n = name.toLowerCase();
  if (n in TECH_CATEGORIES) return TECH_CATEGORIES[n];
  if (/\b(ai|llm|rag|embeddings?|ollama|openai|openrouter|vector|gpt|vllm|onnx|pytorch|qwen\S*|birefnet)\b/.test(n)) return "ai";
  if (/(postgres|sql|redis|supabase|mongo|sheets|database)/.test(n)) return "database";
  if (/(react|next|vue|tailwind|javascript|typescript|html|css)/.test(n)) return "frontend";
  if (/(flutter|swift|kotlin|android|ios|react native)/.test(n)) return "mobile";
  if (/(docker|aws|cloud|vercel|kubernetes)/.test(n)) return "cloud";
  if (/(figma|design)/.test(n)) return "design";
  return "backend";
}

const bullets = (items: string[]) => items.map((i) => `- ${i.trim()}`).join("\n");

async function loadStaged(): Promise<StagedProject[]> {
  const out: StagedProject[] = [];
  for (const group of GROUPS) {
    const groupDir = resolve(STAGING_DIR, group);
    if (!existsSync(groupDir)) continue;
    const entries = await readdir(groupDir, { withFileTypes: true });
    for (const entry of entries.filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
      const dir = resolve(groupDir, entry.name);
      const jsonPath = resolve(dir, "project.json");
      if (!existsSync(jsonPath)) {
        console.log(`  skip ${group}/${entry.name} (no project.json)`);
        continue;
      }
      const parsed = projectSchema.safeParse(JSON.parse(await readFile(jsonPath, "utf8")));
      if (!parsed.success) {
        console.warn(`  skip ${group}/${entry.name}: invalid project.json\n${parsed.error.message}`);
        continue;
      }
      out.push({ ...parsed.data, dir });
    }
  }
  return out;
}

type Db = ReturnType<typeof drizzle>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const writtenFiles: string[] = [];

/** Same storage layout as seed-demo: <uuid>.webp main + <uuid>-<w>.{avif,webp} variants under /media/. */
async function storeImage(tx: Tx, file: string, id: string, alt: Localized, preserveOriginal: boolean) {
  const buffer = await readFile(file);
  const pipeline = sharp(buffer);
  const keyBase = preserveOriginal
    ? stableId(MEDIA_ID_PREFIX, `${id}/${createHash("sha256").update(buffer).digest("hex")}`)
    : id;
  const storageKey = `${keyBase}.webp`;

  const original = preserveOriginal ? await pipeline.metadata() : null;
  const main = original
    ? { data: buffer, info: original }
    : await pipeline
        .clone()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 88 })
        .toBuffer({ resolveWithObject: true });
  await writeFile(resolve(PUBLIC_STORAGE_DIR, storageKey), main.data);
  writtenFiles.push(storageKey);

  const variants: MediaVariant[] = [];
  const widths = [480, 960, 1600].filter((w) => w < main.info.width);
  widths.push(main.info.width);
  for (const targetW of widths) {
    for (const format of ["avif", "webp"] as const) {
      if (format === "webp" && targetW === main.info.width) {
        variants.push({ width: main.info.width, height: main.info.height, key: storageKey, url: `/media/${storageKey}`, format });
        continue;
      }
      const key = `${keyBase}-${targetW}.${format}`;
      const out = await pipeline
        .clone()
        .resize({ width: targetW, withoutEnlargement: true })
        .toFormat(format, { quality: format === "avif" ? 58 : 84 })
        .toBuffer({ resolveWithObject: true });
      await writeFile(resolve(PUBLIC_STORAGE_DIR, key), out.data);
      writtenFiles.push(key);
      variants.push({ width: out.info.width, height: out.info.height, key, url: `/media/${key}`, format });
    }
  }

  const blur = await pipeline.clone().resize({ width: 16, height: 16, fit: "inside" }).webp().toBuffer();

  await tx.insert(media).values({
    id,
    kind: "image",
    storageKey,
    url: `/media/${storageKey}`,
    originalName: file.split("/").slice(-2).join("/"),
    mime: "image/webp",
    size: main.data.length,
    width: main.info.width,
    height: main.info.height,
    alt,
    blurDataUrl: `data:image/webp;base64,${blur.toString("base64")}`,
    variants,
    folder: MEDIA_FOLDER,
  });
}

async function seedPortfolio() {
  const staged = await loadStaged();
  if (staged.length === 0) {
    console.log("No staged projects with project.json found.");
    return;
  }
  // featured first, then priority list, then staging order (sort is stable)
  const rank = (slug: string) => {
    const i = PRIORITY.indexOf(slug);
    return i === -1 ? PRIORITY.length : i;
  };
  staged.sort((a, b) => Number(b.featured) - Number(a.featured) || rank(a.slug) - rank(b.slug));

  await mkdir(PUBLIC_STORAGE_DIR, { recursive: true });
  const client = postgres(env.DATABASE_URL, { max: 1 });
  const staleFiles = new Set<string>();

  try {
    const db = drizzle(client);
    await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(420234)`);

      // Categories
      const catIds = new Map<string, string>();
      for (const p of staged) {
        const target = CATEGORY_MAP[p.category];
        if (catIds.has(target.slug)) continue;
        const [existing] = await tx.select().from(projectCategories).where(eq(projectCategories.slug, target.slug));
        if (existing) {
          catIds.set(target.slug, existing.id);
        } else {
          const [row] = await tx
            .insert(projectCategories)
            .values({ id: stableId(CATEGORY_ID_PREFIX, target.slug), slug: target.slug, name: target.name, sortOrder: 50 })
            .returning();
          catIds.set(target.slug, row.id);
          console.log(`  + category ${target.slug}`);
        }
      }

      // Technologies (match by slug or case-insensitive name)
      const allTech = await tx.select().from(technologies);
      const techByKey = new Map<string, string>();
      for (const t of allTech) {
        techByKey.set(t.slug, t.id);
        techByKey.set(t.name.toLowerCase(), t.id);
      }
      const techId = async (name: string) => {
        const slug = slugify(name);
        const found = techByKey.get(slug) ?? techByKey.get(name.toLowerCase());
        if (found) return found;
        const [row] = await tx
          .insert(technologies)
          .values({
            id: stableId(TECH_ID_PREFIX, slug),
            slug,
            name: name.slice(0, 80),
            category: guessTechCategory(name),
            sortOrder: 100,
          })
          .returning();
        techByKey.set(slug, row.id);
        techByKey.set(name.toLowerCase(), row.id);
        console.log(`  + technology ${slug}`);
        return row.id;
      };

      const now = new Date();
      for (let i = 0; i < staged.length; i++) {
        const p = staged[i];
        const pid = stableId(PROJECT_ID_PREFIX, p.slug);

        // Upsert project by slug
        const values = {
          slug: p.slug,
          status: "published" as const,
          sortOrder: i,
          featured: p.featured,
          categoryId: catIds.get(CATEGORY_MAP[p.category].slug) ?? null,
          title: p.title,
          summary: p.summary,
          clientName: p.client ?? null,
          year: p.year ?? null,
          challenge: p.challenge,
          solution: p.solution,
          results: { en: bullets(p.results.en), ar: bullets(p.results.ar) },
          liveUrl: p.liveUrl ?? null,
          coverMediaId: null,
          seo: { title: p.title, description: p.summary },
          updatedAt: now,
        };
        // Keep the original publish date on re-runs; only new rows get `now`.
        const [saved] = await tx
          .insert(projects)
          .values({ id: pid, ...values, publishedAt: now })
          .onConflictDoUpdate({ target: projects.slug, set: values })
          .returning({ id: projects.id, publishedAt: projects.publishedAt });
        const projectId = saved.id;

        // Replace media: drop previous media rows owned by this project (our prefix only)
        const oldLinks = await tx
          .select({ mediaId: projectMedia.mediaId })
          .from(projectMedia)
          .where(eq(projectMedia.projectId, projectId));
        await tx.delete(projectMedia).where(eq(projectMedia.projectId, projectId));
        const imageIds = p.images.map((img) => stableId(MEDIA_ID_PREFIX, `${p.slug}/${img}`));
        const oldIds = [...new Set([...oldLinks.map((l) => l.mediaId), ...imageIds])].filter((id) =>
          id.startsWith(MEDIA_ID_PREFIX.slice(0, 8)),
        );
        if (oldIds.length) {
          const removed = await tx
            .delete(media)
            .where(inArray(media.id, oldIds))
            .returning({ storageKey: media.storageKey, variants: media.variants });
          for (const r of removed) {
            staleFiles.add(r.storageKey);
            for (const v of r.variants ?? []) staleFiles.add(v.key);
          }
        }

        // Insert cover + gallery
        const ordered = [...p.images].sort((a, b) => Number(b === "cover.webp") - Number(a === "cover.webp"));
        let coverMediaId: string | null = null;
        let g = 0;
        for (const img of ordered) {
          const file = resolve(p.dir, img);
          if (!existsSync(file)) {
            console.warn(`  ! ${p.slug}: missing image ${img}`);
            continue;
          }
          const mid = stableId(MEDIA_ID_PREFIX, `${p.slug}/${img}`);
          const isCover = coverMediaId === null;
          await storeImage(tx, file, mid, isCover ? p.title : {
            en: `${p.title.en} — screenshot ${g + 1}`,
            ar: `${p.title.ar} — لقطة ${g + 1}`,
          }, p.preserveOriginalImages.includes(img));
          if (isCover) {
            coverMediaId = mid;
          } else {
            await tx.insert(projectMedia).values({ projectId, mediaId: mid, role: "gallery", sortOrder: g++ });
          }
        }
        await tx
          .update(projects)
          .set({ coverMediaId, seo: { title: p.title, description: p.summary, ogImageId: coverMediaId ?? undefined } })
          .where(eq(projects.id, projectId));

        // Replace technology links
        await tx.delete(projectTechnologies).where(eq(projectTechnologies.projectId, projectId));
        const stack = [...new Set(p.stack.map(canonicalTech).filter((n): n is string => !!n))];
        for (const name of stack) {
          await tx
            .insert(projectTechnologies)
            .values({ projectId, technologyId: await techId(name) })
            .onConflictDoNothing();
        }

        console.log(`  ✓ ${p.slug} (${ordered.length} images, ${stack.length} tech)`);
      }

      // Unpublish-by-removal: projects from earlier runs whose staging folder is gone (our prefix only)
      const stagedSlugs = staged.map((p) => p.slug);
      const gone = await tx
        .select({ id: projects.id, slug: projects.slug, coverMediaId: projects.coverMediaId })
        .from(projects)
        .where(and(sql`${projects.id}::text like ${PROJECT_ID_PREFIX.slice(0, 8) + "%"}`, notInArray(projects.slug, stagedSlugs)));
      for (const g of gone) {
        const links = await tx.select({ mediaId: projectMedia.mediaId }).from(projectMedia).where(eq(projectMedia.projectId, g.id));
        await tx.delete(projects).where(eq(projects.id, g.id));
        const mids = [...links.map((l) => l.mediaId), g.coverMediaId].filter(
          (id): id is string => !!id && id.startsWith(MEDIA_ID_PREFIX.slice(0, 8)),
        );
        if (mids.length) {
          const removed = await tx.delete(media).where(inArray(media.id, mids)).returning({ storageKey: media.storageKey, variants: media.variants });
          for (const r of removed) {
            staleFiles.add(r.storageKey);
            for (const v of r.variants ?? []) staleFiles.add(v.key);
          }
        }
        console.log(`  - removed ${g.slug} (no longer staged)`);
      }

      // Drop technologies this script created that nothing references any more
      const orphans = await tx
        .delete(technologies)
        .where(
          sql`${technologies.id}::text like ${TECH_ID_PREFIX.slice(0, 8) + "%"} and not exists (select 1 from ${projectTechnologies} pt where pt.technology_id = ${technologies.id})`,
        )
        .returning({ slug: technologies.slug });
      for (const o of orphans) console.log(`  - orphan technology ${o.slug}`);
    });

    // Remove stale files that were not rewritten this run
    const fresh = new Set(writtenFiles);
    await Promise.allSettled(
      [...staleFiles].filter((k) => !fresh.has(k)).map((k) => rm(resolve(PUBLIC_STORAGE_DIR, k), { force: true })),
    );
    console.log(`Portfolio seeded: ${staged.length} project(s), ${writtenFiles.length} media files written.`);
  } finally {
    await client.end();
  }
}

void seedPortfolio().catch((error: unknown) => {
  console.error("seed-portfolio failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
