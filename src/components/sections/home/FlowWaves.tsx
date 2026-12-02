/**
 * Layered flowing copper waves (pure SVG + CSS transform animation).
 * Each layer is a 2x-wide seamless wave that drifts horizontally on the GPU.
 */
const WAVE =
  "M0 120 C 150 60, 300 60, 450 120 S 750 180, 900 120 S 1200 60, 1350 120 S 1650 180, 1800 120";

const LAYERS = [
  { y: 0, scale: 1.0, dur: 38, stroke: 0.75, fill: 0.14, w: 1.4 },
  { y: 70, scale: 1.25, dur: 52, stroke: 0.5, fill: 0.1, w: 1.1 },
  { y: 150, scale: 0.85, dur: 30, stroke: 0.6, fill: 0.09, w: 1.2 },
  { y: 230, scale: 1.4, dur: 64, stroke: 0.4, fill: 0.08, w: 1 },
];

export function FlowWaves({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`hs-flow ${className}`}>
      {LAYERS.map((l, i) => (
        <svg
          key={i}
          className="hs-flow__layer"
          viewBox="0 0 1800 300"
          preserveAspectRatio="none"
          style={{
            top: `${8 + i * 20}%`,
            ["--dur" as string]: `${l.dur}s`,
            ["--sy" as string]: l.scale,
            animationDirection: i % 2 ? "reverse" : "normal",
          }}
        >
          <defs>
            <linearGradient id={`hsfw-f${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ff964d" stopOpacity={l.fill} />
              <stop offset="0.7" stopColor="#ff964d" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${WAVE} V300 H0 Z`} fill={`url(#hsfw-f${i})`} transform={`translate(0 ${l.y * 0.1})`} />
          <path d={WAVE} fill="none" stroke="#ffb27a" strokeOpacity={l.stroke * 0.5} strokeWidth={l.w * 6} className="hs-flow__glow" vectorEffect="non-scaling-stroke" transform={`translate(0 ${l.y * 0.1})`} />
          <path d={WAVE} fill="none" stroke="#e8783a" strokeOpacity={l.stroke} strokeWidth={l.w} vectorEffect="non-scaling-stroke" transform={`translate(0 ${l.y * 0.1})`} />
        </svg>
      ))}
    </div>
  );
}
