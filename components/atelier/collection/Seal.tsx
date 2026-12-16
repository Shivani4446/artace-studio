/**
 * The Atelier's gilt seal: a slowly turning ring of text around the studio
 * monogram. Purely decorative (aria-hidden); the turn stops for
 * prefers-reduced-motion (see .atelier-seal-ring in globals.css).
 */
export default function Seal({ id, className = "" }: { id: string; className?: string }) {
  const pathId = `atelier-seal-${id}`;
  const gradientId = `atelier-seal-gold-${id}`;
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={`atelier-seal ${className}`}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9c7a3c" />
          <stop offset="45%" stopColor="#f1dfa6" />
          <stop offset="70%" stopColor="#c9a961" />
          <stop offset="100%" stopColor="#8a6a2f" />
        </linearGradient>
        <path id={pathId} d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill="none" stroke={`url(#${gradientId})`} strokeWidth="0.8" />
      <circle cx="100" cy="100" r="58" fill="none" stroke={`url(#${gradientId})`} strokeWidth="0.8" />
      <circle cx="100" cy="100" r="54" fill="none" stroke={`url(#${gradientId})`} strokeWidth="0.4" opacity="0.6" />
      <g className="atelier-seal-ring">
        <text
          fill={`url(#${gradientId})`}
          fontSize="11.5"
          letterSpacing="4.2"
          style={{ fontFamily: "var(--font-inter), sans-serif", textTransform: "uppercase" }}
        >
          <textPath href={`#${pathId}`}>
            One of one · Hand-painted · The Atelier · Artace Studio ·
          </textPath>
        </text>
      </g>
      <text
        x="100"
        y="112"
        textAnchor="middle"
        fill={`url(#${gradientId})`}
        fontSize="38"
        fontStyle="italic"
        style={{ fontFamily: "var(--font-sentient), serif" }}
      >
        A
      </text>
      <path d="M86 128 h28" stroke={`url(#${gradientId})`} strokeWidth="0.8" />
    </svg>
  );
}
