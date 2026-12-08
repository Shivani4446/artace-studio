// Generates the country landing page art into artace-studio/public/country:
//   flags/<code>.svg      national flags, drawn to their official layouts
//   landmarks/<code>.svg  a poster-style landmark scene per country
// Usage (from artace-studio/): node scripts/generate-country-art.mjs public
import fs from "node:fs";
import path from "node:path";

const out = path.join(process.argv[2] || "public", "country");
const r2 = (n) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------- helpers */

// n-pointed star centred at (cx, cy), first point straight up.
const star = (cx, cy, outer, inner, n = 5) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    pts.push(`${r2(cx + r * Math.cos(a))},${r2(cy + r * Math.sin(a))}`);
  }
  return pts.join(" ");
};

// Point on a quadratic Bezier.
const quad = (p0, c, p1, t) => [
  (1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * c[0] + t ** 2 * p1[0],
  (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * c[1] + t ** 2 * p1[1],
];

const grain = (id, amount = 0.14) => `
    <filter id="${id}" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="11" result="noise"/>
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${amount} 0" result="dots"/>
      <feComposite in="dots" in2="SourceGraphic" operator="in" result="grain"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge>
    </filter>`;

const skyGradient = (id, top, bottom) => `
    <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/>
      <stop offset="1" stop-color="${bottom}"/>
    </linearGradient>`;

const poster = (title, defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500" fill="none" role="img" aria-label="${title}">
  <title>${title}</title>
  <defs>${defs}
  </defs>
${body}
</svg>
`;

const flagSvg = (title, w, h, body, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">
  <title>${title}</title>${defs ? `\n  <defs>${defs}</defs>` : ""}
${body}
</svg>
`;

// Horizontal water ripples: short light strokes scattered over a band.
const ripples = (y0, y1, color, opacity, seed = 1) => {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const lines = [];
  for (let y = y0 + 8; y < y1; y += 9) {
    const count = 2 + Math.floor(rnd() * 3);
    for (let i = 0; i < count; i++) {
      const x = rnd() * 380;
      const w = 14 + rnd() * 46;
      lines.push(`<line x1="${r2(x)}" y1="${y}" x2="${r2(x + w)}" y2="${y}" stroke="${color}" stroke-width="1.6" stroke-linecap="round" opacity="${opacity}"/>`);
    }
  }
  return lines.join("\n    ");
};

/* --------------------------------------------------------------- flags */

// Union Jack in a 60x30 box (the standard construction: saltires counter-
// changed, St George's cross on top). `p` prefixes the clip ids.
const unionJack = (p) => `
  <clipPath id="${p}-s"><path d="M0,0 v30 h60 v-30 z"/></clipPath>
  <clipPath id="${p}-t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath>`;
const unionJackBody = (p) => `
  <g clip-path="url(#${p}-s)">
    <path d="M0,0 v30 h60 v-30 z" fill="#012169"/>
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>
    <path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#${p}-t)" stroke="#C8102E" stroke-width="4"/>
    <path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/>
    <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/>
  </g>`;

const flags = {
  uk: () => flagSvg("Flag of the United Kingdom", 60, 30, unionJackBody("uk"), unionJack("uk")),

  ie: () =>
    flagSvg(
      "Flag of Ireland",
      60,
      30,
      `  <rect width="20" height="30" fill="#169B62"/>
  <rect x="20" width="20" height="30" fill="#FFFFFF"/>
  <rect x="40" width="20" height="30" fill="#FF883E"/>`
    ),

  ae: () =>
    flagSvg(
      "Flag of the United Arab Emirates",
      60,
      30,
      `  <rect width="60" height="10" fill="#00732F"/>
  <rect y="10" width="60" height="10" fill="#FFFFFF"/>
  <rect y="20" width="60" height="10" fill="#000000"/>
  <rect width="15" height="30" fill="#FF0000"/>`
    ),

  // Official proportions (19:10): 13 stripes, canton 2/5 of the length
  // over 7 stripes, 50 stars in 9 alternating rows of 6 and 5.
  us: () => {
    const W = 7410, H = 3900, stripe = 300, cw = 2964, ch = 2100;
    const stripes = [];
    for (let i = 0; i < 13; i += 2) stripes.push(`<rect y="${i * stripe}" width="${W}" height="${stripe}" fill="#B22234"/>`);
    const stars = [];
    for (let row = 0; row < 9; row++) {
      const y = 210 + row * 210;
      const count = row % 2 === 0 ? 6 : 5;
      for (let i = 0; i < count; i++) {
        const x = row % 2 === 0 ? 247 + i * 494 : 494 + i * 494;
        stars.push(`<polygon points="${star(x, y, 154, 154 * 0.382)}" fill="#FFFFFF"/>`);
      }
    }
    return flagSvg(
      "Flag of the United States",
      W,
      H,
      `  <rect width="${W}" height="${H}" fill="#FFFFFF"/>
  ${stripes.join("\n  ")}
  <rect width="${cw}" height="${ch}" fill="#3C3B6E"/>
  ${stars.join("\n  ")}`
    );
  },

  // Blue ensign: Union Jack canton, seven-pointed Commonwealth Star, and the
  // Southern Cross (four seven-pointed stars and a small five-pointed one).
  au: () => {
    const s = 60 / 10080;
    const seven = (x, y, r) => `<polygon points="${star(x * s, y * s, r * s, r * s * 0.4375, 7)}" fill="#FFFFFF"/>`;
    return flagSvg(
      "Flag of Australia",
      60,
      30,
      `  <rect width="60" height="30" fill="#012169"/>
  <svg width="30" height="15" viewBox="0 0 60 30">${unionJackBody("au")}</svg>
  ${seven(2520, 3780, 1080)}
  ${seven(7560, 4200, 480)}
  ${seven(6300, 2205, 480)}
  ${seven(7560, 840, 480)}
  ${seven(8680, 1869, 480)}
  <polygon points="${star(8064 * s, 2730 * s, 288 * s, 288 * s * 0.4)}" fill="#FFFFFF"/>`,
      unionJack("au")
    );
  },

  // Blue ensign with the Southern Cross as four red stars edged in white.
  nz: () => {
    const red = (x, y, r) =>
      `<polygon points="${star(x, y, r + 0.55, (r + 0.55) * 0.382)}" fill="#FFFFFF"/>
  <polygon points="${star(x, y, r, r * 0.382)}" fill="#C8102E"/>`;
    return flagSvg(
      "Flag of New Zealand",
      60,
      30,
      `  <rect width="60" height="30" fill="#012169"/>
  <svg width="30" height="15" viewBox="0 0 60 30">${unionJackBody("nz")}</svg>
  ${red(45, 24.2, 2.6)}
  ${red(39.3, 13.8, 2.2)}
  ${red(45, 5.9, 2.2)}
  ${red(50.4, 11.2, 1.85)}`,
      unionJack("nz")
    );
  },
};

/* ----------------------------------------------------------- landmarks */

// United States: the Golden Gate Bridge at sunset, fog drifting in.
const goldenGate = () => {
  const ORANGE = "#C0392B", ORANGE_D = "#8E2A20";
  const deckY = 318;
  const towers = [112, 300];
  const top = 118;

  const towerSvg = (x) => {
    const legW = 10, gap = 20;
    const l = x - gap / 2 - legW, r = x + gap / 2;
    const portals = [150, 196, 242, 288].map(
      (y) => `<rect x="${l}" y="${y}" width="${gap + legW * 2}" height="6" fill="${ORANGE}"/>`
    );
    return `<g>
      <rect x="${l}" y="${top}" width="${legW}" height="${372 - top}" fill="${ORANGE}"/>
      <rect x="${r}" y="${top}" width="${legW}" height="${372 - top}" fill="${ORANGE}"/>
      <rect x="${r + legW - 3}" y="${top}" width="3" height="${372 - top}" fill="${ORANGE_D}" opacity="0.7"/>
      <rect x="${l - 2}" y="${top - 6}" width="${gap + legW * 2 + 4}" height="8" fill="${ORANGE_D}"/>
      ${portals.join("\n      ")}
      <rect x="${l - 6}" y="360" width="${gap + legW * 2 + 12}" height="18" fill="#7A6A5E"/>
    </g>`;
  };

  // Main span cable and its vertical suspenders.
  const p0 = [towers[0], top + 2], p1 = [towers[1], top + 2];
  const c = [(p0[0] + p1[0]) / 2, 2 * (deckY - 14) - (top + 2)];
  const hangers = [];
  for (let x = towers[0] + 10; x < towers[1] - 6; x += 9) {
    const t = (x - p0[0]) / (p1[0] - p0[0]);
    const [, y] = quad(p0, c, p1, t);
    hangers.push(`<line x1="${x}" y1="${r2(y)}" x2="${x}" y2="${deckY}" stroke="${ORANGE}" stroke-width="1.1"/>`);
  }
  // Side spans.
  const sides = [
    [[-12, deckY - 4], [70, deckY - 10], [towers[0], top + 2]],
    [[towers[1], top + 2], [342, deckY - 10], [412, deckY - 4]],
  ];
  for (const [a, cc, b] of sides) {
    for (let t = 0.12; t < 0.95; t += 0.09) {
      const [x, y] = quad(a, cc, b, t);
      if (y < deckY - 2) hangers.push(`<line x1="${r2(x)}" y1="${r2(y)}" x2="${r2(x)}" y2="${deckY}" stroke="${ORANGE}" stroke-width="1.1"/>`);
    }
  }

  const defs = skyGradient("gg-sky", "#E9B48E", "#F7E3C9") + grain("gg-grain");
  const body = `  <g filter="url(#gg-grain)">
    <rect width="400" height="500" fill="url(#gg-sky)"/>
    <circle cx="292" cy="196" r="58" fill="#FBEBD3" opacity="0.9"/>
    <path d="M0 316 C50 262 118 250 176 284 S286 300 400 276 V340 H0 Z" fill="#C98A68"/>
    <path d="M0 330 C36 298 92 292 140 318 L150 340 H0 Z" fill="#AD6E50"/>
    <rect y="338" width="400" height="162" fill="#2F4C66"/>
    ${ripples(340, 500, "#F3CFA8", 0.35, 3)}
    <path d="M-10 300 Q40 286 92 296 Q130 302 170 294 Q120 316 40 314 Z" fill="#FFFFFF" opacity="0.55"/>
    ${hangers.join("\n    ")}
    <path d="M${p0[0]} ${p0[1]} Q${c[0]} ${c[1]} ${p1[0]} ${p1[1]}" stroke="${ORANGE}" stroke-width="3"/>
    ${sides.map(([a, cc, b]) => `<path d="M${a[0]} ${a[1]} Q${cc[0]} ${cc[1]} ${b[0]} ${b[1]}" stroke="${ORANGE}" stroke-width="3"/>`).join("\n    ")}
    ${towers.map(towerSvg).join("\n    ")}
    <rect x="-10" y="${deckY}" width="420" height="9" fill="${ORANGE}"/>
    <rect x="-10" y="${deckY + 9}" width="420" height="4" fill="${ORANGE_D}"/>
    <path d="M230 306 Q280 294 330 304 Q370 312 410 302 V320 Q360 326 300 320 Q260 318 230 306 Z" fill="#FFFFFF" opacity="0.45"/>
    <rect y="378" width="400" height="3" fill="#C0392B" opacity="0.18"/>
  </g>`;
  return poster("Golden Gate Bridge, San Francisco, at sunset", defs, body);
};

// United Kingdom: Elizabeth Tower (Big Ben) and the Palace of Westminster.
const bigBen = () => {
  const STONE = "#CDAE7C", STONE_D = "#A8895A", STONE_L = "#E2C99C";
  const cx = 214;
  const shaftL = cx - 30, shaftR = cx + 30;

  const panels = [];
  for (let x = shaftL + 8; x < shaftR - 4; x += 9) {
    panels.push(`<line x1="${x}" y1="262" x2="${x}" y2="440" stroke="${STONE_D}" stroke-width="1.2" opacity="0.7"/>`);
  }
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const x1 = cx + 21 * Math.sin(a), y1 = 214 - 21 * Math.cos(a);
    const x2 = cx + 25 * Math.sin(a), y2 = 214 - 25 * Math.cos(a);
    ticks.push(`<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="#3B3328" stroke-width="1.6"/>`);
  }
  // Westminster roofline: crenellations and pinnacles.
  const pal = [];
  for (let x = 4; x < shaftL - 6; x += 16) {
    pal.push(`<polygon points="${x},372 ${x + 3},356 ${x + 6},372" fill="${STONE_D}"/>`);
    pal.push(`<rect x="${x + 4}" y="388" width="4" height="22" rx="2" fill="#8C7350" opacity="0.6"/>`);
  }
  const palR = [];
  for (let x = shaftR + 10; x < 396; x += 16) {
    palR.push(`<polygon points="${x},392 ${x + 3},378 ${x + 6},392" fill="${STONE_D}"/>`);
    palR.push(`<rect x="${x + 4}" y="404" width="4" height="18" rx="2" fill="#8C7350" opacity="0.6"/>`);
  }
  const birds = [[78, 120], [96, 108], [112, 126], [300, 96]].map(
    ([x, y]) => `<path d="M${x - 6} ${y - 2} Q${x - 3} ${y - 5} ${x} ${y} Q${x + 3} ${y - 5} ${x + 6} ${y - 2}" stroke="#5B5A62" stroke-width="1.4" fill="none"/>`
  );

  const defs = skyGradient("bb-sky", "#C4CEDA", "#F1E3CC") + grain("bb-grain");
  const body = `  <g filter="url(#bb-grain)">
    <rect width="400" height="500" fill="url(#bb-sky)"/>
    <circle cx="96" cy="196" r="42" fill="#F8EAD2" opacity="0.85"/>
    ${birds.join("\n    ")}
    <rect x="0" y="372" width="${shaftL - 2}" height="88" fill="${STONE}"/>
    <rect x="0" y="372" width="${shaftL - 2}" height="6" fill="${STONE_D}"/>
    ${pal.join("\n    ")}
    <rect x="${shaftR + 2}" y="392" width="${400 - shaftR}" height="68" fill="${STONE}"/>
    ${palR.join("\n    ")}
    <rect x="${shaftL}" y="250" width="60" height="210" fill="${STONE}"/>
    <rect x="${shaftR - 16}" y="250" width="16" height="210" fill="${STONE_D}" opacity="0.55"/>
    ${panels.join("\n    ")}
    <rect x="${cx - 38}" y="176" width="76" height="80" fill="${STONE_L}"/>
    <rect x="${cx + 14}" y="176" width="24" height="80" fill="${STONE_D}" opacity="0.45"/>
    <circle cx="${cx}" cy="214" r="30" fill="#C9A24A"/>
    <circle cx="${cx}" cy="214" r="27" fill="#F4EBD8"/>
    ${ticks.join("\n    ")}
    <line x1="${cx}" y1="214" x2="${cx - 10}" y2="204" stroke="#2E2820" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="${cx}" y1="214" x2="${cx + 12}" y2="200" stroke="#2E2820" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="${cx}" cy="214" r="2" fill="#2E2820"/>
    <polygon points="${cx - 38},176 ${cx - 34},150 ${cx - 30},176" fill="${STONE_D}"/>
    <polygon points="${cx + 30},176 ${cx + 34},150 ${cx + 38},176" fill="${STONE_D}"/>
    <rect x="${cx - 32}" y="138" width="64" height="40" fill="${STONE}"/>
    <path d="M${cx - 22} 176 V156 Q${cx - 17} 148 ${cx - 12} 156 V176 Z M${cx - 5} 176 V156 Q${cx} 148 ${cx + 5} 156 V176 Z M${cx + 12} 176 V156 Q${cx + 17} 148 ${cx + 22} 156 V176 Z" fill="#5B4A34"/>
    <polygon points="${cx - 36},140 ${cx},66 ${cx + 36},140" fill="#3F4A57"/>
    <polygon points="${cx},66 ${cx + 36},140 ${cx + 12},140" fill="#2C3540"/>
    <polygon points="${cx - 38},142 ${cx - 34},118 ${cx - 30},142" fill="${STONE_D}"/>
    <polygon points="${cx + 30},142 ${cx + 34},118 ${cx + 38},142" fill="${STONE_D}"/>
    <rect x="${cx - 7}" y="88" width="14" height="22" fill="#C9A24A" opacity="0.9"/>
    <line x1="${cx}" y1="66" x2="${cx}" y2="30" stroke="#3F4A57" stroke-width="3"/>
    <circle cx="${cx}" cy="40" r="3.4" fill="#C9A24A"/>
    <rect y="458" width="400" height="42" fill="#566C80"/>
    ${ripples(458, 500, "#F1E3CC", 0.4, 5)}
  </g>`;
  return poster("Elizabeth Tower (Big Ben) and the Palace of Westminster, London", defs, body);
};

// Ireland: the Ha'penny Bridge over the Liffey, Georgian quays behind.
const hapennyBridge = () => {
  const IRON = "#F4F1EA", IRON_D = "#C9C4B8";
  const facades = [
    ["#C9785D", 0, 214, 52], ["#E2C38A", 52, 230, 46], ["#7E9C8B", 98, 206, 50], ["#D9A48A", 148, 222, 44],
    ["#8A6F8F", 192, 212, 48], ["#E8D4A8", 240, 226, 42], ["#B45F4C", 282, 204, 52], ["#93A6B2", 334, 218, 66],
  ];
  const buildings = facades.map(([color, x, y, w]) => {
    const wins = [];
    for (let row = y + 16; row < 346; row += 22) {
      for (let col = x + 8; col < x + w - 8; col += 13) {
        wins.push(`<rect x="${col}" y="${row}" width="7" height="12" fill="#3E3A3A" opacity="0.55"/>`);
      }
    }
    return `<rect x="${x}" y="${y}" width="${w}" height="${360 - y}" fill="${color}"/>
    <rect x="${x}" y="${y}" width="${w}" height="4" fill="#000" opacity="0.12"/>
    ${wins.join("\n    ")}`;
  });

  const deckTop = [[22, 316], [200, 262], [378, 316]];
  const deckBot = [[22, 332], [200, 280], [378, 332]];
  const rib = [[34, 378], [200, 300], [366, 378]];
  const balusters = [];
  for (let t = 0.03; t < 0.98; t += 0.024) {
    const [x1, y1] = quad(deckTop[0], deckTop[1], deckTop[2], t);
    const [x2, y2] = quad(deckBot[0], deckBot[1], deckBot[2], t);
    balusters.push(`<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${IRON}" stroke-width="1.3"/>`);
  }
  // Spandrel rings between the deck and the arch rib, shrinking to the crown.
  const rings = [];
  for (let t = 0.1; t < 0.92; t += 0.08) {
    const [x, yd] = quad(deckBot[0], deckBot[1], deckBot[2], t);
    const [, yr] = quad(rib[0], rib[1], rib[2], (x - rib[0][0]) / (rib[2][0] - rib[0][0]));
    const r = (yr - yd) / 2 - 2;
    if (r > 2) rings.push(`<circle cx="${r2(x)}" cy="${r2((yd + yr) / 2)}" r="${r2(r)}" stroke="${IRON}" stroke-width="1.6" fill="none"/>`);
  }
  const lampArch = (x, yBase, h) => `<path d="M${x - 16} ${yBase} Q${x} ${yBase - h * 2} ${x + 16} ${yBase}" stroke="${IRON}" stroke-width="2.4" fill="none"/>
    <line x1="${x}" y1="${yBase - h}" x2="${x}" y2="${yBase - h + 8}" stroke="${IRON}" stroke-width="1.4"/>
    <circle cx="${x}" cy="${yBase - h + 12}" r="5" fill="#F6D68A"/>
    <circle cx="${x}" cy="${yBase - h + 12}" r="10" fill="#F6D68A" opacity="0.25"/>`;
  const bridge = `<path d="M${deckTop[0].join(" ")} Q${deckTop[1].join(" ")} ${deckTop[2].join(" ")}" stroke="${IRON}" stroke-width="3" fill="none"/>
    ${balusters.join("\n    ")}
    <path d="M${deckBot[0].join(" ")} Q${deckBot[1].join(" ")} ${deckBot[2].join(" ")}" stroke="${IRON}" stroke-width="4" fill="none"/>
    ${rings.join("\n    ")}
    <path d="M${rib[0].join(" ")} Q${rib[1].join(" ")} ${rib[2].join(" ")}" stroke="${IRON}" stroke-width="5" fill="none"/>
    <path d="M${rib[0][0]} ${rib[0][1] + 6} Q${rib[1][0]} ${rib[1][1] + 6} ${rib[2][0]} ${rib[2][1] + 6}" stroke="${IRON_D}" stroke-width="2" fill="none"/>
    ${lampArch(200, 263, 26)}
    ${lampArch(70, 299, 22)}
    ${lampArch(330, 299, 22)}`;

  const defs = skyGradient("hb-sky", "#C9D9D2", "#F2E8D6") + grain("hb-grain");
  const body = `  <g filter="url(#hb-grain)">
    <rect width="400" height="500" fill="url(#hb-sky)"/>
    <path d="M40 110 Q70 92 104 104 Q128 90 156 106 Q170 120 140 124 H50 Q28 122 40 110 Z" fill="#FFFFFF" opacity="0.7"/>
    <path d="M250 70 Q276 56 300 66 Q322 54 344 70 Q356 84 330 86 H262 Q240 84 250 70 Z" fill="#FFFFFF" opacity="0.6"/>
    ${buildings.join("\n    ")}
    <rect y="346" width="400" height="16" fill="#8F8676"/>
    <rect y="360" width="400" height="140" fill="#4C6A69"/>
    ${ripples(362, 500, "#F2E8D6", 0.28, 9)}
    <path d="M${rib[0][0]} ${720 - rib[0][1]} Q${rib[1][0]} ${720 - rib[1][1]} ${rib[2][0]} ${720 - rib[2][1]}" stroke="${IRON}" stroke-width="5" fill="none" opacity="0.18"/>
    <rect x="0" y="318" width="34" height="62" fill="#9A8F7E"/>
    <rect x="366" y="318" width="34" height="62" fill="#9A8F7E"/>
    ${bridge}
  </g>`;
  return poster("Ha'penny Bridge over the River Liffey, Dublin", defs, body);
};

// New Zealand: Mitre Peak rising from Milford Sound, a silver fern in front.
const mitrePeak = () => {
  const frondStem = [[396, 498], [330, 360], [236, 392]];
  const leaves = [];
  for (let t = 0.06; t < 0.97; t += 0.045) {
    const [x, y] = quad(frondStem[0], frondStem[1], frondStem[2], t);
    const [x2, y2] = quad(frondStem[0], frondStem[1], frondStem[2], t + 0.01);
    const ang = Math.atan2(y2 - y, x2 - x);
    const len = 30 * (1 - t) + 6;
    for (const side of [1, -1]) {
      const a = ang + side * 1.15;
      const ex = x + len * Math.cos(a), ey = y + len * Math.sin(a);
      const mx = (x + ex) / 2 + side * 3 * Math.cos(ang), my = (y + ey) / 2 + side * 3 * Math.sin(ang);
      leaves.push(`<path d="M${r2(x)} ${r2(y)} Q${r2(mx)} ${r2(my)} ${r2(ex)} ${r2(ey)}" stroke="${side > 0 ? "#3F6E50" : "#5E8F6B"}" stroke-width="${r2(Math.max(2, 5.5 * (1 - t)))}" stroke-linecap="round" fill="none"/>`);
    }
  }
  const peaks = `<path d="M0 250 L46 214 L88 236 L128 196 L150 360 H0 Z" fill="#8FA9B2"/>
    <path d="M250 360 L286 210 L318 232 L352 186 L400 226 V360 Z" fill="#7D97A1"/>
    <path d="M92 360 L168 128 L186 96 L200 132 L258 360 Z" fill="#4D6470"/>
    <path d="M92 360 L168 128 L186 96 L176 160 L150 360 Z" fill="#6E8792"/>
    <path d="M176 112 L186 96 L194 118 L186 114 Z" fill="#EEF2F0"/>
    <path d="M232 360 L300 250 L340 280 L380 252 L400 268 V360 Z" fill="#3E5560"/>`;

  const defs = skyGradient("mp-sky", "#B7D3DC", "#EEF1E6") + grain("mp-grain");
  const body = `  <g filter="url(#mp-grain)">
    <rect width="400" height="500" fill="url(#mp-sky)"/>
    <path d="M30 150 Q90 132 150 148 Q200 138 250 150 Q200 162 150 158 Q90 166 30 150 Z" fill="#FFFFFF" opacity="0.7"/>
    <path d="M240 112 Q290 98 350 110 Q300 122 240 112 Z" fill="#FFFFFF" opacity="0.55"/>
    ${peaks}
    <path d="M0 300 Q120 286 260 300 Q340 306 400 296 V312 Q300 318 200 310 Q90 304 0 314 Z" fill="#FFFFFF" opacity="0.5"/>
    <rect y="358" width="400" height="142" fill="#2E5260"/>
    <g transform="translate(0 716) scale(1 -1)" opacity="0.3">${peaks}</g>
    ${ripples(360, 500, "#EEF1E6", 0.3, 13)}
    ${leaves.join("\n    ")}
    <path d="M${frondStem[0].join(" ")} Q${frondStem[1].join(" ")} ${frondStem[2].join(" ")}" stroke="#E4ECE5" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>`;
  return poster("Mitre Peak and Milford Sound, New Zealand, with a silver fern", defs, body);
};

// Australia: the Sydney Opera House, Harbour Bridge behind, a harbour ferry.
const operaHouse = () => {
  const SHELL = "#F6F2EA", SHELL_D = "#DCD4C4";
  const archOuter = [[-30, 318], [104, 150], [238, 318]];
  const archInner = [[-14, 318], [104, 186], [222, 318]];
  const lattice = [];
  for (let t = 0.04; t < 0.97; t += 0.035) {
    const [x1, y1] = quad(archOuter[0], archOuter[1], archOuter[2], t);
    const [x2, y2] = quad(archInner[0], archInner[1], archInner[2], t + 0.0175);
    lattice.push(`<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="#7A7470" stroke-width="1.1"/>`);
  }
  const hangers = [];
  for (let x = 20; x < 196; x += 12) {
    const t = (x - archInner[0][0]) / (archInner[2][0] - archInner[0][0]);
    const [, y] = quad(archInner[0], archInner[1], archInner[2], t);
    if (y < 282) hangers.push(`<line x1="${x}" y1="${r2(y)}" x2="${x}" y2="286" stroke="#7A7470" stroke-width="1"/>`);
  }
  // A shell: base (x0..x1) on the podium, apex leaning left, curved back.
  const shell = (x0, x1, ax, ay) => {
    const base = 360;
    const ribs = [];
    for (let k = 1; k <= 4; k++) {
      const f = k / 5;
      ribs.push(`<path d="M${r2(x0 + (x1 - x0) * f)} ${base} Q${r2(ax + (x1 - ax) * 0.25)} ${r2(ay + (base - ay) * 0.45)} ${ax} ${ay}" stroke="${SHELL_D}" stroke-width="1" fill="none"/>`);
    }
    return `<path d="M${x0} ${base} Q${x0 + 6} ${r2(ay + (base - ay) * 0.35)} ${ax} ${ay} Q${r2(x1 - 4)} ${r2(ay + (base - ay) * 0.4)} ${x1} ${base} Z" fill="${SHELL}"/>
    ${ribs.join("\n    ")}
    <path d="M${ax} ${ay} Q${r2(x1 - 4)} ${r2(ay + (base - ay) * 0.4)} ${x1} ${base}" stroke="${SHELL_D}" stroke-width="2" fill="none"/>`;
  };

  const defs = skyGradient("oh-sky", "#F0C29C", "#F8E9D3") + grain("oh-grain");
  const body = `  <g filter="url(#oh-grain)">
    <rect width="400" height="500" fill="url(#oh-sky)"/>
    <circle cx="300" cy="170" r="50" fill="#FBEAD0" opacity="0.9"/>
    <path d="M0 300 Q100 290 200 298 T400 292 V330 H0 Z" fill="#A99C8C" opacity="0.6"/>
    <g opacity="0.85">
      <path d="M${archOuter[0].join(" ")} Q${archOuter[1].join(" ")} ${archOuter[2].join(" ")}" stroke="#6E6A68" stroke-width="3.5" fill="none"/>
      <path d="M${archInner[0].join(" ")} Q${archInner[1].join(" ")} ${archInner[2].join(" ")}" stroke="#6E6A68" stroke-width="3" fill="none"/>
      ${lattice.join("\n      ")}
      ${hangers.join("\n      ")}
      <rect x="-20" y="284" width="290" height="6" fill="#6E6A68"/>
      <rect x="222" y="256" width="18" height="62" fill="#B9A98F"/>
      <rect x="244" y="256" width="18" height="62" fill="#B9A98F"/>
    </g>
    <rect y="318" width="400" height="182" fill="#2F5D78"/>
    ${ripples(320, 500, "#F8E9D3", 0.32, 21)}
    <rect x="134" y="356" width="266" height="34" fill="#C99B76"/>
    <rect x="134" y="386" width="266" height="6" fill="#A97D5C"/>
    <path d="M168 360 L196 336 L236 360 Z M244 360 L268 330 L300 360 Z M318 360 L336 340 L360 360 Z" fill="#3A4A55"/>
    ${shell(160, 222, 186, 252)}
    ${shell(196, 262, 228, 238)}
    ${shell(236, 296, 262, 262)}
    ${shell(296, 340, 314, 286)}
    ${shell(322, 372, 342, 298)}
    ${shell(352, 396, 372, 314)}
    <g>
      <path d="M44 430 H120 L112 444 H52 Z" fill="#2E6E4A"/>
      <rect x="58" y="418" width="50" height="12" fill="#F3EBDA"/>
      <rect x="58" y="428" width="50" height="3" fill="#E8B83A"/>
      <rect x="74" y="410" width="18" height="8" fill="#2E6E4A"/>
    </g>
  </g>`;
  return poster("Sydney Opera House and Harbour Bridge, Australia", defs, body);
};

// UAE: the Burj Khalifa over the Dubai skyline, a dhow and a date palm.
const burjKhalifa = () => {
  const GLASS = "#A9BCC8", GLASS_L = "#D3DEE5", GLASS_D = "#7F96A4";
  const cx = 214;
  // [width, yBottom, yTop, xShift]: setbacks spiral by shifting each tier.
  const tiers = [
    [74, 430, 340, 0], [62, 340, 272, -4], [50, 272, 212, 3], [40, 212, 164, -3],
    [30, 164, 124, 2], [22, 124, 94, -2], [14, 94, 70, 1], [8, 70, 52, 0],
  ];
  const tierSvg = tiers.map(([w, yb, yt, dx]) => {
    const x = cx - w / 2 + dx;
    const fins = [];
    for (let fx = x + 6; fx < x + w - 3; fx += 6) fins.push(`<line x1="${fx}" y1="${yt + 2}" x2="${fx}" y2="${yb}" stroke="${GLASS_D}" stroke-width="0.8" opacity="0.6"/>`);
    return `<rect x="${x}" y="${yt}" width="${w}" height="${yb - yt}" fill="${GLASS}"/>
    <rect x="${x}" y="${yt}" width="${r2(w * 0.38)}" height="${yb - yt}" fill="${GLASS_L}"/>
    <rect x="${r2(x + w * 0.78)}" y="${yt}" width="${r2(w * 0.22)}" height="${yb - yt}" fill="${GLASS_D}"/>
    ${fins.join("\n    ")}`;
  });
  const skyline = [
    [20, 360, 26], [50, 338, 22], [76, 372, 30], [112, 326, 20], [136, 352, 24],
    [270, 342, 24], [298, 318, 20], [322, 356, 28], [354, 330, 22], [380, 362, 20],
  ].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${440 - y}" fill="#C9AE90"/>`);

  // Date palm: curved trunk and arching fronds.
  const fronds = [[-150, 46], [-115, 52], [-75, 50], [-30, 46], [10, 40], [-175, 34], [35, 30]].map(([deg, len]) => {
    const a = (deg * Math.PI) / 180;
    const x0 = 62, y0 = 330;
    const ex = x0 + len * Math.cos(a), ey = y0 + len * Math.sin(a) + 18;
    const mx = x0 + len * 0.55 * Math.cos(a), my = y0 + len * 0.55 * Math.sin(a) - 8;
    return `<path d="M${x0} ${y0} Q${r2(mx)} ${r2(my)} ${r2(ex)} ${r2(ey)}" stroke="#4F6B3A" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  });

  const defs = skyGradient("bk-sky", "#EEC79E", "#F8EBD8") + grain("bk-grain");
  const body = `  <g filter="url(#bk-grain)">
    <rect width="400" height="500" fill="url(#bk-sky)"/>
    <circle cx="310" cy="214" r="62" fill="#FBEACB" opacity="0.9"/>
    ${skyline.join("\n    ")}
    ${tierSvg.join("\n    ")}
    <line x1="${cx}" y1="52" x2="${cx}" y2="14" stroke="${GLASS_D}" stroke-width="3"/>
    <line x1="${cx}" y1="30" x2="${cx}" y2="14" stroke="#E7D3A8" stroke-width="1.4"/>
    <rect y="430" width="400" height="70" fill="#3E7C86"/>
    ${ripples(432, 500, "#F8EBD8", 0.32, 31)}
    <path d="M0 470 Q70 430 150 452 Q200 466 240 500 H0 Z" fill="#D9B27C"/>
    <path d="M0 488 Q60 462 130 478 Q170 488 190 500 H0 Z" fill="#C79A5F"/>
    <path d="M62 470 Q58 400 62 330" stroke="#7A5A3A" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${fronds.join("\n    ")}
    <g>
      <path d="M268 448 Q300 462 352 450 L346 440 H272 Z" fill="#8B5A35"/>
      <line x1="306" y1="440" x2="314" y2="378" stroke="#6E4528" stroke-width="2.4"/>
      <path d="M314 378 Q348 404 340 438 L284 438 Q298 408 314 378 Z" fill="#F3E6CC"/>
    </g>
  </g>`;
  return poster("Burj Khalifa over the Dubai skyline, United Arab Emirates", defs, body);
};

const landmarks = { us: goldenGate, uk: bigBen, ie: hapennyBridge, nz: mitrePeak, au: operaHouse, ae: burjKhalifa };

fs.mkdirSync(path.join(out, "flags"), { recursive: true });
fs.mkdirSync(path.join(out, "landmarks"), { recursive: true });
for (const [code, make] of Object.entries(flags)) fs.writeFileSync(path.join(out, "flags", `${code}.svg`), make());
for (const [code, make] of Object.entries(landmarks)) fs.writeFileSync(path.join(out, "landmarks", `${code}.svg`), make());
console.log("wrote", Object.keys(flags).length, "flags and", Object.keys(landmarks).length, "landmarks to", out);
