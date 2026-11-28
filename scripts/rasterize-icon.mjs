/**
 * Rasteriza el icono de la app desde `design/zirkus-stunden/icono-svg.svg`.
 *
 *   node scripts/rasterize-icon.mjs
 *
 * Escribe los cuatro PNG de `public/` y deja `public/icon.svg` como copia del vector. La variante
 * *maskable* se escala para que la marca quepa en el círculo de zona segura (radio 40 % del lienzo)
 * y se centra sobre el mismo crema del resto del icono. Los márgenes que imprime sirven para
 * comprobar que la marca no queda tan chica que flote ni tan grande que el recorte del launcher la
 * toque.
 */
import sharp from "sharp";
import { readFile, writeFile, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const svgPath = join(root, "design/zirkus-stunden/icono-svg.svg");
const CREAM_HEX = "#f7f4ee";
const CREAM = { r: 0xf7, g: 0xf4, b: 0xee };
const SAFE_RADIUS = 0.4; // zona segura de los iconos maskable, en fracción del lienzo

const svg = await readFile(svgPath);

/** Caja de la tinta: píxeles del PNG que no son el crema del fondo. */
const inkBox = async (buffer) => {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const i = (y * info.width + x) * 4;
      const delta =
        Math.abs(data[i] - CREAM.r) + Math.abs(data[i + 1] - CREAM.g) + Math.abs(data[i + 2] - CREAM.b);
      if (delta <= 24) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  return { minX, minY, maxX, maxY, width: maxX - minX + 1, height: maxY - minY + 1, size: info.width };
};

const render = (size) =>
  sharp(svg, { density: 384 })
    .resize(size, size, { fit: "contain", background: CREAM_HEX })
    .flatten({ background: CREAM_HEX })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();

const base = await render(512);
const box = await inkBox(base);
const halfDiagonal = Math.hypot(box.width / 2, box.height / 2);
const safeRadius = SAFE_RADIUS * 512;
// 98 % del radio seguro: la marca crece hasta el límite sin que el recorte circular la toque.
const maskableSize = Math.round((512 * (0.98 * safeRadius)) / halfDiagonal);

const report = { base: { ink: `${box.width}x${box.height}`, halfDiagonal: Math.round(halfDiagonal) } };

for (const [file, size] of [
  ["icon-512.png", 512],
  ["icon-192.png", 192],
  ["apple-touch-icon.png", 180],
]) {
  const buffer = await render(size);
  await writeFile(join(root, "public", file), buffer);
  const ink = await inkBox(buffer);
  report[file] = {
    px: size,
    bytes: buffer.length,
    ink: `${ink.width}x${ink.height}`,
    margins: { left: ink.minX, top: ink.minY, right: size - 1 - ink.maxX, bottom: size - 1 - ink.maxY },
  };
}

const inner = await render(maskableSize);
const offset = Math.round((512 - maskableSize) / 2);
const maskable = await sharp({ create: { width: 512, height: 512, channels: 3, background: CREAM_HEX } })
  .composite([{ input: inner, top: offset, left: offset }])
  .flatten({ background: CREAM_HEX })
  .removeAlpha()
  .png({ compressionLevel: 9 })
  .toBuffer();
await writeFile(join(root, "public", "icon-512-maskable.png"), maskable);
const maskableInk = await inkBox(maskable);
const maskableHalf = Math.hypot(maskableInk.width / 2, maskableInk.height / 2);
report["icon-512-maskable.png"] = {
  px: 512,
  bytes: maskable.length,
  ink: `${maskableInk.width}x${maskableInk.height}`,
  renderSize: maskableSize,
  halfDiagonal: Math.round(maskableHalf),
  insideSafeCircle: maskableHalf <= safeRadius,
};

await copyFile(svgPath, join(root, "public", "icon.svg"));
console.log(JSON.stringify(report, null, 2));
