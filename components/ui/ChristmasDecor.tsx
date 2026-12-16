// Christmas decorations shared by the Artace promotion popup and the Samora
// festive section. Pure SVG, decorative only (aria-hidden); the sway and the
// snowfall are CSS (.xmas-sway / .xmas-snow in globals.css) and stop for
// prefers-reduced-motion.

type IconProps = { className?: string };

/** Ornaments hanging on threads of different lengths, swaying gently. */
/** `id` must be unique on the page: it namespaces the gradient fills (a
 * second copy hidden with display:none would otherwise swallow them). */
export const ChristmasBaubles = ({ className = "", id }: IconProps & { id: string }) => {
  const gold = `xmas-gold-${id}`;
  const red = `xmas-red-${id}`;
  const green = `xmas-green-${id}`;
  const baubles = [
    { x: 30, length: 46, r: 13, fill: `url(#${gold})`, delay: "0s" },
    { x: 78, length: 86, r: 17, fill: `url(#${red})`, delay: "-1.2s" },
    { x: 126, length: 30, r: 10, fill: `url(#${green})`, delay: "-2.1s" },
    { x: 170, length: 64, r: 14, fill: `url(#${gold})`, delay: "-0.6s" },
    { x: 214, length: 38, r: 11, fill: `url(#${red})`, delay: "-1.8s" },
  ];
  return (
    <svg viewBox="0 0 240 130" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={gold} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff4c8" />
          <stop offset="45%" stopColor="#e2b85c" />
          <stop offset="100%" stopColor="#8a6424" />
        </radialGradient>
        <radialGradient id={red} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ff9b8f" />
          <stop offset="45%" stopColor="#c2262e" />
          <stop offset="100%" stopColor="#5a0e14" />
        </radialGradient>
        <radialGradient id={green} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#a6e3bd" />
          <stop offset="45%" stopColor="#1f6b46" />
          <stop offset="100%" stopColor="#0b2b1c" />
        </radialGradient>
      </defs>
      {baubles.map((bauble) => (
        <g
          key={bauble.x}
          className="xmas-sway"
          style={{ transformOrigin: `${bauble.x}px 0px`, animationDelay: bauble.delay }}
        >
          <line x1={bauble.x} y1="0" x2={bauble.x} y2={bauble.length} stroke="#e2c27a" strokeWidth="0.8" opacity="0.7" />
          <rect x={bauble.x - 4} y={bauble.length - 2} width="8" height="6" rx="1.5" fill="#c9a24e" />
          <circle cx={bauble.x} cy={bauble.length + 4 + bauble.r} r={bauble.r} fill={bauble.fill} />
          <ellipse
            cx={bauble.x - bauble.r * 0.35}
            cy={bauble.length + 4 + bauble.r * 0.6}
            rx={bauble.r * 0.28}
            ry={bauble.r * 0.16}
            fill="#fff"
            opacity="0.55"
          />
        </g>
      ))}
    </svg>
  );
};

/** Six-armed snowflake, line-drawn. */
export const Snowflake = ({ className = "" }: IconProps) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    {[0, 60, 120].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 24 24)`}>
        <path d="M24 3v42" />
        <path d="M24 10l-5-5M24 10l5-5M24 38l-5 5M24 38l5 5" />
        <path d="M24 17l-4-3M24 17l4-3M24 31l-4 3M24 31l4 3" />
      </g>
    ))}
  </svg>
);

/** Four-pointed star with a soft glow, for the tree-top / eyebrow. */
export const ChristmasStar = ({ className = "" }: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <path d="M12 1.5l2.2 7.3 7.3 2.2-7.3 2.2L12 20.5l-2.2-7.3L2.5 11l7.3-2.2z" />
  </svg>
);

/** A sprig of pine with two berries. */
export const PineSprig = ({ className = "" }: IconProps) => (
  <svg viewBox="0 0 120 60" aria-hidden="true" className={className} fill="none" strokeLinecap="round">
    <path d="M6 44 C40 34, 76 26, 114 14" stroke="#5b3a22" strokeWidth="2.2" />
    {Array.from({ length: 11 }).map((_, index) => {
      const t = index / 10;
      const x = 12 + t * 96;
      const y = 42 - t * 27;
      return (
        <g key={index} stroke={index % 2 ? "#2f7a52" : "#1f5c3d"} strokeWidth="2">
          <path d={`M${x} ${y} l-6 -12`} />
          <path d={`M${x} ${y} l7 9`} />
        </g>
      );
    })}
    <circle cx="44" cy="42" r="5" fill="#c2262e" />
    <circle cx="53" cy="45" r="4.2" fill="#9b1c23" />
    <circle cx="42.5" cy="40.5" r="1.4" fill="#fff" opacity="0.6" />
  </svg>
);
