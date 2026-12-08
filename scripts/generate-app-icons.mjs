// Generates the PWA / home-screen icons from public/Artace-logo.svg into
// public/icons. The logo is a wide wordmark, so it's centred on a square
// dark tile; the maskable icon keeps it inside the 80% safe zone that
// Android crops to circles and squircles.
// Usage (from artace-studio/): node scripts/generate-app-icons.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const logo = fs.readFileSync(path.join(root, "public", "Artace-logo.svg"));
const outDir = path.join(root, "public", "icons");
const BG = "#1f1b16";

const icon = async (size, logoWidthRatio, file, radius = 0) => {
  const logoWidth = Math.round(size * logoWidthRatio);
  const art = await sharp(logo, { density: 1200 }).resize({ width: logoWidth }).png().toBuffer();
  const { height: logoHeight = 0 } = await sharp(art).metadata();
  const mask = radius
    ? Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#fff"/></svg>`)
    : null;
  let image = sharp({ create: { width: size, height: size, channels: 4, background: BG } }).composite([
    { input: art, left: Math.round((size - logoWidth) / 2), top: Math.round((size - logoHeight) / 2) },
  ]);
  if (mask) {
    image = sharp(await image.png().toBuffer()).composite([{ input: mask, blend: "dest-in" }]);
  }
  await image.png().toFile(path.join(outDir, file));
};

fs.mkdirSync(outDir, { recursive: true });
await icon(192, 0.62, "icon-192.png");
await icon(512, 0.62, "icon-512.png");
await icon(512, 0.5, "icon-maskable-512.png");
await icon(180, 0.62, "apple-touch-icon.png");
console.log("wrote icons to", outDir);
