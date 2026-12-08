import { stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const assetDir = path.join(root, 'asset');

const MENU_PHOTOS = [
  'ikan-kembung-bakar.jpg',
  'ikan-mujair-bakar.jpg',
  'ikan-kerapu-bakar-manis-pedas.jpg',
  'ikan-mujaer-bakar-manis-pedas.jpg',
  'ikan-mujair-goreng.jpg',
  'ikan-gurame-bakar.jpg',
  'kuwe-bakar-pedas-manis.jpg',
  'ikan-gurame-bakar-manis-pedas.jpg',
  'bawal-laut-bakar-manis-pedas.jpg',
  'kakap-original.jpg',
  'ikan-kuwe-bakar.jpg',
];

const kiB = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;

async function fileSize(file) {
  try {
    return (await stat(file)).size;
  } catch {
    return null;
  }
}

async function report(srcFile, outFile) {
  const before = await fileSize(srcFile);
  const after = await fileSize(outFile);
  const meta = await sharp(outFile).metadata();
  console.log(
    `${path.basename(srcFile)} -> ${path.basename(outFile)}  ` +
      `${before ? kiB(before) : '?'} -> ${kiB(after)}  ` +
      `(${meta.width}x${meta.height} ${meta.format})`,
  );
}

async function main() {
  await mkdir(assetDir, { recursive: true });

  // 1. Hero: max 1200px wide, plus an 800px mobile variant for srcset.
  const heroSrc = path.join(assetDir, 'ikan_diganti.png');
  const hero1200 = path.join(assetDir, 'ikan_diganti.webp');
  const hero800 = path.join(assetDir, 'ikan_diganti-800.webp');

  await sharp(heroSrc)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 72, effort: 6, smartSubsample: true })
    .toFile(hero1200);
  await sharp(heroSrc)
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 72, effort: 6, smartSubsample: true })
    .toFile(hero800);

  await report(heroSrc, hero1200);
  await report(heroSrc, hero800);

  // 2. Menu photos: exact 3:4 crop-box at max 450x600.
  for (const name of MENU_PHOTOS) {
    const src = path.join(assetDir, name);
    const out = path.join(assetDir, name.replace(/\.jpe?g$/i, '.webp'));
    await sharp(src)
      .resize(450, 600, { fit: 'cover', position: 'centre' })
      .webp({ quality: 74, effort: 6, smartSubsample: true })
      .toFile(out);
    await report(src, out);
  }

  // 3. Logo: max 84x84, alpha preserved.
  const logoSrc = path.join(assetDir, 'logo-ikan-bakar.png');
  const logoOut = path.join(assetDir, 'logo-ikan-bakar.webp');
  await sharp(logoSrc)
    .resize(84, 84, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(logoOut);
  await report(logoSrc, logoOut);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
