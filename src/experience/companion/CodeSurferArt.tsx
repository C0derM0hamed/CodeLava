import { useId, type RefObject } from "react";
import { MASCOT_LAYERS, MASCOT_PALETTE, MASCOT_RIG, MASCOT_SOURCE } from "./mascot-rig";

export interface CodeSurferArtProps {
  svgRef: RefObject<SVGSVGElement | null>;
  reducedMotion: boolean;
  sleeping: boolean;
  scanning: boolean;
}

const HOLO_GLYPHS = [
  { text: "</>", x: 356, y: 318, delay: "0s", duration: "4.6s" },
  { text: "{ }", x: 1126, y: 352, delay: "-1.5s", duration: "5.2s" },
  { text: "1", x: 420, y: 540, delay: "-2.7s", duration: "4.1s" },
  { text: "0", x: 1185, y: 618, delay: "-0.9s", duration: "4.9s" },
  { text: "</>", x: 1030, y: 215, delay: "-3.3s", duration: "5.4s" },
  { text: "{ }", x: 295, y: 740, delay: "-2.1s", duration: "4.4s" },
] as const;

export function CodeSurferArt({
  svgRef,
  reducedMotion,
  sleeping,
  scanning,
}: CodeSurferArtProps) {
  const uid = useId().replace(/:/g, "");
  const flameFilterId = `cs-flame-turb-${uid}`;
  const goggleClipId = `cs-goggle-clip-${uid}`;
  const leftScleraClipId = `cs-eye-l-sclera-${uid}`;
  const rightScleraClipId = `cs-eye-r-sclera-${uid}`;
  const leftSocketClipId = `cs-eye-l-socket-${uid}`;
  const rightSocketClipId = `cs-eye-r-socket-${uid}`;
  const lidGradId = `cs-lid-grad-${uid}`;
  const scleraGradId = `cs-sclera-grad-${uid}`;
  const irisGradId = `cs-iris-grad-${uid}`;
  const scanGradId = `cs-scan-grad-${uid}`;
  const flameBackGradId = `cs-flame-back-${uid}`;
  const orbitGlowGradId = `cs-orbit-glow-${uid}`;

  const { left: leftEye, right: rightEye } = MASCOT_RIG.eyes;
  const { orbit, mouth, goggles, leftHeadphoneCup, chestBadge } = MASCOT_RIG;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${MASCOT_SOURCE.width} ${MASCOT_SOURCE.height}`}
      width={MASCOT_SOURCE.width}
      height={MASCOT_SOURCE.height}
      fill="none"
      aria-hidden="true"
      className="cs-svg"
      data-flame-filter-id={flameFilterId}
      data-sleeping={sleeping ? "true" : "false"}
      data-scanning={scanning ? "true" : "false"}
    >
      <defs>
        {/* Fast-movement-only turbulence displacement filter for the flame crown.
            Never attached at idle; applied and cleared dynamically from the rAF loop. */}
        <filter id={flameFilterId} x="-12%" y="-14%" width="124%" height="128%">
          <feTurbulence
            data-part="flame-turbulence"
            type="fractalNoise"
            baseFrequency="0.018 0.042"
            numOctaves={2}
            seed={3}
            result="noise"
          />
          <feDisplacementMap
            data-part="flame-displacement"
            in="SourceGraphic"
            in2="noise"
            scale={0}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <clipPath id={goggleClipId}>
          <path d={goggles.lensPath} />
        </clipPath>

        <clipPath id={leftScleraClipId}>
          <ellipse
            cx={leftEye.sclera.cx}
            cy={leftEye.sclera.cy}
            rx={leftEye.sclera.rx}
            ry={leftEye.sclera.ry}
          />
        </clipPath>
        <clipPath id={rightScleraClipId}>
          <ellipse
            cx={rightEye.sclera.cx}
            cy={rightEye.sclera.cy}
            rx={rightEye.sclera.rx}
            ry={rightEye.sclera.ry}
          />
        </clipPath>

        <clipPath id={leftSocketClipId}>
          <ellipse
            cx={leftEye.socket.cx}
            cy={leftEye.socket.cy}
            rx={leftEye.socket.rx + 2}
            ry={leftEye.socket.ry + 2}
          />
        </clipPath>
        <clipPath id={rightSocketClipId}>
          <ellipse
            cx={rightEye.socket.cx}
            cy={rightEye.socket.cy}
            rx={rightEye.socket.rx + 2}
            ry={rightEye.socket.ry + 2}
          />
        </clipPath>

        <linearGradient id={lidGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={MASCOT_PALETTE.eyelidTop} />
          <stop offset="56%" stopColor={MASCOT_PALETTE.eyelidMid} />
          <stop offset="100%" stopColor={MASCOT_PALETTE.eyelidBottom} />
        </linearGradient>

        <radialGradient id={scleraGradId} cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor={MASCOT_PALETTE.scleraLight} />
          <stop offset="100%" stopColor={MASCOT_PALETTE.scleraShade} />
        </radialGradient>

        <radialGradient id={irisGradId} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor={MASCOT_PALETTE.irisMid} />
          <stop offset="62%" stopColor={MASCOT_PALETTE.irisDark} />
          <stop offset="100%" stopColor="#260803" />
        </radialGradient>

        <linearGradient id={scanGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={MASCOT_PALETTE.scanCyan} stopOpacity="0" />
          <stop offset="38%" stopColor={MASCOT_PALETTE.scanCyan} stopOpacity="0.18" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="62%" stopColor={MASCOT_PALETTE.scanCyan} stopOpacity="0.22" />
          <stop offset="100%" stopColor={MASCOT_PALETTE.scanCyan} stopOpacity="0" />
        </linearGradient>

        <linearGradient id={flameBackGradId} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor={MASCOT_PALETTE.flameDeep} stopOpacity="0.85" />
          <stop offset="55%" stopColor={MASCOT_PALETTE.flameMid} stopOpacity="0.92" />
          <stop offset="100%" stopColor={MASCOT_PALETTE.flameBright} stopOpacity="0.96" />
        </linearGradient>

        <linearGradient id={orbitGlowGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff8a1e" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff3b8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ff8a1e" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Facing wrapper (smooth horizontal scaleX around mascot center) */}
      <g data-part="flip" className="cs-flip-group">
        {/* 1. Orbit ring + floating code symbols (raster base + subtle animated energy shimmer) */}
        <g data-part="orbit" className="cs-orbit-group">
          <image
            href={MASCOT_LAYERS.orbit.href}
            x={MASCOT_LAYERS.orbit.x}
            y={MASCOT_LAYERS.orbit.y}
            width={MASCOT_LAYERS.orbit.width}
            height={MASCOT_LAYERS.orbit.height}
            preserveAspectRatio="none"
          />
          {!reducedMotion ? (
            <ellipse
              className="cs-orbit-dash"
              cx={orbit.ellipse.cx}
              cy={orbit.ellipse.cy}
              rx={orbit.ellipse.rx}
              ry={orbit.ellipse.ry}
              transform={`rotate(${orbit.ellipse.rotationDeg} ${orbit.ellipse.cx} ${orbit.ellipse.cy})`}
              stroke={`url(#${orbitGlowGradId})`}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="190 1950"
              opacity={sleeping ? 0.16 : 0.62}
            />
          ) : null}
        </g>

        {/* Main articulated body group: float bob, velocity tilt, jump squash-stretch */}
        <g data-part="body" className="cs-body-group">
          {/* 2. Lava-cracked cape (pivots from scarf/neck behind torso & lower arm) */}
          <g data-part="cape" className="cs-cape-group">
            <image
              href={MASCOT_LAYERS.cape.href}
              x={MASCOT_LAYERS.cape.x}
              y={MASCOT_LAYERS.cape.y}
              width={MASCOT_LAYERS.cape.width}
              height={MASCOT_LAYERS.cape.height}
              preserveAspectRatio="none"
            />
          </g>

          {/* 3. Feet (independent subtle swing behind orange belly) */}
          <g data-part="feet" className="cs-feet-group">
            <image
              href={MASCOT_LAYERS.feet.href}
              x={MASCOT_LAYERS.feet.x}
              y={MASCOT_LAYERS.feet.y}
              width={MASCOT_LAYERS.feet.width}
              height={MASCOT_LAYERS.feet.height}
              preserveAspectRatio="none"
            />
          </g>

          {/* 4. Flame crown (behind head/headband) + lively vector embers behind the crown */}
          <g data-part="flame-crown" className="cs-crown-group">
            {!reducedMotion ? (
              <g className="cs-crown-embers" opacity={sleeping ? 0.28 : 0.9}>
                <path
                  className="cs-crown-tongue cs-crown-tongue--1"
                  d="M 556 268 C 520 206 544 132 598 92 C 578 152 606 196 632 248 Z"
                  fill={`url(#${flameBackGradId})`}
                />
                <path
                  className="cs-crown-tongue cs-crown-tongue--2"
                  d="M 854 226 C 892 162 938 148 972 178 C 934 196 926 236 916 262 Z"
                  fill={`url(#${flameBackGradId})`}
                />
                <circle className="cs-crown-spark cs-crown-spark--1" cx="468" cy="148" r="10" fill={MASCOT_PALETTE.flameBright} />
                <circle className="cs-crown-spark cs-crown-spark--2" cx="898" cy="96" r="8" fill={MASCOT_PALETTE.flameMid} />
                <circle className="cs-crown-spark cs-crown-spark--3" cx="628" cy="48" r="7" fill={MASCOT_PALETTE.flameBright} />
              </g>
            ) : null}

            <g data-part="flame-filter-host">
              <image
                href={MASCOT_LAYERS.flameCrown.href}
                x={MASCOT_LAYERS.flameCrown.x}
                y={MASCOT_LAYERS.flameCrown.y}
                width={MASCOT_LAYERS.flameCrown.width}
                height={MASCOT_LAYERS.flameCrown.height}
                preserveAspectRatio="none"
              />
            </g>
          </g>

          {/* 5. Raised thumbs-up arm (pivots from shoulder behind right scarf edge) */}
          <g data-part="raised-arm" className="cs-raised-arm-group">
            <image
              href={MASCOT_LAYERS.raisedArm.href}
              x={MASCOT_LAYERS.raisedArm.x}
              y={MASCOT_LAYERS.raisedArm.y}
              width={MASCOT_LAYERS.raisedArm.width}
              height={MASCOT_LAYERS.raisedArm.height}
              preserveAspectRatio="none"
            />
          </g>

          {/* 6. Lower left arm/hand (in front of cape, behind shoulder flap) */}
          <g data-part="lower-arm" className="cs-lower-arm-group">
            <image
              href={MASCOT_LAYERS.lowerArm.href}
              x={MASCOT_LAYERS.lowerArm.x}
              y={MASCOT_LAYERS.lowerArm.y}
              width={MASCOT_LAYERS.lowerArm.width}
              height={MASCOT_LAYERS.lowerArm.height}
              preserveAspectRatio="none"
            />
          </g>

          {/* 7. Body + head + headphones + goggles + scarf + chest badge */}
          <image
            href={MASCOT_LAYERS.body.href}
            x={MASCOT_LAYERS.body.x}
            y={MASCOT_LAYERS.body.y}
            width={MASCOT_LAYERS.body.width}
            height={MASCOT_LAYERS.body.height}
            preserveAspectRatio="none"
          />

          {/* 8. Eye look-around layer (opacity 0 at rest -> 100% untouched raster eyes;
                 fades in smoothly when shifting pupils inside each sclera clip). */}
          <g data-part="eye-look" opacity="0" className="cs-eye-look-group">
            <g clipPath={`url(#${leftScleraClipId})`}>
              <ellipse
                cx={leftEye.sclera.cx}
                cy={leftEye.sclera.cy}
                rx={leftEye.sclera.rx + 4}
                ry={leftEye.sclera.ry + 4}
                fill={`url(#${scleraGradId})`}
              />
              <g data-part="left-pupil">
                <ellipse
                  cx={leftEye.pupil.cx}
                  cy={leftEye.pupil.cy}
                  rx={leftEye.pupil.rx}
                  ry={leftEye.pupil.ry}
                  fill={`url(#${irisGradId})`}
                />
                <circle
                  cx={leftEye.highlight.cx}
                  cy={leftEye.highlight.cy}
                  r={leftEye.highlight.r}
                  fill="#ffffff"
                  opacity="0.94"
                />
                <circle
                  cx={leftEye.subHighlight.cx}
                  cy={leftEye.subHighlight.cy}
                  r={leftEye.subHighlight.r}
                  fill="#ffe8d0"
                  opacity="0.85"
                />
              </g>
              <rect
                x={leftEye.sclera.cx - 80}
                y={leftEye.sclera.cy - 80}
                width="160"
                height="160"
                fill="#ff8a24"
                opacity="0.11"
              />
            </g>

            <g clipPath={`url(#${rightScleraClipId})`}>
              <ellipse
                cx={rightEye.sclera.cx}
                cy={rightEye.sclera.cy}
                rx={rightEye.sclera.rx + 4}
                ry={rightEye.sclera.ry + 4}
                fill={`url(#${scleraGradId})`}
              />
              <g data-part="right-pupil">
                <ellipse
                  cx={rightEye.pupil.cx}
                  cy={rightEye.pupil.cy}
                  rx={rightEye.pupil.rx}
                  ry={rightEye.pupil.ry}
                  fill={`url(#${irisGradId})`}
                />
                <circle
                  cx={rightEye.highlight.cx}
                  cy={rightEye.highlight.cy}
                  r={rightEye.highlight.r}
                  fill="#ffffff"
                  opacity="0.94"
                />
                <circle
                  cx={rightEye.subHighlight.cx}
                  cy={rightEye.subHighlight.cy}
                  r={rightEye.subHighlight.r}
                  fill="#ffe8d0"
                  opacity="0.82"
                />
              </g>
              <rect
                x={rightEye.sclera.cx - 60}
                y={rightEye.sclera.cy - 80}
                width="120"
                height="160"
                fill="#ff8a24"
                opacity="0.12"
              />
            </g>
          </g>

          {/* 9. Eyelids (matching orange gradient behind goggles; scaleY driven 0 -> 1 for blink/sleep) */}
          <g clipPath={`url(#${leftSocketClipId})`}>
            <g data-part="left-lid" opacity="0">
              <rect
                x={leftEye.socket.cx - leftEye.socket.rx - 8}
                y={leftEye.socket.cy - leftEye.socket.ry - 8}
                width={(leftEye.socket.rx + 8) * 2}
                height={(leftEye.socket.ry + 8) * 2}
                fill={`url(#${lidGradId})`}
              />
              <path
                d={`M ${leftEye.socket.cx - leftEye.socket.rx + 2} ${leftEye.socket.cy + leftEye.socket.ry - 26} Q ${leftEye.socket.cx} ${leftEye.socket.cy + leftEye.socket.ry - 2} ${leftEye.socket.cx + leftEye.socket.rx - 2} ${leftEye.socket.cy + leftEye.socket.ry - 28}`}
                stroke={MASCOT_PALETTE.eyelidCrease}
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </g>

          <g clipPath={`url(#${rightSocketClipId})`}>
            <g data-part="right-lid" opacity="0">
              <rect
                x={rightEye.socket.cx - rightEye.socket.rx - 8}
                y={rightEye.socket.cy - rightEye.socket.ry - 8}
                width={(rightEye.socket.rx + 8) * 2}
                height={(rightEye.socket.ry + 8) * 2}
                fill={`url(#${lidGradId})`}
              />
              <path
                d={`M ${rightEye.socket.cx - rightEye.socket.rx + 2} ${rightEye.socket.cy + rightEye.socket.ry - 24} Q ${rightEye.socket.cx} ${rightEye.socket.cy + rightEye.socket.ry - 2} ${rightEye.socket.cx + rightEye.socket.rx - 2} ${rightEye.socket.cy + rightEye.socket.ry - 24}`}
                stroke={MASCOT_PALETTE.eyelidCrease}
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </g>

          {/* 10. Yawn mouth overlay (dark open oval when falling asleep; opacity 0 at rest) */}
          <g data-part="yawn" opacity="0">
            <ellipse
              cx={mouth.yawn.cx}
              cy={mouth.yawn.cy}
              rx={mouth.yawn.rx}
              ry={mouth.yawn.ry}
              fill={MASCOT_PALETTE.mouthDark}
              stroke="#7a1b04"
              strokeWidth="4"
            />
            <ellipse
              cx={mouth.yawn.cx}
              cy={mouth.yawn.cy + 14}
              rx={mouth.yawn.rx * 0.62}
              ry={mouth.yawn.ry * 0.42}
              fill={MASCOT_PALETTE.mouthTongue}
              opacity="0.88"
            />
          </g>

          {/* 11. Goggles project-hover scanning effect (clipped strictly to visor lens) */}
          <g data-part="goggle-scan" clipPath={`url(#${goggleClipId})`} opacity="0">
            <rect
              x={goggles.bounds.x}
              y={goggles.bounds.y}
              width={goggles.bounds.width}
              height={goggles.bounds.height}
              fill="#ffb83d"
              opacity="0.16"
            />
            <g data-part="goggle-sweep">
              <rect
                x={goggles.bounds.x - 120}
                y={goggles.bounds.y - 30}
                width="130"
                height={goggles.bounds.height + 60}
                transform="skewX(-18)"
                fill={`url(#${scanGradId})`}
              />
              <line
                x1={goggles.bounds.x - 55}
                y1={goggles.bounds.y - 24}
                x2={goggles.bounds.x - 55}
                y2={goggles.bounds.y + goggles.bounds.height + 24}
                transform="skewX(-18)"
                stroke="#fff8d6"
                strokeWidth="5"
                opacity="0.82"
              />
            </g>
          </g>

          {/* 12. Subtle 2.5s glow pulse over headphone cup `</>` and chest hex badge `</>` */}
          {!reducedMotion ? (
            <g className="cs-glyph-glow">
              <path
                d={leftHeadphoneCup.glyph.path}
                stroke={MASCOT_PALETTE.glyphHot}
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.48"
              />
              <path
                d={chestBadge.glyph.path}
                stroke={MASCOT_PALETTE.glyphHot}
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.48"
              />
            </g>
          ) : null}
        </g>

        {/* 13. Pooled holographic floating code particles (max 6 alive, pure CSS transform/opacity) */}
        {!reducedMotion && !sleeping ? (
          <g className="cs-holo-pool" aria-hidden="true">
            {HOLO_GLYPHS.map((glyph, idx) => (
              <text
                key={idx}
                className="cs-holo-glyph"
                x={glyph.x}
                y={glyph.y}
                textAnchor="middle"
                style={{
                  animationDelay: glyph.delay,
                  animationDuration: glyph.duration,
                }}
              >
                {glyph.text}
              </text>
            ))}
          </g>
        ) : null}

        {/* 14. Sleep "z" glyphs (shown only while sleeping) */}
        {!reducedMotion && sleeping ? (
          <g className="cs-sleep-zzz" aria-hidden="true">
            <text className="cs-sleep-z cs-sleep-z--1" x="1068" y="340">
              z
            </text>
            <text className="cs-sleep-z cs-sleep-z--2" x="1116" y="294">
              z
            </text>
            <text className="cs-sleep-z cs-sleep-z--3" x="1164" y="246">
              Z
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  );
}
