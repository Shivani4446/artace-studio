// Generates the four collection hero vectors into artace-studio/public.
// Usage (from artace-studio/): node scripts/generate-collection-vectors.mjs public
import fs from "node:fs";
import path from "node:path";

const out = process.argv[2];
const r2 = (n) => Math.round(n * 100) / 100;
const pt = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [r2(cx + r * Math.cos(a)), r2(cy - r * Math.sin(a))];
};

// Subtle paper grain, multiplied into the filled shapes it is applied to.
const grain = (id, amount = 0.18) => `
  <filter id="${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise"/>
    <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${amount} 0" result="dots"/>
    <feComposite in="dots" in2="SourceGraphic" operator="in" result="grain"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge>
  </filter>`;

const svg = (title, body, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240" fill="none" role="img" aria-label="${title}">
  <title>${title}</title>
  <defs>${defs}
  </defs>
${body}
</svg>
`;

/* ---------------------------------------------------------------- Tanjore */
const tanjore = () => {
  const G = "#C9A227", GL = "#EDCF6A", GD = "#8A6A12";
  const RED = "#9A2E1F", RED_D = "#6E1A10", GREEN = "#2E6B3F";
  const cx = 120, cy = 104;

  // Arch outline: straight sides up to cy, semicircle over the top.
  const arch = (r, bottom) =>
    `M${cx - r} ${bottom} V${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} V${bottom} Z`;

  // Gold studs along the frame (semicircle + both sides).
  const studs = [];
  for (let d = 0; d <= 180; d += 9) {
    const [x, y] = pt(cx, cy, 79, d);
    studs.push(`<circle cx="${x}" cy="${y}" r="2.3" fill="${GL}"/>`);
  }
  for (let y = cy + 10; y <= 206; y += 10) {
    studs.push(`<circle cx="${cx - 79}" cy="${y}" r="2.3" fill="${GL}"/>`);
    studs.push(`<circle cx="${cx + 79}" cy="${y}" r="2.3" fill="${GL}"/>`);
  }

  // Scalloped inner edge (prabhavali) along the inner arch.
  const scallops = [];
  for (let d = 6; d <= 174; d += 12) {
    const [x, y] = pt(cx, cy, 66, d);
    scallops.push(`<circle cx="${x}" cy="${y}" r="4.2" fill="${G}"/>`);
  }

  // Teardrop centred at (x, y): rounded top, point at the bottom.
  const teardrop = (x, y, w) => {
    const h = w * 1.15;
    return `M${x} ${r2(y - h)} C${r2(x + w * 1.05)} ${r2(y - h)} ${r2(x + w)} ${r2(y + h * 0.45)} ${x} ${r2(y + h * 1.05)} C${r2(x - w)} ${r2(y + h * 0.45)} ${r2(x - w * 1.05)} ${r2(y - h)} ${x} ${r2(y - h)} Z`;
  };

  // Peacock feather: quill + barbs fanning around an eye near the top.
  const fx = 120, eyeY = 92, quillTop = 74, quillBottom = 190;
  const barbs = [];
  for (let y = 108; y <= 182; y += 2.6) {
    const t = (y - 108) / 74; // 0 at top, 1 at bottom
    const w = (24 - t * 17) * (0.85 + 0.15 * Math.sin(y * 1.7)); // irregular, shorter toward the base
    const lift = 12 - t * 5;
    const color = Math.round(y) % 2 ? "#3F8F6B" : "#6DAF86";
    for (const dir of [-1, 1]) {
      barbs.push(
        `<path d="M${fx} ${r2(y)} C${r2(fx + dir * w * 0.35)} ${r2(y - lift)} ${r2(fx + dir * w * 0.8)} ${r2(y - lift * 0.9)} ${r2(fx + dir * w)} ${r2(y - lift * 0.35)}" stroke="${color}" stroke-width="0.8" stroke-linecap="round" opacity="0.9"/>`
      );
    }
  }
  const eyeFringe = [];
  for (let d = 0; d < 360; d += 15) {
    const [x1, y1] = pt(fx, eyeY, 21, d);
    const [x2, y2] = pt(fx, eyeY, 28, d);
    eyeFringe.push(`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#3F8F6B" stroke-width="1.2" stroke-linecap="round"/>`);
  }

  // Flute across the lower feather, with gold bands and finger holes.
  const flute = `
  <g transform="rotate(-14 120 160)">
    <rect x="72" y="155.5" width="96" height="9" rx="4.5" fill="#B9772E"/>
    <rect x="72" y="155.5" width="96" height="3.2" rx="1.6" fill="#D99A4E" opacity="0.8"/>
    ${[80, 92, 148, 160].map((x) => `<rect x="${x}" y="155" width="3.2" height="10" fill="${GL}"/>`).join("")}
    ${[104, 113, 122, 131, 140].map((x) => `<circle cx="${x}" cy="160" r="1.7" fill="#4A2A10"/>`).join("")}
    <path d="M86 164.5 q-2 9 -6 14 M86 164.5 q1 9 -1 15" stroke="${RED}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="86" cy="165" r="2.4" fill="${RED}"/>
  </g>`;

  // Lotus pedestal.
  const lotus = `
  <g>
    <path d="M120 206 C104 204 92 196 86 186 C98 186 110 192 120 206 Z" fill="#C9506B"/>
    <path d="M120 206 C136 204 148 196 154 186 C142 186 130 192 120 206 Z" fill="#C9506B"/>
    <path d="M120 206 C108 200 101 189 101 176 C111 182 118 192 120 206 Z" fill="#E58FA0"/>
    <path d="M120 206 C132 200 139 189 139 176 C129 182 122 192 120 206 Z" fill="#E58FA0"/>
    <path d="M120 206 C114 196 113 184 120 172 C127 184 126 196 120 206 Z" fill="#F2B3BF"/>
  </g>`;

  const body = `
  <g filter="url(#grain-t)">
    <path d="${arch(86, 222)}" fill="${GD}"/>
    <path d="${arch(83, 220)}" fill="${G}"/>
    <path d="${arch(72, 214)}" fill="${GD}"/>
    <path d="${arch(70, 212)}" fill="${RED}"/>
    <path d="${arch(58, 212)}" fill="${RED_D}" opacity="0.35"/>
  </g>
  ${studs.join("\n  ")}
  ${scallops.join("\n  ")}
  <!-- pillars -->
  <rect x="54" y="112" width="7" height="98" fill="${G}"/>
  <rect x="179" y="112" width="7" height="98" fill="${G}"/>
  ${[118, 160, 202].map((y) => `<rect x="52" y="${y}" width="11" height="4" rx="1" fill="${GL}"/><rect x="177" y="${y}" width="11" height="4" rx="1" fill="${GL}"/>`).join("")}
  <!-- stones: crown ruby, emeralds at the springing points -->
  <ellipse cx="120" cy="22" rx="7" ry="9" fill="${GL}"/>
  <ellipse cx="120" cy="22" rx="4.4" ry="6.2" fill="#C4202E"/>
  <ellipse cx="118.8" cy="19.6" rx="1.3" ry="2" fill="#F7A3A8"/>
  ${[[37, 104], [203, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.2" fill="${GL}"/><circle cx="${x}" cy="${y}" r="3.8" fill="${GREEN}"/><circle cx="${x - 1.2}" cy="${y - 1.3}" r="1.1" fill="#9FD3AE"/>`).join("")}
  <!-- peacock feather -->
  <path d="M${fx} ${quillBottom} C${fx - 1.5} 150 ${fx + 1.5} 110 ${fx} ${quillTop}" stroke="${GL}" stroke-width="2" stroke-linecap="round"/>
  ${barbs.join("\n  ")}
  ${eyeFringe.join("\n  ")}
  ${[[20, "#2E7D5B"], [15.5, GL], [11.5, "#1F8A8A"], [7.5, "#1E3F8C"], [3.8, "#0F1E4A"]]
    .map(([w, c], i) => `<path d="${teardrop(fx, eyeY + i * 1.6, w)}" fill="${c}"/>`)
    .join("\n  ")}
  ${flute}
  ${lotus}
  <!-- base -->
  <rect x="34" y="212" width="172" height="12" rx="2" fill="${G}"/>
  ${Array.from({ length: 16 }, (_, i) => `<circle cx="${44 + i * 10.4}" cy="218" r="2" fill="${GL}"/>`).join("")}`;

  return svg("Tanjore painting: gold arch with peacock feather and flute", body, grain("grain-t", 0.16));
};

/* ------------------------------------------------- Modern & Contemporary */
const modern = () => {
  const TEAL = "#2F6F6A", OCHRE = "#E0A458", TERRA = "#C8553D", CREAM = "#F3E3C3", INK = "#1F2A2A", BLUSH = "#E9B9A6";
  const body = `
  <g filter="url(#grain-m)">
    <path d="M30 214 V118 A54 54 0 0 1 138 118 V214 Z" fill="${TEAL}"/>
    <circle cx="164" cy="80" r="40" fill="${OCHRE}"/>
    <path d="M124 214 A48 48 0 0 1 220 214 Z" fill="${TERRA}"/>
    <rect x="150" y="132" width="34" height="46" rx="2" transform="rotate(12 167 155)" fill="${BLUSH}"/>
  </g>
  <!-- cut-paper leaf over the arch -->
  <path d="M84 206 C52 182 52 132 92 104 C108 140 112 176 84 206 Z" fill="${CREAM}"/>
  <path d="M84 204 C86 172 90 140 92 108" stroke="${TEAL}" stroke-width="2" stroke-linecap="round"/>
  ${[132, 150, 168, 186].map((y) => {
    const t = (204 - y) / 96; // midrib runs from (84,204) to (92,108)
    const x = r2(84 + 8 * t);
    const reach = 15 - Math.abs(t - 0.55) * 14;
    return `<path d="M${x} ${y} q${r2(-reach * 0.5)} -3 ${r2(-reach)} ${r2(-reach * 0.75)}" stroke="${TEAL}" stroke-width="1.6" stroke-linecap="round"/><path d="M${x} ${y - 7} q${r2(reach * 0.4)} -3 ${r2(reach * 0.75)} ${r2(-reach * 0.7)}" stroke="${TEAL}" stroke-width="1.6" stroke-linecap="round"/>`;
  }).join("")}
  <!-- line work -->
  <path d="M26 54 C44 34 62 74 82 52 C100 32 116 70 136 46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  ${[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => `<circle cx="${196 + c * 9}" cy="${132 + r * 9}" r="2" fill="${INK}"/>`)).join("")}
  <path d="M30 226 H220" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="164" cy="80" r="40" stroke="${INK}" stroke-width="1.4" stroke-dasharray="2 5" transform="translate(9 -7)"/>`;
  return svg("Modern and contemporary art: cut-paper arch, sun and leaf", body, grain("grain-m", 0.14));
};

/* ------------------------------------------------------------ Monochrome */
const monochrome = () => {
  const INK = "#1C1C1C", MID = "#8C8C8C", LIGHT = "#D9D9D6";
  const hatch = [];
  for (let y = 54; y <= 186; y += 7) hatch.push(`<path d="M120 ${y} H192" stroke="${INK}" stroke-width="2.4"/>`);
  const body = `
  <clipPath id="right-half"><path d="M120 50 A70 70 0 0 1 120 190 Z"/></clipPath>
  <circle cx="54" cy="58" r="22" fill="${LIGHT}"/>
  <path d="M120 50 A70 70 0 0 0 120 190 Z" fill="${INK}"/>
  <g clip-path="url(#right-half)">${hatch.join("")}</g>
  <circle cx="120" cy="120" r="70" stroke="${INK}" stroke-width="2.4"/>
  <circle cx="188" cy="54" r="15" fill="${MID}"/>
  <!-- dry-brush stroke -->
  <path d="M30 210 C64 194 112 192 150 198 C178 202 196 198 212 190 C206 202 186 212 152 212 C114 211 76 205 36 214 C31 214.5 28 212 30 210 Z" fill="${INK}"/>
  <path d="M70 205 C100 200 132 201 160 205" stroke="#FCFAF7" stroke-width="0.9" stroke-linecap="round" opacity="0.9"/>
  <path d="M112 199 C140 199 168 203 196 199" stroke="#FCFAF7" stroke-width="0.7" stroke-linecap="round" opacity="0.8"/>
  <path d="M48 209 C70 205 84 204 98 204" stroke="#FCFAF7" stroke-width="0.6" stroke-linecap="round" opacity="0.7"/>
  <path d="M40 226 H112" stroke="${MID}" stroke-width="2" stroke-linecap="round"/>
  ${[0, 1, 2].map((i) => `<circle cx="${196 + i * 9}" cy="226" r="2.4" fill="${INK}"/>`).join("")}`;
  return svg("Monochrome art: half-filled circle with a black brush stroke", body);
};

/* ------------------------------------------------------ Minimal Aesthetic */
const minimal = () => {
  const SAND = "#E3D7C6", TAUPE = "#8A7A66", CLAY = "#C98B6B", SAGE = "#A9AE8F", STONE = "#CDBFAC";
  // Stem: one cubic Bézier; leaves sit on it, alternating sides.
  const P = [[118, 212], [108, 160], [134, 112], [122, 62]];
  const at = (t) => {
    const u = 1 - t;
    const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((i) => k.reduce((sum, c, j) => sum + c * P[j][i], 0));
  };
  const tangent = (t) => {
    const u = 1 - t;
    const k = [-3 * u * u, 3 * u * u - 6 * u * t, 6 * u * t - 3 * t * t, 3 * t * t];
    const [dx, dy] = [0, 1].map((i) => k.reduce((sum, c, j) => sum + c * P[j][i], 0));
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  };
  const leaves = [0.28, 0.4, 0.52, 0.64, 0.76, 0.88].map((t, i) => {
    const [x, y] = at(t);
    const side = i % 2 ? 1 : -1;
    const size = 1.05 - t * 0.45;
    return [r2(x), r2(y), r2(tangent(t) + side * 52), side, r2(size)];
  });
  const body = `
  <g filter="url(#grain-n)">
    <path d="M58 210 V112 A62 62 0 0 1 182 112 V210 Z" fill="${SAND}"/>
    <circle cx="150" cy="82" r="30" fill="${CLAY}"/>
    <ellipse cx="166" cy="206" rx="26" ry="14" fill="${STONE}"/>
    <ellipse cx="190" cy="210" rx="14" ry="9" fill="${SAGE}"/>
  </g>
  <!-- single-line stem -->
  <path d="M${P[0].join(" ")} C${P[1].join(" ")} ${P[2].join(" ")} ${P[3].join(" ")}" stroke="${TAUPE}" stroke-width="2.2" stroke-linecap="round"/>
  ${leaves.map(([x, y, a, side, size]) => `<path d="M0 0 C7 ${-6 * side} 19 ${-7 * side} 28 0 C19 ${7 * side} 7 ${6 * side} 0 0 Z" transform="translate(${x} ${y}) rotate(${a}) scale(${size})" stroke="${TAUPE}" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join("\n  ")}
  <path d="M40 212 H204" stroke="${TAUPE}" stroke-width="1.6" stroke-linecap="round"/>`;
  return svg("Minimal aesthetic art: soft arch, terracotta sun and a single stem", body, grain("grain-n", 0.12));
};

/* ---------------------------------------------------------------- Atelier */
const atelier = () => {
  const GOLD = "#B8963E", GOLD_L = "#E3C46E", GOLD_D = "#7A5F1E", INK = "#1A1712", CREAM = "#F3E6B8", WOOD = "#5A4226";
  // Ornate frame: outer gold, beaded inner edge, then the painting.
  const beads = [];
  for (let x = 74; x <= 166; x += 7) beads.push(`<circle cx="${x}" cy="47" r="1.5" fill="${GOLD_L}"/><circle cx="${x}" cy="149" r="1.5" fill="${GOLD_L}"/>`);
  for (let y = 54; y <= 142; y += 7) beads.push(`<circle cx="67" cy="${y}" r="1.5" fill="${GOLD_L}"/><circle cx="173" cy="${y}" r="1.5" fill="${GOLD_L}"/>`);
  const body = `
  <!-- easel -->
  <path d="M120 26 L76 222" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/>
  <path d="M120 26 L164 222" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/>
  <path d="M120 26 L120 210" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <rect x="62" y="158" width="116" height="8" rx="2" fill="${INK}"/>
  <!-- frame -->
  <g filter="url(#grain-a)">
    <rect x="54" y="34" width="132" height="128" rx="3" fill="${GOLD_D}"/>
    <rect x="57" y="37" width="126" height="122" rx="2" fill="${GOLD}"/>
  </g>
  ${[[57, 37], [183, 37], [57, 159], [183, 159]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${GOLD_L}"/><circle cx="${x}" cy="${y}" r="3.2" fill="${GOLD_D}"/>`).join("")}
  ${beads.join("")}
  <rect x="72" y="52" width="96" height="92" fill="${GOLD_D}"/>
  <!-- the original: a warm, painterly scene -->
  <g filter="url(#grain-a)">
    <rect x="74" y="54" width="92" height="88" fill="${CREAM}"/>
    <circle cx="140" cy="80" r="16" fill="${GOLD_L}"/>
    <path d="M74 118 C92 100 108 104 122 112 C136 96 152 98 166 108 V142 H74 Z" fill="#2E3B33"/>
    <path d="M74 128 C96 118 118 122 140 130 C150 126 158 126 166 128 V142 H74 Z" fill="${INK}"/>
  </g>
  <path d="M84 70 C96 64 108 66 118 72" stroke="${GOLD}" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
  <!-- palette resting against the easel -->
  <g transform="rotate(-18 76 204)">
    <path d="M40 204 C40 186 62 176 86 180 C108 184 116 198 106 208 C100 214 92 208 86 214 C80 222 88 228 76 230 C54 232 40 220 40 204 Z" fill="${WOOD}"/>
    <circle cx="68" cy="214" r="5" fill="#FCFAF7"/>
    ${[[54, 198, "#C4202E"], [66, 190, GOLD_L], [82, 190, "#2F5C8A"], [96, 198, "#2E6B3F"], [52, 212, "#F3F0E8"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${c}"/>`).join("")}
  </g>
  <!-- brush -->
  <g transform="rotate(32 190 200)">
    <rect x="186" y="168" width="5" height="44" rx="2.5" fill="${INK}"/>
    <rect x="185.5" y="160" width="6" height="9" fill="${GOLD}"/>
    <path d="M185.5 160 C185.5 150 188.5 144 188.5 140 C188.5 144 191.5 150 191.5 160 Z" fill="#C4202E"/>
  </g>`;
  return svg("Atelier: an original painting in an ornate gold frame on an easel", body, grain("grain-a", 0.14));
};

/* ------------------------------------------------------------- Madhubani */
const madhubani = () => {
  const RED = "#B23A22", GREEN = "#2F6B52", INK = "#3A1A12", CREAM = "#F6E3C2", SAFFRON = "#E39B2D", YELLOW = "#F2C14E";

  // One fish facing right, centred on (0,0), ~160 long.
  const fishBody = "M-66 0 C-46 -30 28 -36 56 -9 C63 -4 65 4 56 9 C28 36 -46 30 -66 0 Z";
  const fish = (id, bodyFill) => {
    const scales = [];
    for (let row = -2; row <= 2; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        const x = -6 + col * 8 + (row % 2 ? 4 : 0);
        const y = row * 8;
        scales.push(`<path d="M${x - 4} ${y} A4 4 0 0 1 ${x + 4} ${y}" stroke="${INK}" stroke-width="1.2"/>`);
      }
    }
    const hatch = [];
    for (let k = -50; k <= 0; k += 5) hatch.push(`<path d="M${k} -30 L${k + 22} 30 M${k + 22} -30 L${k} 30" stroke="${GREEN}" stroke-width="1"/>`);
    return `
    <clipPath id="${id}"><path d="${fishBody}"/></clipPath>
    <path d="M-62 0 L-90 -24 C-82 -8 -82 8 -90 24 Z" fill="${GREEN}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    ${[-14, -6, 2, 10, 18].map((y) => `<path d="M-66 0 L-84 ${y * 1.05}" stroke="${YELLOW}" stroke-width="1.2"/>`).join("")}
    <path d="M-8 -26 C0 -40 16 -40 22 -28 Z" fill="${SAFFRON}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-8 26 C0 38 14 38 20 28 Z" fill="${SAFFRON}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="${fishBody}" fill="${bodyFill}"/>
    <g clip-path="url(#${id})">
      <rect x="-66" y="-40" width="18" height="80" fill="${RED}"/>
      ${[-62, -56, -50].map((x) => `<path d="M${x} -40 V40" stroke="${YELLOW}" stroke-width="1.6"/>`).join("")}
      <g>${hatch.join("")}</g>
      ${scales.join("")}
      <rect x="28" y="-40" width="40" height="80" fill="${CREAM}"/>
    </g>
    ${[-48, -46, -12, -10, 26, 28].map((x) => `<path d="M${x} -40 V40" stroke="${INK}" stroke-width="1.4" clip-path="url(#${id})"/>`).join("")}
    <path d="M28 -22 C36 -10 36 10 28 22" stroke="${RED}" stroke-width="2.2" fill="none"/>
    <circle cx="44" cy="-6" r="7.5" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
    <circle cx="45.5" cy="-6" r="3.8" fill="${INK}"/>
    <path d="M58 4 q-4 3 -9 3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="${fishBody}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  };

  // Folk border ring: sawtooth triangles between two circles.
  const teeth = [];
  const n = 36;
  for (let i = 0; i < n; i += 1) {
    const a0 = (i / n) * 360, a1 = ((i + 1) / n) * 360, am = (a0 + a1) / 2;
    const [x0, y0] = pt(120, 120, 100, a0), [x1, y1] = pt(120, 120, 100, a1), [xm, ym] = pt(120, 120, 110, am);
    teeth.push(`<path d="M${x0} ${y0} L${xm} ${ym} L${x1} ${y1} Z" fill="${i % 2 ? GREEN : RED}"/>`);
  }
  const body = `
  <circle cx="120" cy="120" r="113" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/>
  ${teeth.join("\n  ")}
  <circle cx="120" cy="120" r="100" fill="#FBEFD9" stroke="${INK}" stroke-width="2"/>
  <circle cx="120" cy="120" r="94" stroke="${RED}" stroke-width="1.4" stroke-dasharray="1 4" stroke-linecap="round"/>
  <g transform="translate(124 88) scale(0.86)">${fish("fish-a", "#F3D59A")}</g>
  <g transform="translate(116 152) scale(-0.86 0.86)">${fish("fish-b", "#F3D59A")}</g>`;
  return svg("Madhubani art: a pair of patterned fish inside a folk-art border", body);
};

/* -------------------------------------------------------------- Abstract */
const abstract = () => {
  const NAVY = "#2A364A", BLUE = "#5A6C8A", SKY = "#A8BCD4", GOLD = "#D9A441", OCHRE = "#B8742A", PALE = "#E6EDF5";
  // Palette-knife stroke: wavy edges, a thick paint ridge where the knife
  // stopped (right), and a broken dry-drag tail where it started (left).
  const swipe = (x, y, w, h, angle, fill, streak, seed) => {
    const steps = 14;
    const top = [], bottom = [];
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = x + 22 + t * (w - 22);
      const swell = 0.75 + 0.25 * Math.sin(t * Math.PI); // fuller mid-stroke
      top.push([r2(px), r2(y + h / 2 - (h / 2) * swell + Math.sin(t * 9 + seed) * 1.6)]);
      bottom.push([r2(px), r2(y + h / 2 + (h / 2) * swell + Math.sin(t * 7 + seed * 2) * 1.6)]);
    }
    const [ex, ety] = top[steps], [, eby] = bottom[steps];
    const main = `M${top.map((p) => p.join(" ")).join(" L")} C${r2(ex + h * 0.55)} ${r2(ety)} ${r2(ex + h * 0.55)} ${r2(eby)} ${ex} ${eby} L${bottom.slice().reverse().map((p) => p.join(" ")).join(" L")} Z`;
    // Dry-drag tail: separate strands of varying length.
    const strands = [0.14, 0.26, 0.37, 0.5, 0.61, 0.73, 0.85].map((f, i) => {
      const len = 4 + ((i * 11 + seed * 7) % 17);
      const sy = r2(y + h * f);
      return `<path d="M${x + 30} ${sy} H${x + 24 - len}" stroke="${fill}" stroke-width="${r2(h * 0.075)}" stroke-linecap="round" opacity="${i % 3 ? 1 : 0.7}"/>`;
    }).join("");
    const ridge = `<path d="M${ex} ${ety} C${r2(ex + h * 0.55)} ${r2(ety)} ${r2(ex + h * 0.55)} ${r2(eby)} ${ex} ${eby}" stroke="${streak}" stroke-width="1.6" opacity="0.7"/>`;
    const streaks = [0.3, 0.55, 0.78].map((f, i) =>
      `<path d="M${x + 18 + i * 10} ${r2(y + h * f)} C${r2(x + w * 0.45)} ${r2(y + h * f - 2)} ${r2(x + w * 0.7)} ${r2(y + h * f + 2)} ${r2(x + w - 18 - i * 16)} ${r2(y + h * f)}" stroke="${streak}" stroke-width="${1.4 - i * 0.3}" stroke-linecap="round" opacity="0.5"/>`
    ).join("");
    return `
  <g transform="rotate(${angle} ${x + w / 2} ${y + h / 2})">
    ${strands}
    <path d="${main}" fill="${fill}"/>
    ${streaks}
    ${ridge}
  </g>`;
  };
  const splatter = [
    [52, 58, 3.2], [62, 48, 1.8], [182, 186, 2.6], [194, 176, 1.6], [172, 196, 1.4], [44, 176, 2.2], [200, 62, 2.4], [208, 74, 1.4],
  ].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 === 0 ? GOLD : NAVY}"/>`).join("");
  const body = `
  <g filter="url(#grain-ab)">
    <circle cx="150" cy="96" r="44" fill="${PALE}"/>
    ${swipe(36, 70, 156, 36, -16, NAVY, SKY, 1)}
    ${swipe(60, 108, 140, 30, -8, BLUE, PALE, 2)}
    ${swipe(30, 140, 126, 28, -22, GOLD, "#F6D58C", 3)}
    ${swipe(98, 164, 108, 20, -4, SKY, "#FFFFFF", 4)}
    <path d="M150 52 A44 44 0 0 1 194 96" stroke="${OCHRE}" stroke-width="6" stroke-linecap="round"/>
  </g>
  <path d="M30 210 C70 196 90 222 130 206 C160 194 180 214 214 200" stroke="${NAVY}" stroke-width="1.6" stroke-linecap="round"/>
  ${splatter}`;
  return svg("Abstract art: palette-knife swipes in blue and gold", body, grain("grain-ab", 0.16));
};

const files = {
  "atelier-collection-vector.svg": atelier(),
  "madhubani-collection-vector.svg": madhubani(),
  "abstract-collection-vector.svg": abstract(),
  "tanjore-collection-vector.svg": tanjore(),
  "modern-contemporary-collection-vector.svg": modern(),
  "monochrome-collection-vector.svg": monochrome(),
  "minimal-aesthetic-collection-vector.svg": minimal(),
};
for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(out, name), content);
  console.log(name, content.length, "bytes");
}
