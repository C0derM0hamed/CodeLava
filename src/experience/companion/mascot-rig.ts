/**
 * Measured pixel coordinates and layer layout for the official CodeLava mascot
 * (`assets-src/codelava-mascot.png`, 1312x1199 RGBA).
 *
 * All geometric constants live in the 1312x1199 source coordinate space so the
 * inline SVG rig (`viewBox="0 0 1312 1199"`) aligns every raster cut-out and
 * vector overlay pixel-for-pixel at rest.
 */

export const MASCOT_SOURCE = {
  width: 1312,
  height: 1199,
  aspectRatio: 1312 / 1199,
  runtimeWidth: 640,
  runtimeHeight: 585,
} as const;

export interface LayerPlacement {
  readonly href: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Runtime WebP layers exported by `tools/prep-mascot.mjs` on a shared 640x585
 * pixel grid and mapped back into 1312x1199 SVG viewBox coordinates.
 * Paint order: orbit -> cape -> feet -> flameCrown -> raisedArm -> lowerArm -> body.
 */
export const MASCOT_LAYERS = {
  orbit: {
    href: "/companion/mascot-orbit.webp",
    x: 246,
    y: 711.2,
    width: 1043.45,
    height: 375.07,
  },
  cape: {
    href: "/companion/mascot-cape.webp",
    x: 22.55,
    y: 569.78,
    width: 705.2,
    height: 368.92,
  },
  feet: {
    href: "/companion/mascot-feet.webp",
    x: 639.6,
    y: 813.68,
    width: 272.65,
    height: 200.86,
  },
  flameCrown: {
    href: "/companion/mascot-flame-crown.webp",
    x: 373.1,
    y: 6.15,
    width: 672.4,
    height: 541.09,
  },
  raisedArm: {
    href: "/companion/mascot-raised-arm.webp",
    x: 986.05,
    y: 434.51,
    width: 264.45,
    height: 286.94,
  },
  lowerArm: {
    href: "/companion/mascot-lower-arm.webp",
    x: 475.6,
    y: 678.41,
    width: 272.65,
    height: 190.61,
  },
  body: {
    href: "/companion/mascot-body.webp",
    x: 453.05,
    y: 241.85,
    width: 699.05,
    height: 680.46,
  },
} as const satisfies Record<string, LayerPlacement>;

/** Measured anatomical features and pivots in 1312x1199 source coordinates. */
export const MASCOT_RIG = {
  bodyPivot: { x: 812, y: 615 },

  flameCrown: {
    bounds: { x: 378, y: 12, width: 662, height: 500 },
    pivot: { x: 765, y: 286 },
  },

  leftHeadphoneCup: {
    bounds: { x: 460, y: 386, width: 210, height: 240 },
    center: { x: 562, y: 505 },
    ring: { cx: 552, cy: 506, rx: 78, ry: 94, rotationDeg: -10 },
    glyph: {
      bounds: { x: 482, y: 462, width: 108, height: 86 },
      center: { x: 536, y: 505 },
      /** Stroke path tracing the glowing `</>` on the left headphone cup. */
      path: "M 512 482 L 488 506 L 512 526 M 544 468 L 526 540 M 558 478 L 584 498 L 558 524",
    },
  },

  goggles: {
    bounds: { x: 656, y: 350, width: 432, height: 194 },
    /** Visor lens interior clip-path for the project-hover scanning light sweep. */
    lensPath: [
      "M 694 414",
      "Q 766 392 842 378",
      "Q 936 362 1022 356",
      "Q 1066 358 1080 412",
      "Q 1082 466 1054 496",
      "Q 1018 508 972 504",
      "Q 944 496 922 474",
      "Q 895 458 866 476",
      "Q 842 504 824 516",
      "Q 774 534 736 536",
      "Q 706 528 692 492",
      "Q 680 448 694 414",
      "Z",
    ].join(" "),
  },

  eyes: {
    maxPupilShift: { x: 11, y: 7 },
    left: {
      /** Outer socket ellipse (for eyelid cover). */
      socket: { cx: 798, cy: 458, rx: 67, ry: 68 },
      /** Inner white sclera contour (clip-path for pupil look-around). */
      sclera: { cx: 799, cy: 460, rx: 61, ry: 60 },
      pupil: { cx: 817, cy: 464, rx: 43, ry: 54 },
      highlight: { cx: 831, cy: 434, r: 12.5 },
      subHighlight: { cx: 817, cy: 448, r: 3.2 },
    },
    right: {
      socket: { cx: 1007, cy: 431, rx: 42, ry: 64 },
      sclera: { cx: 1007, cy: 435, rx: 38, ry: 56 },
      pupil: { cx: 995, cy: 441, rx: 27, ry: 49 },
      highlight: { cx: 991, cy: 419, r: 10 },
      subHighlight: { cx: 981, cy: 432, r: 2.5 },
    },
  },

  mouth: {
    bounds: { x: 881, y: 507, width: 91, height: 68 },
    center: { x: 925, y: 541 },
    yawn: { cx: 924, cy: 544, rx: 34, ry: 32 },
  },

  raisedArm: {
    bounds: { x: 1018, y: 454, width: 226, height: 244 },
    pivot: { x: 1044, y: 632 },
    fistTip: { x: 1152, y: 468 },
  },

  lowerArm: {
    bounds: { x: 486, y: 690, width: 222, height: 174 },
    pivot: { x: 684, y: 716 },
    handTip: { x: 492, y: 842 },
  },

  feet: {
    bounds: { x: 654, y: 852, width: 224, height: 156 },
    pivot: { x: 765, y: 888 },
    left: { bounds: { x: 654, y: 852, width: 108, height: 112 }, pivot: { x: 726, y: 866 } },
    right: { bounds: { x: 734, y: 904, width: 146, height: 108 }, pivot: { x: 806, y: 912 } },
  },

  chestBadge: {
    bounds: { x: 878, y: 636, width: 136, height: 162 },
    center: { x: 948, y: 716 },
    hexPoints: "950,636 1014,678 1012,756 952,798 882,754 878,676",
    glyph: {
      bounds: { x: 902, y: 682, width: 92, height: 64 },
      center: { x: 948, y: 714 },
      /** Stroke path tracing the glowing `</>` on the chest hex badge. */
      path: "M 926 696 L 906 715 L 926 734 M 956 686 L 940 742 M 968 696 L 990 715 L 968 734",
    },
  },

  scarf: {
    bounds: { x: 568, y: 576, width: 492, height: 162 },
  },

  cape: {
    bounds: { x: 26, y: 574, width: 700, height: 356 },
    pivot: { x: 646, y: 652 },
  },

  orbit: {
    bounds: { x: 256, y: 726, width: 1018, height: 344 },
    ellipse: { cx: 760, cy: 918, rx: 515, ry: 132, rotationDeg: -13.5 },
    symbols: {
      leftBraces: { x: 390, y: 912, width: 68, height: 76, cx: 424, cy: 950 },
      leftDot: { cx: 492, cy: 988, size: 18 },
      rightBraces: { x: 1074, y: 726, width: 70, height: 80, cx: 1109, cy: 766 },
      rightDot: { cx: 1110, cy: 836, size: 16 },
      rightCode: { x: 990, y: 856, width: 108, height: 84, cx: 1044, cy: 898 },
    },
  },
} as const;

/** Exact palette samples extracted from `assets-src/codelava-mascot.png`. */
export const MASCOT_PALETTE = {
  eyelidTop: "#f99520",
  eyelidMid: "#ea5b12",
  eyelidBottom: "#c7350a",
  eyelidCrease: "#4e1508",
  scleraLight: "#f6cdb0",
  scleraShade: "#d99d77",
  irisDark: "#411107",
  irisMid: "#6c2310",
  mouthDark: "#4f0803",
  mouthTongue: "#f25724",
  glyphHot: "#fff3b0",
  glyphGlow: "#ff9b21",
  scanCyan: "#ffe27a",
  flameBright: "#ffd84a",
  flameMid: "#ff6a13",
  flameDeep: "#c22408",
} as const;
