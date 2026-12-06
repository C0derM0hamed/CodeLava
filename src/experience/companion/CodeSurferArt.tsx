import { useId, type RefObject } from "react";

export type RigPartName =
  | "groundShadow"
  | "trickHop"
  | "boardTilt"
  | "boardGroup"
  | "carpetWave"
  | "carpetEmberFlow"
  | "legsGroup"
  | "bodySquash"
  | "torsoLean"
  | "headLook"
  | "hairLock"
  | "eyePupils"
  | "eyesOpen"
  | "eyesBlink"
  | "eyesHappy"
  | "eyesWink"
  | "eyesDizzy"
  | "dizzySpiralL"
  | "dizzySpiralR"
  | "mouthSmile"
  | "mouthGrin"
  | "mouthO"
  | "mouthDazed"
  | "eyebrows"
  | "dizzyStars"
  | "smokePuffs"
  | "capeOuter"
  | "capeInner"
  | "capeTail"
  | "tasselFront"
  | "tasselBack"
  | "backArm"
  | "pointUpperArm"
  | "pointForearm"
  | "handPoint"
  | "handWave"
  | "emberTip"
  | "thrusterGlow"
  | "sparks"
  | "burstRing";

/**
 * Studio-craft SVG explorer rig ("Shihab / </> Surfer"):
 * - Pivot-locked anatomical rig (hip, shoulder, elbow, neck, carpet wave, 3-stage overlapping cape)
 * - Clipped sclera gaze pupils so wide eye looks never bleed + true single-eye wink state
 * - Counter-rotating dizzy spirals, tooth-and-tongue grin, animated goggle glass sheen sweep,
 *   and traveling molten-circuit stroke dashflow across the magic </> hover-carpet.
 */
export function CodeSurferArt({ svgRef }: { svgRef: RefObject<SVGSVGElement | null> }) {
  const uid = useId().replace(/:/g, "");
  const gradBoard = `cs-board-${uid}`;
  const gradBoardRim = `cs-rim-${uid}`;
  const gradCarpetCloth = `cs-cloth-${uid}`;
  const gradCape = `cs-cape-${uid}`;
  const gradFlame = `cs-flame-${uid}`;
  const gradVisor = `cs-visor-${uid}`;
  const gradVisorSheen = `cs-sheen-${uid}`;
  const gradShadow = `cs-shadow-${uid}`;
  const gradJacket = `cs-jacket-${uid}`;
  const gradSkin = `cs-skin-${uid}`;
  const gradIris = `cs-iris-${uid}`;
  const leftEyeClip = `cs-eye-l-${uid}`;
  const rightEyeClip = `cs-eye-r-${uid}`;
  const mouthGrinClip = `cs-grin-${uid}`;

  return (
    <svg
      ref={svgRef}
      viewBox="6 2 216 216"
      width="216"
      height="216"
      fill="none"
      aria-hidden="true"
      className="cs-svg"
    >
      <defs>
        <linearGradient id={gradBoard} x1="28" y1="146" x2="194" y2="178" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#263559" />
          <stop offset="50%" stopColor="#151b2c" />
          <stop offset="100%" stopColor="#090d18" />
        </linearGradient>

        <linearGradient id={gradBoardRim} x1="26" y1="154" x2="196" y2="154" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="28%" stopColor="#f1f5f9" stopOpacity="0.9" />
          <stop offset="68%" stopColor="#ff7926" />
          <stop offset="100%" stopColor="#ffd166" />
        </linearGradient>

        <linearGradient id={gradCarpetCloth} x1="62" y1="150" x2="162" y2="158" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="50%" stopColor="#3a1724" />
          <stop offset="100%" stopColor="#141a2b" />
        </linearGradient>

        <linearGradient id={gradCape} x1="108" y1="74" x2="206" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff943d" />
          <stop offset="48%" stopColor="#ea4b0b" />
          <stop offset="100%" stopColor="#8d2103" />
        </linearGradient>

        <linearGradient id={gradJacket} x1="92" y1="80" x2="128" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#30426d" />
          <stop offset="52%" stopColor="#1b243c" />
          <stop offset="100%" stopColor="#0e1422" />
        </linearGradient>

        <linearGradient id={gradSkin} x1="82" y1="28" x2="126" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffe1c7" />
          <stop offset="64%" stopColor="#f7c39b" />
          <stop offset="100%" stopColor="#df986d" />
        </linearGradient>

        <linearGradient id={gradIris} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141928" />
          <stop offset="62%" stopColor="#26314d" />
          <stop offset="100%" stopColor="#ff7926" />
        </linearGradient>

        <linearGradient id={gradFlame} x1="112" y1="168" x2="112" y2="206" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff8e6" />
          <stop offset="35%" stopColor="#ff882e" />
          <stop offset="100%" stopColor="#ff4d00" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={gradVisor} x1="80" y1="26" x2="120" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="52%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#ff7926" />
        </linearGradient>

        {/* Animated diagonal highlight sweep across goggles */}
        <linearGradient id={gradVisorSheen} x1="72" y1="22" x2="96" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          <animateTransform
            attributeName="gradientTransform"
            type="translate"
            values="-30 0; 64 0; -30 0"
            dur="4.4s"
            repeatCount="indefinite"
          />
        </linearGradient>

        <radialGradient id={gradShadow} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ff6b1a" stopOpacity="0.44" />
          <stop offset="58%" stopColor="#151a29" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#151a29" stopOpacity="0" />
        </radialGradient>

        <clipPath id={leftEyeClip}>
          <ellipse cx="91.2" cy="51.8" rx="5.2" ry="5.9" />
        </clipPath>
        <clipPath id={rightEyeClip}>
          <ellipse cx="107.2" cy="52" rx="5.8" ry="6.1" />
        </clipPath>
        <clipPath id={mouthGrinClip}>
          <path d="M90 61.6 Q98.5 72.2 107 61.6 Z" />
        </clipPath>
      </defs>

      {/* Weight-responsive grounded hover shadow */}
      <ellipse data-rig="groundShadow" cx="112" cy="202" rx="52" ry="8.5" fill={`url(#${gradShadow})`} />

      {/* Supernova 5x+ celebration starburst particles */}
      <g data-rig="burstRing" style={{ opacity: 0 }}>
        <path d="M46 52 L54 48 L50 56 Z" fill="#ffb066" />
        <path d="M174 44 L182 40 L178 48 Z" fill="#38bdf8" />
        <path d="M34 108 L42 104 L38 112 Z" fill="#ff7926" />
        <path d="M186 120 L194 116 L190 124 Z" fill="#ffd166" />
        <path d="M106 14 L110 6 L114 14 L110 18 Z" fill="#ff7926" />
        <circle cx="64" cy="24" r="3" fill="#38bdf8" />
        <circle cx="156" cy="22" r="3" fill="#ff6b1a" />
        <circle cx="196" cy="84" r="2.5" fill="#ffd166" />
        <circle cx="28" cy="80" r="2.5" fill="#ff7926" />
        <path d="M52 132 L46 136 L52 140" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M172 58 L178 62 L172 66" stroke="#ff7926" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Primary vertical float + trick/tumble pivot */}
      <g data-rig="trickHop">
        {/* Circling dizzy stars halo */}
        <g data-rig="dizzyStars" style={{ opacity: 0 }}>
          <path d="M84 17 L86 21 L90 21.5 L87 24 L87.8 28 L84 26 L80.2 28 L81 24 L78 21.5 L82 21 Z" fill="#ffd166" stroke="#b8360a" strokeWidth="0.9" />
          <path d="M126 14 L128 18 L132 18.5 L129 21 L129.8 25 L126 23 L122.2 25 L123 21 L120 18.5 L124 18 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="0.9" />
          <circle cx="105" cy="12" r="2.3" fill="#ff7926" />
          <circle cx="71" cy="22" r="1.7" fill="#fff7ed" />
        </g>

        {/* Engine sputter / landing skid smoke puffs */}
        <g data-rig="smokePuffs" style={{ opacity: 0 }}>
          <circle cx="158" cy="176" r="7.5" fill="#cbd5e1" opacity="0.72" />
          <circle cx="171" cy="170" r="6" fill="#94a3b8" opacity="0.65" />
          <circle cx="182" cy="161" r="4.5" fill="#e2e8f0" opacity="0.6" />
          <circle cx="80" cy="178" r="6" fill="#cbd5e1" opacity="0.6" />
        </g>

        {/* Velocity thruster sparks trailing tail (+x) */}
        <g data-rig="sparks">
          <path d="M192 153 L199 149.5 L195.5 156.5 Z" fill="#ffd166" />
          <circle cx="204" cy="143" r="2.6" fill="#ff7926" />
          <circle cx="211" cy="156" r="2" fill="#38bdf8" opacity="0.92" />
          <path d="M198 165 L202.5 162.5 L200.5 167.5 L196 166.5 Z" fill="#ff6b1a" />
          <circle cx="194" cy="140" r="1.5" fill="#fff7ed" opacity="0.85" />
        </g>

        {/* Pitch/bank rig */}
        <g data-rig="boardTilt">
          {/* === SCULPTED MAGIC </> HOVER-CARPET === */}
          <g data-rig="boardGroup">
            <g data-rig="carpetWave">
              {/* Dual magma plasma thrusters */}
              <g data-rig="thrusterGlow">
                <ellipse cx="83" cy="178" rx="17" ry="9" fill={`url(#${gradFlame})`} />
                <ellipse cx="141" cy="176" rx="16" ry="8.5" fill={`url(#${gradFlame})`} />
                <path d="M72 171 Q83 189 94 171 Z" fill="#ffe6b8" opacity="0.95" />
                <path d="M131 170 Q141 187 151 170 Z" fill="#ffe6b8" opacity="0.92" />
                <ellipse cx="83" cy="173" rx="6" ry="2.2" fill="#ffffff" opacity="0.88" />
                <ellipse cx="141" cy="172" rx="5.5" ry="2" fill="#ffffff" opacity="0.86" />
              </g>

              {/* Back carpet corner tassel + gold bead */}
              <g data-rig="tasselBack">
                <path
                  d="M190 148 C197 151 202 160 198 168 C196 164 193 163 191 167 C189 160 188 153 190 148 Z"
                  fill="#ffd166"
                  stroke="#b8360a"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <circle cx="191" cy="147.5" r="2.4" fill="#ff7926" stroke="#fff3d6" strokeWidth="0.7" />
              </g>

              {/* Metallic thruster nozzle collars under carpet */}
              <path d="M73 169 H93 L91 173 H75 Z" fill="#1e293b" stroke="#64748b" strokeWidth="0.9" />
              <path d="M131 168 H151 L149 172 H133 Z" fill="#1e293b" stroke="#64748b" strokeWidth="0.9" />

              {/* Curved wave Magic Carpet underside hull */}
              <path
                d="M26 148 C36 163 53 172 76 173 L159 172 C178 171 190 160 195 145 C186 151 175 155 160 156 L70 157 C50 157 36 153 26 148 Z"
                fill="#090d17"
                stroke="#3b4d78"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Curved undulating Persian-cyber carpet deck */}
              <path
                d="M26 148 C39 154 56 158 76 158 Q116 154 159 157 C176 156 186 152 195 145 C186 142 174 145 159 147 Q115 143 74 148 C54 148 38 145 26 148 Z"
                fill={`url(#${gradBoard})`}
                stroke={`url(#${gradBoardRim})`}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />

              {/* Animated molten circuit flow along the carpet deck trim */}
              <path
                data-rig="carpetEmberFlow"
                d="M34 152 C51 157 68 159 94 158 Q132 156 188 149"
                stroke="#ffb066"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="16 14"
                opacity="0.86"
              />

              {/* Tapestry center band + braided runes */}
              <path
                d="M68 152.5 Q114 148 157 151.5"
                stroke={`url(#${gradCarpetCloth})`}
                strokeWidth="6.4"
                strokeLinecap="round"
              />
              <path d="M84 152 L91 149 L98 152 L91 155 Z" fill="#ff7926" />
              <path d="M102 151.2 L109 148.2 L116 151.2 L109 154.2 Z" fill="#38bdf8" />
              <path d="M120 151.2 L127 148.2 L134 151.2 L127 154.2 Z" fill="#ffd166" />
              <path d="M138 151.8 L145 148.8 L152 151.8 L145 154.8 Z" fill="#ff7926" />

              {/* Illuminated < / > wing runes & plasma studs */}
              <path d="M51 155.5 L42.5 160.8 L51 166" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M61 155 L57 166.5" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M167 154.5 L175.5 159.8 L167 165" stroke="#ff7926" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="83" cy="164" r="2.5" fill="#38bdf8" opacity="0.88" />
              <circle cx="141" cy="163" r="2.5" fill="#ff7926" opacity="0.88" />

              {/* Front carpet corner tassel */}
              <g data-rig="tasselFront">
                <path
                  d="M28 151 C22 159 23 169 30 175 C31 170 34 170 36 174 C37 165 34 157 28 151 Z"
                  fill="#ffd166"
                  stroke="#b8360a"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <circle cx="28" cy="150" r="2.4" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="0.7" />
              </g>
            </g>
          </g>

          {/* === CHARACTER RIG === */}
          <g data-rig="bodySquash">
            {/* Overlapping 3-stage Aladdin magma cape */}
            <g data-rig="capeOuter">
              <path
                d="M110 78 C136 77 160 64 185 72 C195 75 202 70 207 64 C200 83 188 96 167 98 C149 101 132 104 114 104 Z"
                fill={`url(#${gradCape})`}
                stroke="#ffd166"
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <path
                d="M123 92 C148 89 169 81 191 76 C179 88 162 96 138 99 Z"
                fill="#7f1d04"
                opacity="0.65"
              />
              <path
                d="M124 83 C149 79 170 72 190 76"
                stroke="#ffe6b8"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.82"
              />
              {/* Trailing cloth tip for follow-through S-wave */}
              <g data-rig="capeTail">
                <path
                  d="M180 73 C194 70 205 64 212 58 C207 71 198 81 182 86 Z"
                  fill="#ff8833"
                  stroke="#ffd166"
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
              </g>
            </g>

            {/* Secondary overlapping scarf ribbon */}
            <g data-rig="capeInner">
              <path
                d="M116 86 C135 96 156 106 178 104 C185 103 191 100 195 94 C185 111 171 118 151 115 C135 113 123 106 113 97 Z"
                fill="#ff7926"
                stroke="#ffe6b8"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
            </g>

            {/* Articulated Legs & Tech Sneakers */}
            <g data-rig="legsGroup">
              {/* Rear leg */}
              <path
                d="M116 116 L134 132 L136 151"
                stroke="#1a243b"
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M118 118 L134 132 L136 150" stroke="#394a73" strokeWidth="4.4" strokeLinecap="round" opacity="0.62" />
              <path d="M130 131 L138 131" stroke="#ff7926" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
              {/* Rear sneaker */}
              <path
                d="M123 150 C123 144 139 143 147 150 L149 154 L122 154 Z"
                fill="#141a2b"
                stroke="#4b5e8f"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path d="M122 154 L149 154 L148 157.5 L123 157.5 Z" fill="#f8fafc" />
              <path d="M123 157.5 L148 157.5 L147 159.5 L124 159.5 Z" fill="#ff6b1a" />
              <path d="M134 146.5 L139 148" stroke="#ff7926" strokeWidth="1.6" strokeLinecap="round" />

              {/* Front leading leg */}
              <path
                d="M105 116 L88 133 L85 152"
                stroke="#243150"
                strokeWidth="14.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M102 118 L88 133 L85 151" stroke="#516599" strokeWidth="4.2" strokeLinecap="round" opacity="0.65" />
              <path d="M84 133 L93 133" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
              {/* Front sneaker */}
              <path
                d="M68 151 C74 145 92 145 95 151 L95 155 L67 155 Z"
                fill="#1a243d"
                stroke="#5b70a6"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path d="M67 155 L95 155 L94 158.5 L68 158.5 Z" fill="#f8fafc" />
              <path d="M68 158.5 L94 158.5 L93 160.5 L69 160.5 Z" fill="#ff6b1a" />
              <path d="M77 148 L82 149.5" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
            </g>

            {/* Torso Lean Rig */}
            <g data-rig="torsoLean">
              {/* Back balance arm */}
              <g data-rig="backArm">
                <path
                  d="M121 88 L144 96 L160 85"
                  stroke="#182136"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M123 88 L144 96 L159 86" stroke="#3d4f7a" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M155 83 L159 90" stroke="#ff7926" strokeWidth="3" strokeLinecap="round" />
                <path
                  d="M158 85 C160 79 166 79 168 83 C169 87 166 91 160 90 Z"
                  fill={`url(#${gradSkin})`}
                  stroke="#bd7c54"
                  strokeWidth="1.15"
                />
              </g>

              {/* Torso: explorer windbreaker + glowing volcano diamond badge + pocket stitching */}
              <g>
                <path
                  d="M94 84 C98 78 122 78 126 86 L123 120 C115 124 101 124 94 119 Z"
                  fill={`url(#${gradJacket})`}
                  stroke="#4e6496"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M125 88 L123 118"
                  stroke="#ff8833"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <path d="M98 84 L112 84 L108 119 L96 118 Z" fill="#f8fafc" />
                <path d="M98 98 L104 92.5 L110 98 L104 103.5 Z" fill="#ff6b1a" />
                <path d="M101 99 L104 94.5 L107 99 Z" fill="#ffd166" />
                <path d="M114 94 L121 94" stroke="#38bdf8" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M114 103 L120 103" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
                <path d="M112 85 L111 119" stroke="#ff7926" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M95 116 C104 120 115 120 123 116" stroke="#ff7926" strokeWidth="2.6" strokeLinecap="round" />
                <rect x="102" y="113.5" width="7" height="5" rx="1.4" fill="#38bdf8" stroke="#0f1524" strokeWidth="1" />

                {/* Plush Aladdin-explorer collar wrap */}
                <path
                  d="M93 83 C102 90 117 90 127 83 C125 76 118 75 109 75 C100 75 95 78 93 83 Z"
                  fill="#ff6b1a"
                  stroke="#ffd166"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path d="M100 82 C106 85 114 85 120 82" stroke="#992403" strokeWidth="1.6" strokeLinecap="round" opacity="0.58" />
              </g>

              {/* === PROPORTIONALLY APPEALING EXPRESSIVE HEAD === */}
              <g data-rig="headLook">
                <rect x="103" y="68" width="10" height="12" rx="4.5" fill="#df9b72" />
                <ellipse cx="107" cy="73.5" rx="4.5" ry="2.2" fill="#b87049" opacity="0.45" />
                {/* Right ear */}
                <ellipse cx="124" cy="54" rx="4.6" ry="6" fill="#eba77d" stroke="#c78158" strokeWidth="1.15" />
                <path d="M123 52 C125 53 125 56 123 57.5" stroke="#b56e45" strokeWidth="1.3" strokeLinecap="round" />

                {/* Sculpted cranium & jaw */}
                <path
                  d="M82 47 C81 32 95 24 112 27 C124 29 129 41 125 55 C123 68 112 75 98 74 C87 73 82 62 82 47 Z"
                  fill={`url(#${gradSkin})`}
                  stroke="#cf8d63"
                  strokeWidth="1.35"
                  strokeLinejoin="round"
                />
                <path d="M123 44 C124 51 122 60 116 66" stroke="#ff9f43" strokeWidth="1.6" strokeLinecap="round" opacity="0.54" />
                <ellipse cx="87.5" cy="59.5" rx="3.2" ry="1.7" fill="#f07e5d" opacity="0.45" />
                <ellipse cx="111.5" cy="60" rx="3.4" ry="1.8" fill="#f07e5d" opacity="0.4" />

                {/* 4 Expressive Switchable Mouths (including clipped grin with teeth + warm tongue!) */}
                <path
                  data-rig="mouthSmile"
                  d="M91 63 C95.5 67.2 102.5 67.2 106 62.6"
                  stroke="#87341a"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
                <g data-rig="mouthGrin" style={{ opacity: 0 }}>
                  <path
                    d="M90 61.6 Q98.5 72.2 107 61.6 Z"
                    fill="#7c280f"
                    stroke="#87341a"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <g clipPath={`url(#${mouthGrinClip})`}>
                    <rect x="89" y="61" width="19" height="3.2" rx="1" fill="#ffffff" />
                    <ellipse cx="98.5" cy="69" rx="5.5" ry="3.2" fill="#ef6c57" />
                  </g>
                </g>
                <ellipse
                  data-rig="mouthO"
                  cx="97.5"
                  cy="64.5"
                  rx="3.8"
                  ry="4.6"
                  fill="#7c280f"
                  stroke="#cf8d63"
                  strokeWidth="1.1"
                  style={{ opacity: 0 }}
                />
                <path
                  data-rig="mouthDazed"
                  d="M90 64 Q93 61.5 96 64 T102 64 T107 63.5"
                  stroke="#87341a"
                  strokeWidth="2"
                  strokeLinecap="round"
                  style={{ opacity: 0 }}
                />

                {/* Cute stylized nose */}
                <path d="M88.5 53.5 C85 55.8 86 58.8 89.5 58.8" stroke="#c57f55" strokeWidth="1.8" strokeLinecap="round" />

                {/* Expressive Articulated Eyebrows */}
                <g data-rig="eyebrows">
                  <path d="M86 44.5 C89.5 42 93.5 42 96.5 44" stroke="#151a29" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M101.5 44 C105.5 41.5 110.5 42 114 44.5" stroke="#151a29" strokeWidth="2.4" strokeLinecap="round" />
                </g>

                {/* Clipped Sclera Tracking Eyes */}
                <g data-rig="eyesOpen">
                  <ellipse cx="91.2" cy="51.8" rx="5.2" ry="5.9" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
                  <ellipse cx="107.2" cy="52" rx="5.8" ry="6.1" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />

                  <g data-rig="eyePupils">
                    <g clipPath={`url(#${leftEyeClip})`}>
                      <circle cx="90.3" cy="51.8" r="3.4" fill={`url(#${gradIris})`} />
                      <circle cx="90.3" cy="51.8" r="1.6" fill="#0b0f1b" />
                      <circle cx="89" cy="50.1" r="1.35" fill="#ffffff" />
                      <circle cx="91.8" cy="53.4" r="0.7" fill="#ffd166" />
                    </g>
                    <g clipPath={`url(#${rightEyeClip})`}>
                      <circle cx="106.2" cy="52" r="3.7" fill={`url(#${gradIris})`} />
                      <circle cx="106.2" cy="52" r="1.75" fill="#0b0f1b" />
                      <circle cx="104.8" cy="50.2" r="1.45" fill="#ffffff" />
                      <circle cx="107.9" cy="53.7" r="0.75" fill="#ffd166" />
                    </g>
                  </g>
                </g>

                {/* Playful single-eye Wink Salute! */}
                <g data-rig="eyesWink" style={{ opacity: 0 }}>
                  <path d="M86 52.8 C89.2 48.2 94 48.2 96.4 52.8" stroke="#151a29" strokeWidth="2.6" strokeLinecap="round" />
                  <ellipse cx="107.2" cy="52" rx="5.8" ry="6.1" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
                  <circle cx="106.2" cy="52" r="3.7" fill={`url(#${gradIris})`} />
                  <circle cx="106.2" cy="52" r="1.75" fill="#0b0f1b" />
                  <circle cx="104.8" cy="50.2" r="1.45" fill="#ffffff" />
                </g>

                {/* Blink state */}
                <g data-rig="eyesBlink" style={{ opacity: 0 }}>
                  <path d="M86.5 52.5 C89.5 54.5 93.5 54.5 96 52.5" stroke="#151a29" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M102 52.7 C105.5 54.8 110 54.8 113 52.7" stroke="#151a29" strokeWidth="2.4" strokeLinecap="round" />
                </g>

                {/* Happy curved smile eyes */}
                <g data-rig="eyesHappy" style={{ opacity: 0 }}>
                  <path d="M86.5 53.2 C89.5 48.2 93.8 48.2 96.2 53.2" stroke="#151a29" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M102 53.4 C105.5 48.2 110 48.2 113 53.4" stroke="#151a29" strokeWidth="2.5" strokeLinecap="round" />
                </g>

                {/* Independent counter-rotating Dizzy Spiral eyes */}
                <g data-rig="eyesDizzy" style={{ opacity: 0 }}>
                  <circle cx="91.2" cy="51.8" r="5.2" fill="#ffffff" stroke="#151a29" strokeWidth="1.2" />
                  <g data-rig="dizzySpiralL">
                    <path d="M91.2 51.8 m-2.8 0 a2.8 2.8 0 1 0 5.6 0 a1.8 1.8 0 1 0 -3.6 0" stroke="#ff6b1a" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                  <circle cx="107.2" cy="52" r="5.6" fill="#ffffff" stroke="#151a29" strokeWidth="1.2" />
                  <g data-rig="dizzySpiralR">
                    <path d="M107.2 52 m-3 0 a3 3 0 1 0 6 0 a1.9 1.9 0 1 0 -3.8 0" stroke="#ff6b1a" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                </g>

                {/* Swept Obsidian Hair Crown + Cool Highlight + Orange Rim */}
                <path
                  d="M80 43 C78 27 92 15 111 16 C128 17 135 32 129 51 C127 43 122 39 115 39 C105 39 93 38 80 43 Z"
                  fill="#151a29"
                  stroke="#3b4d78"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="M95 22 C108 19 120 23 125 32" stroke="#5b72ad" strokeWidth="2.6" strokeLinecap="round" opacity="0.84" />
                <path d="M128 29 C131 35 130 43 127 49" stroke="#ff8833" strokeWidth="1.4" strokeLinecap="round" opacity="0.72" />

                {/* Windblown Dynamic Front Hair Lock */}
                <g data-rig="hairLock">
                  <path
                    d="M84 37 C73 34 67 28 71 21 C76 26 83 28 90 29 Z"
                    fill="#151a29"
                    stroke="#3b4d78"
                    strokeWidth="1.25"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Explorer Goggles with Animated Glass Sheen Sweep */}
                <g>
                  <path d="M116 34 L130 37" stroke="#ff7926" strokeWidth="3.8" strokeLinecap="round" />
                  <circle cx="126" cy="36" r="2.6" fill="#38bdf8" stroke="#0f1524" strokeWidth="0.9" />
                  <rect
                    x="79"
                    y="25"
                    width="39"
                    height="15"
                    rx="7.2"
                    fill="#1d263d"
                    stroke="#e2e8f0"
                    strokeWidth="1.5"
                  />
                  <rect x="82.2" y="27.8" width="15.2" height="9.4" rx="4.7" fill={`url(#${gradVisor})`} />
                  <rect x="99.6" y="27.8" width="15.2" height="9.4" rx="4.7" fill={`url(#${gradVisor})`} />
                  <rect x="82.2" y="27.8" width="15.2" height="9.4" rx="4.7" fill={`url(#${gradVisorSheen})`} />
                  <rect x="99.6" y="27.8" width="15.2" height="9.4" rx="4.7" fill={`url(#${gradVisorSheen})`} />
                  <path d="M85.2 30.2 L91.5 30.2" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.92" />
                  <path d="M102.6 30.2 L109 30.2" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.92" />
                </g>
              </g>

              {/* Front Articulated Pointing / Waving Arm */}
              <g data-rig="pointUpperArm">
                <path d="M100 88 L83 95" stroke="#232f4d" strokeWidth="11.5" strokeLinecap="round" />
                <path d="M99 86.5 L84 92.5" stroke="#53689e" strokeWidth="3" strokeLinecap="round" />
                <g data-rig="pointForearm">
                  <path d="M83 95 L66 97.5" stroke="#1b243b" strokeWidth="9.2" strokeLinecap="round" />
                  <path d="M70 93 L70 101" stroke="#ff7926" strokeWidth="3.6" strokeLinecap="round" />

                  <g data-rig="handPoint">
                    <path
                      d="M66 94 C62.5 92.5 59.5 94 59.5 96.8 L51.5 96.8 C49.2 96.8 49.2 99.8 51.5 100.1 L59.5 100.6 C60 102.8 64 103.4 67 101 Z"
                      fill={`url(#${gradSkin})`}
                      stroke="#bd7c54"
                      strokeWidth="1.15"
                      strokeLinejoin="round"
                    />
                    <g data-rig="emberTip">
                      <circle cx="48" cy="98.4" r="6" fill="#ff7926" opacity="0.32" />
                      <path d="M48 93 L49.4 97 L53.4 98.4 L49.4 99.8 L48 103.8 L46.6 99.8 L42.6 98.4 L46.6 97 Z" fill="#ffd166" opacity="0.92" />
                      <circle cx="48" cy="98.4" r="2.1" fill="#ff6b1a" />
                      <circle cx="48" cy="98.4" r="1" fill="#fff7ed" />
                    </g>
                  </g>

                  <g data-rig="handWave" style={{ opacity: 0 }}>
                    <path
                      d="M66 94.5 C63 90 58 88 56 90.8 C55 92.5 57.5 94.8 57.5 95.8 C54 95.3 53 97.5 55.2 99.2 C54 100.8 56.5 102.5 60 102.2 C62.5 103.6 65.5 103 67 100.6 Z"
                      fill={`url(#${gradSkin})`}
                      stroke="#bd7c54"
                      strokeWidth="1.15"
                      strokeLinejoin="round"
                    />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
