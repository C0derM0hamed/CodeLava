#!/usr/bin/env node
/**
 * Extracts 96 evenly spaced frames from a 16:9 hero video into multi-tier AVIF sequences
 * (`public/media/hero/seq/{mobile,desktop,hidpi}/{000..095}.avif`), updates
 * `public/media/hero/seq/manifest.json`, and writes matching start/final hero posters.
 *
 * Usage:
 *   node scripts/build-hero-seq.mjs <path-to-video.mp4>
 */
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const HERO_DIR = path.join(ROOT, "public", "media", "hero");
const SEQ_DIR = path.join(HERO_DIR, "seq");
const FRAME_COUNT = 96;

const TIERS = {
  mobile: { width: 896, height: 504 },
  desktop: { width: 1920, height: 1080 },
  hidpi: { width: 3840, height: 2160 },
};

const AVIF_OPTS = {
  quality: 51,
  effort: 2,
  chromaSubsampling: "4:2:0",
};

async function findBinary(name) {
  try {
    await execFileAsync(name, ["-version"]);
    return name;
  } catch {
    if (process.platform === "win32" && process.env.LOCALAPPDATA) {
      const wingetBin = path.join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Links", `${name}.exe`);
      try {
        await fs.access(wingetBin);
        return wingetBin;
      } catch {
        // Fallback search in WinGet Packages
        const pkgsDir = path.join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Packages");
        try {
          const entries = await fs.readdir(pkgsDir);
          for (const entry of entries) {
            if (!entry.toLowerCase().includes("ffmpeg")) continue;
            const candidateDir = path.join(pkgsDir, entry);
            const walk = async (dir) => {
              const items = await fs.readdir(dir, { withFileTypes: true });
              for (const item of items) {
                const full = path.join(dir, item.name);
                if (item.isDirectory()) {
                  const found = await walk(full);
                  if (found) return found;
                } else if (item.name.toLowerCase() === `${name}.exe`) {
                  return full;
                }
              }
              return null;
            };
            const found = await walk(candidateDir);
            if (found) return found;
          }
        } catch {
          // Ignore WinGet lookup error
        }
      }
    }
    throw new Error(`Could not find '${name}' on PATH or in WinGet packages. Please install FFmpeg first.`);
  }
}

function parseFps(rawRate) {
  if (!rawRate) return 24;
  const parts = String(rawRate).split("/");
  if (parts.length === 2) {
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (den > 0 && Number.isFinite(num)) return Math.round((num / den) * 100) / 100;
  }
  const n = Number(rawRate);
  return Number.isFinite(n) && n > 0 ? n : 24;
}

function sampleIndices(totalFrames, count) {
  if (totalFrames <= 1) return Array.from({ length: count }, () => 0);
  const indices = [];
  for (let i = 0; i < count; i++) {
    indices.push(Math.min(totalFrames - 1, Math.round((i * (totalFrames - 1)) / (count - 1))));
  }
  return indices;
}

async function probeVideo(ffprobeBin, videoPath) {
  const { stdout } = await execFileAsync(ffprobeBin, [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-count_frames",
    "-show_entries",
    "stream=width,height,r_frame_rate,avg_frame_rate,nb_read_frames,nb_frames",
    "-of",
    "json",
    videoPath,
  ]);
  const info = JSON.parse(stdout);
  const stream = info.streams?.[0];
  if (!stream) throw new Error("No video stream found in input file.");
  const width = Number(stream.width);
  const height = Number(stream.height);
  const fps = parseFps(stream.avg_frame_rate || stream.r_frame_rate);
  const totalFrames = Number(stream.nb_read_frames || stream.nb_frames);
  if (!Number.isFinite(totalFrames) || totalFrames < 10) {
    throw new Error(`Unexpected frame count (${stream.nb_read_frames ?? stream.nb_frames}) in ${videoPath}`);
  }
  return { width, height, fps, totalFrames };
}

async function main() {
  const inputArg = process.argv[2];
  if (!inputArg) {
    console.error("Usage: node scripts/build-hero-seq.mjs <path-to-video.mp4>");
    process.exit(1);
  }
  const videoPath = path.resolve(process.cwd(), inputArg);
  await fs.access(videoPath);

  const ffmpegBin = await findBinary("ffmpeg");
  const ffprobeBin = await findBinary("ffprobe");

  console.log(`Probing ${videoPath}...`);
  const meta = await probeVideo(ffprobeBin, videoPath);
  console.log(`Source: ${meta.width}x${meta.height} @ ${meta.fps}fps (${meta.totalFrames} frames) -> sampling ${FRAME_COUNT} frames.`);

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "ignix-hero-seq-"));
  try {
    // Extract all decoded frames cleanly once, then read exact sourceIndices
    // (avoids filter-length limits or duplicate-frame rounding quirks in ffmpeg select).
    console.log("Extracting lossless PNG frames via ffmpeg...");
    await execFileAsync(
      ffmpegBin,
      [
        "-y",
        "-i",
        videoPath,
        "-fps_mode",
        "passthrough",
        path.join(tmpDir, "src-%05d.png"),
      ],
      { maxBuffer: 64 * 1024 * 1024 },
    );

    const extracted = (await fs.readdir(tmpDir))
      .filter((f) => f.startsWith("src-") && f.endsWith(".png"))
      .sort();
    if (extracted.length === 0) throw new Error("ffmpeg extracted zero frames.");

    const actualIndices = sampleIndices(extracted.length, FRAME_COUNT);
    for (const tierName of Object.keys(TIERS)) {
      await fs.mkdir(path.join(SEQ_DIR, tierName), { recursive: true });
    }

    const totalBytes = { mobile: 0, desktop: 0, hidpi: 0 };

    for (let i = 0; i < FRAME_COUNT; i++) {
      const srcPng = path.join(tmpDir, extracted[actualIndices[i]]);
      const frameBuf = await fs.readFile(srcPng);
      const name = `${String(i).padStart(3, "0")}.avif`;

      for (const [tierName, dim] of Object.entries(TIERS)) {
        const outBuf = await sharp(frameBuf)
          .resize(dim.width, dim.height, { fit: "cover", position: "centre", kernel: sharp.kernel.lanczos3 })
          .avif(AVIF_OPTS)
          .toBuffer();
        await fs.writeFile(path.join(SEQ_DIR, tierName, name), outBuf);
        totalBytes[tierName] += outBuf.length;
      }

      if (i === 0) {
        await sharp(frameBuf)
          .resize(1920, 1080, { fit: "cover", position: "centre", kernel: sharp.kernel.lanczos3 })
          .webp({ quality: 86, effort: 5 })
          .toFile(path.join(HERO_DIR, "poster-start.webp"));
      }
      if (i === FRAME_COUNT - 1) {
        await sharp(frameBuf)
          .resize(1920, 1080, { fit: "cover", position: "centre", kernel: sharp.kernel.lanczos3 })
          .jpeg({ quality: 88, mozjpeg: true })
          .toFile(path.join(HERO_DIR, "poster-final.jpg"));
      }

      if ((i + 1) % 16 === 0 || i === FRAME_COUNT - 1) {
        console.log(`Encoded ${i + 1}/${FRAME_COUNT} frames across mobile/desktop/hidpi...`);
      }
    }

    const hash = createHash("sha256")
      .update(`${meta.width}x${meta.height}:${totalBytes.mobile}:${totalBytes.desktop}:${totalBytes.hidpi}:${Date.now()}`)
      .digest("hex")
      .slice(0, 10);

    const manifest = {
      version: `ignix-${hash}`,
      sourceWidth: meta.width,
      sourceHeight: meta.height,
      sourceFps: meta.fps,
      sourceFrames: extracted.length,
      frameCount: FRAME_COUNT,
      format: "avif",
      tiers: {
        mobile: { ...TIERS.mobile, totalBytes: totalBytes.mobile },
        desktop: { ...TIERS.desktop, totalBytes: totalBytes.desktop },
        hidpi: { ...TIERS.hidpi, totalBytes: totalBytes.hidpi },
      },
      sourceIndices: actualIndices,
      filenamePattern: "{tier}/{index:03d}.avif",
      encoding: {
        quality: AVIF_OPTS.quality,
        speed: 7,
        chroma: AVIF_OPTS.chromaSubsampling,
        sharpYuv: true,
        bitDepth: 8,
      },
    };

    await fs.writeFile(path.join(SEQ_DIR, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
    console.log("Done! Updated manifest.json, seq/{mobile,desktop,hidpi}, poster-start.webp, and poster-final.jpg.");
    console.log("Tier totals (MB):", {
      mobile: (totalBytes.mobile / 1024 / 1024).toFixed(2),
      desktop: (totalBytes.desktop / 1024 / 1024).toFixed(2),
      hidpi: (totalBytes.hidpi / 1024 / 1024).toFixed(2),
    });
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
