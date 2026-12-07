#!/usr/bin/env node
/**
 * Asset preparation pipeline for the CodeLava mascot cut-out rig.
 *
 * Reads:  assets-src/codelava-mascot.png (1312x1199 RGBA)
 * Writes: public/companion/mascot-{orbit,cape,feet,flame-crown,raised-arm,lower-arm,body}.webp
 *         assets-src/tmp/mascot-at-rest-diff.png (visual diff + composite check, when --debug is passed)
 *
 * Run:    node src/experience/companion/tools/prep-mascot.mjs [--debug]
 *
 * All coordinates are defined in the 1312x1199 source space. Each layer is masked at full
 * resolution with interior over/under overlap (no complementary half-alpha seams), resized to
 * 640x585 on a shared pixel grid, and tightly cropped to integer 640x585 bounds.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../../../..");
const SRC_PATH = path.join(ROOT, "assets-src/codelava-mascot.png");
const OUT_DIR = path.join(ROOT, "public/companion");
const TMP_DIR = path.join(ROOT, "assets-src/tmp");

const SRC_W = 1312;
const SRC_H = 1199;
const TARGET_W = 640;
const TARGET_H = Math.round((SRC_H * TARGET_W) / SRC_W); // 585
const WEBP_QUALITY = 85;

const DEBUG = process.argv.includes("--debug");

// ---------------------------------------------------------------------------
// Precision vector masks in 1312x1199 source coordinates
// ---------------------------------------------------------------------------

/** Orbit ring + floating code symbols + glowing square dots (zero overlap with body). */
const ORBIT_PATH =
  "M 210 886 L 442 886 L 484 934 L 592 946 L 648 968 L 728 972 L 742 1002 L 804 1002 L 845 978 L 895 944 L 946 920 L 976 862 L 1030 784 L 1054 712 L 1312 712 L 1312 1199 L 210 1199 Z";

/**
 * Body silhouette mask: keeps head, headphones, goggles, face, scarf, shoulder flap,
 * chest hex badge, and round torso/belly. Excludes flame crown, cape, raised arm,
 * lower arm, feet, and orbit ring.
 */
const BODY_PATH = [
  // Start at top-left where headband meets forehead dome
  "M 642 284",
  // Smooth forehead dome separating flame crown from head
  "Q 792 232 952 258",
  // Right upper rim of head & FULL right headphone cup (in front of right flame tuft)
  "C 996 276 1038 296 1068 316",
  "C 1126 350 1154 416 1144 484",
  "C 1134 532 1102 566 1044 584",
  // Right edge of scarf (in front of raised thumbs-up arm) & outer rim of chest hex badge
  "C 1034 590 1048 606 1050 626",
  "C 1050 650 1034 666 1024 680",
  "C 1044 716 1046 762 1032 796",
  // Full right side of torso/belly down to bottom
  "C 1020 832 996 862 966 878",
  "C 922 908 866 918 814 915",
  // Lower belly rim (in front of feet)
  "C 764 912 714 886 686 842",
  "C 674 824 670 806 672 790",
  // Inner seam between dark chest strap and lower left arm
  "C 696 768 724 736 734 704",
  // Golden-rimmed shoulder flap rim (in front of lower left arm)
  "C 696 720 644 720 594 704",
  "C 568 696 566 674 582 652",
  // Left edge of scarf meeting left headphone cup
  "C 582 630 578 614 552 622",
  // Left headphone cup outer bottom & left rim (in front of cape & ear flame)
  "C 510 626 472 592 462 544",
  "C 452 486 468 424 504 378",
  // Left headband outer edge (in front of flame crown)
  "C 536 332 586 292 642 284",
  "Z",
].join(" ");

/**
 * Flame crown mask: covers all flames & floating wisps AND extends ~45px behind the
 * forehead dome and headband so flickering/skewing never reveals a gap.
 */
const FLAME_CROWN_PATH = [
  "M 365 0",
  "L 1065 0",
  "L 1065 304",
  "L 990 310",
  "Q 792 288 620 338",
  "L 516 445",
  "L 495 540",
  "L 365 540",
  "Z",
].join(" ");

/**
 * Raised thumbs-up arm mask: covers ONLY the arm + cuff + fist (clear of right cheek/headphone)
 * and extends behind the right scarf edge via raisedShoulderPad.
 */
const RAISED_ARM_PATH = [
  "M 1012 588",
  "L 1082 562",
  "L 1114 532",
  "L 1122 442",
  "L 1264 442",
  "L 1264 714",
  "L 998 714",
  "Z",
].join(" ");

/**
 * Lower left arm/hand mask: exact contour of the forearm + dark glove, extending ~24px
 * up-right behind the golden shoulder flap & chest strap.
 */
const LOWER_ARM_PATH = [
  "M 744 686",
  "L 744 742",
  "C 716 782 686 814 662 830",
  "C 650 854 630 864 608 860",
  "C 596 856 588 844 584 842",
  "C 566 862 536 868 514 854",
  "C 492 848 480 830 484 808",
  "C 490 784 514 758 544 736",
  "C 564 712 586 694 614 686",
  "Z",
].join(" ");

/**
 * Lower left arm occlusion interior (slightly inset) used to inpaint cape underside
 * behind the lower arm so the cape carries no ghost fingers when the arm swings.
 */
const LOWER_ARM_OCCLUDED_PATH = [
  "M 718 708",
  "C 700 752 672 794 654 824",
  "C 644 848 626 858 606 854",
  "C 594 848 588 838 584 836",
  "C 566 856 538 862 516 848",
  "C 496 842 486 826 490 808",
  "C 496 786 520 760 550 740",
  "C 572 716 594 700 622 694",
  "Z",
].join(" ");

/**
 * Cape outer mask: everything of the flowing cape (excluding orbit ring, ear flame,
 * headphone cup above, and left foot below; extends ~40px behind the scarf/torso).
 */
const CAPE_PATH = [
  "M 14 558",
  "L 474 558",
  "C 492 606 534 624 584 616",
  "L 720 616",
  "L 720 832",
  "L 660 854",
  "L 642 938",
  "L 580 946",
  "L 484 934",
  "L 442 886",
  "L 14 886",
  "Z",
].join(" ");

/**
 * Feet mask: both feet plus ~32px upward overlap behind the orange belly.
 */
const FEET_PATH = [
  "M 642 820",
  "L 906 862",
  "L 886 936",
  "L 830 992",
  "L 794 1008",
  "L 740 1006",
  "L 726 974",
  "L 642 970",
  "Z",
].join(" ");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeMaskSvg(innerMarkup) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SRC_W}" height="${SRC_H}" viewBox="0 0 ${SRC_W} ${SRC_H}">${innerMarkup}</svg>`,
  );
}

/**
 * Apply an alpha mask (white = keep, black/transparent = erase) to an RGBA raw buffer.
 */
async function applyMask(srcPngBuffer, maskSvgBuffer) {
  return sharp(srcPngBuffer)
    .composite([{ input: maskSvgBuffer, blend: "dest-in" }])
    .png()
    .toBuffer();
}

/**
 * Resize a full 1312x1199 RGBA PNG layer to 640x585, find its tight non-transparent
 * integer bounding box in 640x585 space (with 1px safety padding), and export WebP.
 */
async function exportLayerWebp(name, fullResPngBuffer) {
  const resized = await sharp(fullResPngBuffer)
    .resize(TARGET_W, TARGET_H, { kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = resized;
  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const a = data[(y * info.width + x) * 4 + 3];
      if (a > 2) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Clamp with 1px padding for clean bilinear filtering in browser
  const left = Math.max(0, minX - 1);
  const top = Math.max(0, minY - 1);
  const right = Math.min(info.width - 1, maxX + 1);
  const bottom = Math.min(info.height - 1, maxY + 1);
  const width = right - left + 1;
  const height = bottom - top + 1;

  const outPath = path.join(OUT_DIR, `mascot-${name}.webp`);
  const webpBuffer = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .extract({ left, top, width, height })
    .webp({ quality: WEBP_QUALITY, alphaQuality: 95, effort: 6 })
    .toBuffer();

  await fs.writeFile(outPath, webpBuffer);

  // Map integer 640x585 pixel bounds back to exact 1312x1199 SVG viewBox coords
  const sx = SRC_W / TARGET_W;
  const sy = SRC_H / TARGET_H;

  return {
    name,
    file: `/companion/mascot-${name}.webp`,
    bytes: webpBuffer.length,
    px: { left, top, width, height },
    svg: {
      x: Number((left * sx).toFixed(2)),
      y: Number((top * sy).toFixed(2)),
      width: Number((width * sx).toFixed(2)),
      height: Number((height * sy).toFixed(2)),
    },
    webpBuffer,
  };
}

// ---------------------------------------------------------------------------
// Layer builders
// ---------------------------------------------------------------------------

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const srcBuffer = await fs.readFile(SRC_PATH);
  const meta = await sharp(srcBuffer).metadata();
  if (meta.width !== SRC_W || meta.height !== SRC_H) {
    throw new Error(`Expected ${SRC_W}x${SRC_H} source image, got ${meta.width}x${meta.height}`);
  }

  // 1. Orbit ring + symbols
  const orbitMask = makeMaskSvg(`<path d="${ORBIT_PATH}" fill="#fff"/>`);
  const orbitLayer = await applyMask(srcBuffer, orbitMask);

  // 2. Cape (with inpainted dark crimson underside behind lower-arm & behind scarf/torso)
  const capeMask = makeMaskSvg(`<path d="${CAPE_PATH}" fill="#fff"/>`);
  const capeRaw = await applyMask(srcBuffer, capeMask);
  // Paint matching dark cape underside over the occluded lower-arm silhouette & right tuck
  // so no ghost hand appears if the lower arm swings, and no gap appears if the cape waves.
  const capeUnderPatch = makeMaskSvg(`
    <defs>
      <linearGradient id="cu" x1="485" y1="700" x2="725" y2="870" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#a62e0b"/>
        <stop offset="52%" stop-color="#7c1c09"/>
        <stop offset="100%" stop-color="#521004"/>
      </linearGradient>
      <filter id="cb" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="5"/>
      </filter>
    </defs>
    <g filter="url(#cb)">
      <path d="${LOWER_ARM_OCCLUDED_PATH}" fill="url(#cu)"/>
      <path d="M 605 630 L 728 630 L 728 878 L 620 878 Z" fill="url(#cu)"/>
    </g>
  `);
  // Composite the inpainted underside ONLY where capeRaw already has alpha (blend: "atop")
  const capeLayer = await sharp(capeRaw)
    .composite([{ input: capeUnderPatch, blend: "atop" }])
    .png()
    .toBuffer();

  // 3. Feet
  const feetMask = makeMaskSvg(`<path d="${FEET_PATH}" fill="#fff"/>`);
  const feetLayer = await applyMask(srcBuffer, feetMask);

  // 4. Flame crown (behind head & headband; retains 45px of head pixels underneath)
  const crownMask = makeMaskSvg(`<path d="${FLAME_CROWN_PATH}" fill="#fff"/>`);
  const crownLayer = await applyMask(srcBuffer, crownMask);

  // 5. Raised thumbs-up arm (behind right scarf edge; add matching warm orange shoulder pad behind scarf)
  const raisedArmMask = makeMaskSvg(`<path d="${RAISED_ARM_PATH}" fill="#fff"/>`);
  const raisedArmRaw = await applyMask(srcBuffer, raisedArmMask);
  const raisedShoulderPad = makeMaskSvg(`
    <defs>
      <radialGradient id="sp" cx="55%" cy="48%" r="55%">
        <stop offset="0%" stop-color="#ee5708"/>
        <stop offset="65%" stop-color="#a82707"/>
        <stop offset="100%" stop-color="#5a1408" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="1018" cy="642" rx="30" ry="36" fill="url(#sp)"/>
  `);
  // Place shoulder pad BEHIND raised arm pixels so original arm pixels stay 100% untouched
  const raisedArmLayer = await sharp({
    create: { width: SRC_W, height: SRC_H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      { input: raisedShoulderPad, blend: "over" },
      { input: raisedArmRaw, blend: "over" },
    ])
    .png()
    .toBuffer();

  // 6. Lower left arm (in front of cape, behind shoulder flap)
  const lowerArmMask = makeMaskSvg(`<path d="${LOWER_ARM_PATH}" fill="#fff"/>`);
  const lowerArmLayer = await applyMask(srcBuffer, lowerArmMask);

  // 7. Body (topmost layer; crisp cut along scarf/headphones/belly, subtle 4px feather only on top forehead dome)
  const bodyMask = makeMaskSvg(`
    <defs>
      <filter id="bf" x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation="2.5"/>
      </filter>
    </defs>
    <path d="${BODY_PATH}" fill="#fff"/>
    <path d="M 646 286 Q 792 238 948 262" fill="none" stroke="#fff" stroke-width="5" filter="url(#bf)"/>
  `);
  const bodyLayer = await applyMask(srcBuffer, bodyMask);

  // Export all 7 layers in exact SVG paint order
  const layers = [
    ["orbit", orbitLayer],
    ["cape", capeLayer],
    ["feet", feetLayer],
    ["flame-crown", crownLayer],
    ["raised-arm", raisedArmLayer],
    ["lower-arm", lowerArmLayer],
    ["body", bodyLayer],
  ];

  const results = [];
  let totalBytes = 0;
  for (const [name, buf] of layers) {
    const info = await exportLayerWebp(name, buf);
    totalBytes += info.bytes;
    results.push(info);
  }

  console.log("\nExported runtime WebP layers (640x585 shared grid):");
  for (const r of results) {
    console.log(
      `  ${r.name.padEnd(12)} ${(r.bytes / 1024).toFixed(1).padStart(5)} KB  px=(${r.px.left},${r.px.top},${r.px.width}x${r.px.height})  svg=(x:${r.svg.x}, y:${r.svg.y}, w:${r.svg.width}, h:${r.svg.height})`,
    );
  }
  console.log(`  TOTAL        ${(totalBytes / 1024).toFixed(1).padStart(5)} KB\n`);

  // -------------------------------------------------------------------------
  // At-rest composite verification against 640x585 resized original
  // -------------------------------------------------------------------------
  const referenceRaw = await sharp(srcBuffer)
    .resize(TARGET_W, TARGET_H, { kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .raw()
    .toBuffer();

  const compositeOps = results.map((r) => ({
    input: r.webpBuffer,
    left: r.px.left,
    top: r.px.top,
    blend: "over",
  }));

  const reconstructedRaw = await sharp({
    create: { width: TARGET_W, height: TARGET_H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite(compositeOps)
    .ensureAlpha()
    .raw()
    .toBuffer();

  // Compute pixel difference metrics (both overall and on opaque mascot pixels)
  const totalPixels = TARGET_W * TARGET_H;
  let sumAbsRgba = 0;
  let sumSqRgb = 0;
  let maxAlphaDiff = 0;
  let maxRgbDiff = 0;
  let visiblePixels = 0;
  let pixelsOver10 = 0;

  const diffVis = Buffer.alloc(totalPixels * 4);
  for (let i = 0; i < totalPixels; i++) {
    const off = i * 4;
    const da = Math.abs(referenceRaw[off + 3] - reconstructedRaw[off + 3]);

    // Compare premultiplied RGB so transparent-pixel RGB noise does not skew the metric
    const aRef = referenceRaw[off + 3] / 255;
    const aRec = reconstructedRaw[off + 3] / 255;
    const pr = Math.abs(referenceRaw[off] * aRef - reconstructedRaw[off] * aRec);
    const pg = Math.abs(referenceRaw[off + 1] * aRef - reconstructedRaw[off + 1] * aRec);
    const pb = Math.abs(referenceRaw[off + 2] * aRef - reconstructedRaw[off + 2] * aRec);

    sumAbsRgba += (pr + pg + pb + da) / 4;
    sumSqRgb += (pr * pr + pg * pg + pb * pb) / 3;

    if (da > maxAlphaDiff) maxAlphaDiff = da;
    const maxCh = Math.max(pr, pg, pb, da);
    if (maxCh > maxRgbDiff) maxRgbDiff = maxCh;
    if (referenceRaw[off + 3] > 10 || reconstructedRaw[off + 3] > 10) {
      visiblePixels++;
      if (maxCh > 10) pixelsOver10++;
    }

    // 8x amplified difference heatmap for visual inspection
    diffVis[off] = Math.min(255, Math.round(pr * 8));
    diffVis[off + 1] = Math.min(255, Math.round(pg * 8));
    diffVis[off + 2] = Math.min(255, Math.round(pb * 8 + da * 8));
    diffVis[off + 3] = 255;
  }

  const mae = sumAbsRgba / totalPixels;
  const rmse = Math.sqrt(sumSqRgb / totalPixels);
  const psnr = rmse === 0 ? Infinity : 20 * Math.log10(255 / rmse);
  const pctOver10 = ((pixelsOver10 / Math.max(1, visiblePixels)) * 100).toFixed(3);

  console.log("At-rest composite vs 640x585 original:");
  console.log(`  MAE (premul RGBA): ${mae.toFixed(3)} / 255`);
  console.log(`  RMSE (premul RGB): ${rmse.toFixed(3)} / 255`);
  console.log(`  PSNR:              ${psnr.toFixed(2)} dB`);
  console.log(`  Max channel diff:  ${maxRgbDiff.toFixed(1)} (max alpha diff: ${maxAlphaDiff})`);
  console.log(`  Pixels > 10 diff:  ${pixelsOver10} / ${visiblePixels} (${pctOver10}%)`);

  if (DEBUG) {
    await fs.mkdir(TMP_DIR, { recursive: true });
    // Save 3-up comparison on dark volcanic background: [Original | Composite | 8x Diff]
    const bgTile = await sharp({
      create: { width: TARGET_W, height: TARGET_H, channels: 4, background: { r: 18, g: 10, b: 12, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const refOnBg = await sharp(bgTile)
      .composite([{ input: referenceRaw, raw: { width: TARGET_W, height: TARGET_H, channels: 4 } }])
      .png()
      .toBuffer();
    const recOnBg = await sharp(bgTile)
      .composite([{ input: reconstructedRaw, raw: { width: TARGET_W, height: TARGET_H, channels: 4 } }])
      .png()
      .toBuffer();
    const diffPng = await sharp(diffVis, { raw: { width: TARGET_W, height: TARGET_H, channels: 4 } })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: TARGET_W * 3,
        height: TARGET_H,
        channels: 4,
        background: { r: 10, g: 10, b: 14, alpha: 1 },
      },
    })
      .composite([
        { input: refOnBg, left: 0, top: 0 },
        { input: recOnBg, left: TARGET_W, top: 0 },
        { input: diffPng, left: TARGET_W * 2, top: 0 },
      ])
      .png()
      .toFile(path.join(TMP_DIR, "mascot-at-rest-diff.png"));

    // Also save individual layer contact sheet on dark bg to inspect cuts
    const cols = 4;
    const rows = 2;
    const cellW = 320;
    const cellH = 292;
    const sheetOps = [];
    for (let idx = 0; idx < results.length; idx++) {
      const r = results[idx];
      const fullCanvas = await sharp({
        create: { width: TARGET_W, height: TARGET_H, channels: 4, background: { r: 22, g: 24, b: 34, alpha: 1 } },
      })
        .composite([{ input: r.webpBuffer, left: r.px.left, top: r.px.top }])
        .png()
        .toBuffer();
      const thumb = await sharp(fullCanvas).resize(cellW, cellH).png().toBuffer();
      sheetOps.push({
        input: thumb,
        left: (idx % cols) * cellW,
        top: Math.floor(idx / cols) * cellH,
      });
    }
    await sharp({
      create: { width: cols * cellW, height: rows * cellH, channels: 4, background: { r: 12, g: 12, b: 18, alpha: 1 } },
    })
      .composite(sheetOps)
      .png()
      .toFile(path.join(TMP_DIR, "mascot-layers-sheet.png"));

    console.log(`  Debug outputs saved to ${TMP_DIR}/`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
