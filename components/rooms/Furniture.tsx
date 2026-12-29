import type { FurnitureType } from "@/lib/rooms-content";

/** Real-world heights in inches, so the wall preview stays to scale. */
export const FURNITURE_HEIGHT: Record<FurnitureType, number> = {
  sofa: 33,
  bed: 42,
  dining: 36,
  mandir: 38,
  console: 32,
  desk: 30,
  bench: 17,
};

/** Simple front-view silhouettes, stretched to the chosen width. */
export default function Furniture({ type }: { type: FurnitureType }) {
  const svg = (children: React.ReactNode) => (
    <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      {children}
    </svg>
  );

  switch (type) {
    case "sofa":
      return svg(
        <>
          <rect x="4" y="2" width="92" height="34" rx="3" fill="#e9e0d2" />
          <path d="M35 4V26M65 4V26" stroke="#cfc3b0" strokeWidth="0.6" />
          <rect x="8" y="24" width="84" height="15" rx="2" fill="#f3ece1" />
          <rect x="0" y="15" width="10" height="27" rx="3" fill="#ddd2c1" />
          <rect x="90" y="15" width="10" height="27" rx="3" fill="#ddd2c1" />
          <rect x="12" y="10" width="13" height="16" rx="2" fill="#b4623f" />
          <rect x="75" y="10" width="13" height="16" rx="2" fill="#5f7355" />
          <path d="M8 42V50M92 42V50" stroke="#6b4a32" strokeWidth="2" />
        </>
      );
    case "bed":
      return svg(
        <>
          <rect x="0" y="0" width="100" height="44" rx="3" fill="#a98563" />
          <rect x="8" y="15" width="38" height="14" rx="4" fill="#faf6ee" />
          <rect x="54" y="15" width="38" height="14" rx="4" fill="#faf6ee" />
          <rect x="2" y="25" width="96" height="21" rx="3" fill="#6f8a9c" />
          <rect x="2" y="25" width="96" height="5" rx="2" fill="#f3ece1" />
          <path d="M5 46V50M95 46V50" stroke="#6b4a32" strokeWidth="2" />
        </>
      );
    case "dining":
      return svg(
        <>
          {[14, 40, 66].map((x) => (
            <g key={x} fill="#a7764c">
              <rect x={x} y="0" width="20" height="4" rx="1" />
              <path d={`M${x + 1} 2V28M${x + 10} 2V28M${x + 19} 2V28`} stroke="#a7764c" strokeWidth="1.2" />
            </g>
          ))}
          <rect x="0" y="12" width="100" height="5" rx="1" fill="#7b5233" />
          <path d="M7 17L4 50M93 17L96 50" stroke="#7b5233" strokeWidth="3" />
          <ellipse cx="50" cy="10" rx="8" ry="2.6" fill="#c98a3a" />
        </>
      );
    case "mandir":
      return svg(
        <>
          <rect x="0" y="22" width="100" height="28" rx="1" fill="#8a5a35" />
          <path d="M50 24V48" stroke="#6b4226" strokeWidth="1" />
          <circle cx="45" cy="36" r="1.5" fill="#e0b15a" />
          <circle cx="55" cy="36" r="1.5" fill="#e0b15a" />
          <rect x="0" y="19" width="100" height="4" fill="#a87143" />
          <path d="M40 19Q50 25 60 19L57 14H43Z" fill="#d8a146" />
          <path d="M50 14Q46 9 50 4Q54 9 50 14Z" fill="#f2b33d" />
          {[10, 18, 26, 74, 82, 90].map((x, index) => (
            <circle key={x} cx={x} cy="17" r="3" fill={index % 2 ? "#f0a32f" : "#e07b28"} />
          ))}
        </>
      );
    case "console":
      return svg(
        <>
          <rect x="0" y="14" width="100" height="5" fill="#7b5233" />
          <rect x="6" y="19" width="88" height="10" fill="#94653f" />
          <path d="M50 19V29" stroke="#6b4226" strokeWidth="0.8" />
          <path d="M8 29V50M92 29V50" stroke="#7b5233" strokeWidth="3" />
          <path d="M12 14Q9 6 14 5H18Q23 6 20 14Z" fill="#c9bca6" />
          <path d="M80 14V8M75 8H85L83 0H77Z" stroke="#b58a4a" fill="#f0dcb4" strokeWidth="1" />
        </>
      );
    case "desk":
      return svg(
        <>
          <rect x="40" y="1" width="21" height="13" rx="1" fill="#33363a" />
          <path d="M50 14V17" stroke="#33363a" strokeWidth="2" />
          <rect x="0" y="16" width="100" height="5" fill="#8a5d3a" />
          <rect x="70" y="21" width="25" height="24" fill="#a37149" />
          <path d="M70 33H95" stroke="#7b5233" strokeWidth="0.8" />
          <path d="M5 21V50M95 21V50" stroke="#6b4a32" strokeWidth="2.4" />
          <path d="M12 16Q10 9 14 8H18Q22 9 20 16Z" fill="#5f7355" />
        </>
      );
    case "bench":
      return svg(
        <>
          <rect x="0" y="16" width="100" height="8" rx="1" fill="#a87c52" />
          <path d="M10 24L7 50M90 24L93 50" stroke="#8a6240" strokeWidth="3" />
          <rect x="18" y="4" width="30" height="12" rx="4" fill="#d8c7a9" />
          <path d="M76 16Q72 2 79 0Q86 2 82 16Z" fill="#8fa08a" />
        </>
      );
  }
}
