/**
 * The animated drawing beside the hero text: a "full stack" of four
 * isometric layers that spread apart and settle back, with a ball bouncing
 * on top. Wide screens only. Animations are in portfolio.css ("hero shapes")
 * and stop under prefers-reduced-motion.
 */
const PLATES = [
  { y: 336, fill: "#ff522a" },
  { y: 290, fill: "#57c3c8" },
  { y: 244, fill: "#e5f280" },
  { y: 198, fill: "#d6bbf2" },
];
const T = 24; // plate thickness

export default function HeroShapes() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 440 440"
      className="pf-shapes pointer-events-none absolute right-0 top-1/2 w-[380px] -translate-y-1/2 overflow-visible 2xl:w-[440px]"
    >
      {PLATES.map(({ y, fill }, i) => (
        // --i: how far up the stack the layer is, so higher layers lift further
        <g key={fill} className="sh-layer" style={{ "--i": i } as React.CSSProperties}>
          <g stroke={fill} strokeWidth="10" strokeLinejoin="round" fill={fill}>
            <path d={`M70 ${y} L220 ${y + 70} L220 ${y + 70 + T} L70 ${y + T} Z`} />
            <path d={`M370 ${y} L220 ${y + 70} L220 ${y + 70 + T} L370 ${y + T} Z`} />
          </g>
          {/* shade the two side faces */}
          <path d={`M65 ${y} L220 ${y + 72} L220 ${y + 76 + T} L65 ${y + T + 3} Z`} fill="rgba(0,0,0,0.2)" />
          <path d={`M375 ${y} L220 ${y + 72} L220 ${y + 76 + T} L375 ${y + T + 3} Z`} fill="rgba(0,0,0,0.38)" />
          <path
            d={`M220 ${y - 70} L370 ${y} L220 ${y + 70} L70 ${y} Z`}
            fill={fill}
            stroke={fill}
            strokeWidth="10"
            strokeLinejoin="round"
          />
          {i === PLATES.length - 1 && (
            <g className="sh-bounce">
              <circle cx="220" cy={y - 62} r="22" fill="#ff6b7a" />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
