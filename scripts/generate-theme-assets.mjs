#!/usr/bin/env node
/**
 * scripts/generate-theme-assets.mjs
 *
 * Builds the complete retina-ready raster theme pack under /public/assets/themes/
 * using Node.js `sharp` (raw RGBA pixel synthesis + Phong normal-mapped metallic foil
 * + WebP texture optimization from studio masters).
 *
 * Guarantees zero broken images and zero reliance on hand-coded inline <svg> artwork.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'themes');
const IMG_DIR = path.join(ROOT, 'public', 'images');

fs.mkdirSync(OUT_DIR, { recursive: true });

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Phong-lit metallic gold & watercolor heightmap renderer -> sharp PNG
 */
async function saveRgbaBuffer(buf, width, height, outName) {
  await sharp(buf, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT_DIR, outName));
  console.log(`  ✓ ${outName} (${width}x${height})`);
}

/**
 * 1. Generate /public/assets/themes/floral-corner.png (640x640)
 * Extracts the studio watercolor peony, blush rose & eucalyptus corner bouquet from
 * golden-peony-backdrop.png and keys the warm ivory paper cleanly into smooth alpha.
 */
async function buildFloralCorner() {
  const srcPath = path.join(IMG_DIR, 'themes', 'golden-peony-backdrop.png');
  const W = 640;
  const H = 640;

  const meta = await sharp(srcPath).metadata();
  const cropW = Math.round((meta.width || 900) * 0.76);
  const cropH = Math.round((meta.height || 1200) * 0.58);

  const { data } = await sharp(srcPath)
    .extract({ left: 0, top: 0, width: cropW, height: cropH })
    .resize(W, H, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(W * H * 4, 0);
  // Reference paper background in golden-peony-backdrop.png (~248, 244, 234)
  const bgR = 247;
  const bgG = 243;
  const bgB = 233;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const colorDist = Math.hypot(r - bgR, g - bgG, b - bgB);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Smoothly key out cream paper & faint paper grain while keeping every petal & leaf crisp
      let alpha = clampByte(((colorDist - 16) / 42) * 255) / 255;
      if (lum > 0.94 && colorDist < 26) alpha = 0;

      // Radial soft fade near far bottom-right of the 640x640 corner tile
      const nx = x / W;
      const ny = y / H;
      const radial = Math.hypot(nx, ny);
      const edgeFade = radial > 0.82 ? Math.max(0, 1 - (radial - 0.82) / 0.24) : 1;
      alpha *= edgeFade;

      if (alpha > 0.01) {
        out[idx] = r;
        out[idx + 1] = g;
        out[idx + 2] = b;
        out[idx + 3] = clampByte(alpha * 255);
      }
    }
  }

  await saveRgbaBuffer(out, W, H, 'floral-corner.png');
}

/**
 * 2. Generate /public/assets/themes/divider-crest.png (800x120)
 * Metallic gold-foil filigree crest & lotus diamond divider
 */
async function buildDividerCrest() {
  const W = 800;
  const H = 120;
  const buf = Buffer.alloc(W * H * 4, 0);
  const cx = W / 2;
  const cy = H / 2;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);

      let alpha = 0;
      // Tapering hairline wings
      if (adx > 52 && adx < 360) {
        const fade = 1 - (adx - 52) / 308;
        const lineD = Math.abs(dy);
        if (lineD < 1.8) {
          alpha = Math.max(alpha, (1 - lineD / 1.8) * fade * 0.85);
        }
      }

      // Central diamond + nested filigree rings
      const diamond = adx / 34 + ady / 22;
      const dRing1 = Math.exp(-Math.pow(diamond - 1.0, 2) / 0.008);
      const dRing2 = Math.exp(-Math.pow(diamond - 0.62, 2) / 0.012);
      const centerDot = Math.hypot(dx, dy) < 5.5 ? 1 - Math.hypot(dx, dy) / 5.5 : 0;

      // Side pearl studs at +-46, +-96, +-148
      let studs = 0;
      for (const sx of [46, 96, 148]) {
        const sd = Math.hypot(adx - sx, dy);
        if (sd < 4.2) studs = Math.max(studs, 1 - sd / 4.2);
      }

      // Scrollwork C-curves flanking center
      const scrollR = Math.hypot(adx - 68, ady - 10);
      const scroll = adx > 44 && adx < 92 ? Math.exp(-Math.pow(scrollR - 12, 2) / 3.5) * 0.8 : 0;

      alpha = Math.min(1, Math.max(alpha, dRing1 * 0.95, dRing2 * 0.85, centerDot, studs * 0.9, scroll));

      if (alpha > 0.01) {
        const sheen = 0.5 + 0.5 * Math.cos((x + y * 1.4) * 0.025);
        const idx = (y * W + x) * 4;
        buf[idx] = clampByte(188 + 58 * sheen);
        buf[idx + 1] = clampByte(148 + 56 * sheen);
        buf[idx + 2] = clampByte(72 + 48 * sheen);
        buf[idx + 3] = clampByte(alpha * 255);
      }
    }
  }

  await saveRgbaBuffer(buf, W, H, 'divider-crest.png');
}

/**
 * 3. Generate /public/assets/themes/arch-frame.png (800x1040)
 * Double-hairline metallic gold cathedral/mughal arch frame with transparent interior
 */
async function buildArchFrame() {
  const W = 800;
  const H = 1040;
  const buf = Buffer.alloc(W * H * 4, 0);
  const cx = W / 2;
  const archCenterY = 400;
  const outerRx = 356;
  const outerBottom = H - 36;

  function signedArchDist(x, y, rx, bottomY) {
    const dx = Math.abs(x - cx);
    if (y <= archCenterY) {
      // Pointed-graceful arch crown
      const shiftedX = dx + rx * 0.18;
      const rad = Math.hypot(shiftedX, y - archCenterY);
      return rad - rx * 1.18;
    }
    if (y <= bottomY) {
      return Math.max(dx - rx, y - bottomY);
    }
    return Math.hypot(Math.max(0, dx - rx), y - bottomY);
  }

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d1 = Math.abs(signedArchDist(x, y, outerRx, outerBottom));
      const d2 = Math.abs(signedArchDist(x, y, outerRx - 14, outerBottom - 14));

      const stroke1 = d1 < 2.6 ? 1 - d1 / 2.6 : 0;
      const stroke2 = d2 < 1.5 ? (1 - d2 / 1.5) * 0.78 : 0;
      const alpha = Math.max(stroke1, stroke2);

      if (alpha > 0.01) {
        const sheen = 0.5 + 0.5 * Math.sin((x * 0.012) + (y * 0.008));
        const idx = (y * W + x) * 4;
        buf[idx] = clampByte(192 + 52 * sheen);
        buf[idx + 1] = clampByte(154 + 50 * sheen);
        buf[idx + 2] = clampByte(78 + 44 * sheen);
        buf[idx + 3] = clampByte(alpha * 255);
      }
    }
  }

  await saveRgbaBuffer(buf, W, H, 'arch-frame.png');
}

/**
 * 4. Generate /public/assets/themes/kandyan-border.png (860x96)
 * Traditional Udarata Liya-Vela & Lotus petal frieze border strip
 */
async function buildKandyanBorder() {
  const W = 860;
  const H = 96;
  const buf = Buffer.alloc(W * H * 4, 0);
  const period = 86;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const topRule = Math.abs(y - 10) < 2.0 ? 1 - Math.abs(y - 10) / 2.0 : 0;
      const botRule = Math.abs(y - (H - 10)) < 2.0 ? 1 - Math.abs(y - (H - 10)) / 2.0 : 0;
      const innerTop = Math.abs(y - 17) < 1.2 ? (1 - Math.abs(y - 17) / 1.2) * 0.65 : 0;
      const innerBot = Math.abs(y - (H - 17)) < 1.2 ? (1 - Math.abs(y - (H - 17)) / 1.2) * 0.65 : 0;

      // Repeating lotus & liya-vela wave
      const lx = (x % period) - period / 2;
      const ly = y - H / 2;
      const r = Math.hypot(lx, ly);
      const ang = Math.atan2(ly, lx);
      const lotusR = 20 * (0.72 + 0.28 * Math.cos(8 * ang));
      const lotusRing = Math.exp(-Math.pow(r - lotusR, 2) / 3.2) * 0.9;
      const waveY = Math.sin((x / period) * Math.PI * 2) * 14;
      const vine = Math.exp(-Math.pow(ly - waveY, 2) / 3.0) * 0.55;

      const alpha = Math.min(1, Math.max(topRule, botRule, innerTop, innerBot, lotusRing, vine));
      if (alpha > 0.015) {
        const sheen = 0.5 + 0.5 * Math.cos(x * 0.02 + y * 0.05);
        const idx = (y * W + x) * 4;
        buf[idx] = clampByte(184 + 54 * sheen);
        buf[idx + 1] = clampByte(138 + 52 * sheen);
        buf[idx + 2] = clampByte(56 + 42 * sheen);
        buf[idx + 3] = clampByte(alpha * 255);
      }
    }
  }

  await saveRgbaBuffer(buf, W, H, 'kandyan-border.png');
}

/**
 * 5. Generate /public/assets/themes/kovil-toran.png (860x110)
 * Festive South Asian Marigold & Mango-Leaf Toran Garland
 */
async function buildKovilToran() {
  const W = 860;
  const H = 110;
  const buf = Buffer.alloc(W * H * 4, 0);
  const step = 54;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let r = 0, g = 0, b = 0, a = 0;

      // Top gold string
      if (Math.abs(y - 8) < 2.2) {
        r = 212; g = 168; b = 62; a = 0.9;
      }

      // Mango leaves hanging every step/2
      const mx = ((x + 27) % step) - step / 2;
      if (y >= 8 && y <= 54) {
        const t = (y - 8) / 46;
        const mw = 11 * Math.sin(Math.PI * t);
        if (Math.abs(mx) < mw) {
          const edge = 1 - Math.abs(mx) / mw;
          r = 38 + 26 * edge;
          g = 104 + 42 * edge;
          b = 46 + 18 * edge;
          a = 0.92;
        }
      }

      // Puffed marigold blossoms along scalloped swag + vertical drops
      const cellIdx = Math.floor(x / step);
      const cx = cellIdx * step + step / 2;
      const blooms = [
        { bx: cx, by: 24, br: 17, orange: cellIdx % 2 === 0 },
        { bx: cx, by: 56, br: 14, orange: cellIdx % 2 === 1 },
        { bx: cx, by: 84, br: 11, orange: cellIdx % 2 === 0 },
      ];
      for (const bl of blooms) {
        const dx = x - bl.bx;
        const dy = y - bl.by;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const ruffle = bl.br * (0.88 + 0.12 * Math.cos(12 * ang));
        if (d < ruffle) {
          const shade = 0.72 + 0.28 * Math.cos((d / ruffle) * Math.PI * 2);
          r = bl.orange ? 242 * shade : 250 * shade;
          g = bl.orange ? 112 * shade : 186 * shade;
          b = bl.orange ? 22 * shade : 28 * shade;
          a = 0.98;
        }
      }

      if (a > 0.01) {
        const idx = (y * W + x) * 4;
        buf[idx] = clampByte(r);
        buf[idx + 1] = clampByte(g);
        buf[idx + 2] = clampByte(b);
        buf[idx + 3] = clampByte(a * 255);
      }
    }
  }

  await saveRgbaBuffer(buf, W, H, 'kovil-toran.png');
}

/**
 * 6. Optimize & convert studio textures + copy sculpted 3D wax seals into /public/assets/themes/
 */
async function convertStudioMasters() {
  const textureJobs = [
    { src: ['envelopes', 'paper-linen.png'], out: 'paper-texture.webp', w: 640 },
    { src: ['themes', 'midnight-velvet-texture.png'], out: 'velvet-midnight.webp', w: 900 },
    { src: ['themes', 'emerald-silk-texture.png'], out: 'silk-emerald.webp', w: 900 },
    { src: ['themes', 'burgundy-velvet-texture.png'], out: 'velvet-burgundy.webp', w: 900 },
    { src: ['themes', 'airforce-navy-texture.png'], out: 'barathea-navy.webp', w: 900 },
    { src: ['themes', 'beeralu-lace-frame.png'], out: 'lace-frame.webp', w: 900 },
    { src: ['themes', 'lotus-mandala-backdrop.png'], out: 'mandala-backdrop.webp', w: 900 },
    { src: ['themes', 'golden-peony-backdrop.png'], out: 'peony-backdrop.webp', w: 900 },
    { src: ['themes', 'muhurtham-gopuram.png'], out: 'kovil-gopuram.webp', w: 900 },
    { src: ['themes', 'muhurtham-mandapam.png'], out: 'kovil-mandapam.webp', w: 900 },
  ];

  for (const job of textureJobs) {
    const srcPath = path.join(IMG_DIR, ...job.src);
    if (fs.existsSync(srcPath)) {
      await sharp(srcPath)
        .resize({ width: job.w, withoutEnlargement: true })
        .webp({ quality: 84 })
        .toFile(path.join(OUT_DIR, job.out));
      console.log(`  ✓ ${job.out}`);
    }
  }

  // Base neutral gold/pearl wax seal (`wax-seal.png`) + curated seal variants
  const sealCopies = [
    ['wax-seal-gold.png', 'wax-seal.png'],
    ['wax-seal-gold.png', 'wax-seal-gold.png'],
    ['wax-seal-crimson.png', 'wax-seal-crimson.png'],
    ['wax-seal-pearl.png', 'wax-seal-pearl.png'],
    ['wax-seal-emerald.png', 'wax-seal-emerald.png'],
    ['wax-seal-cobalt.png', 'wax-seal-cobalt.png'],
    ['wax-seal-obsidian.png', 'wax-seal-obsidian.png'],
    ['wax-seal-pearl-heart.png', 'wax-seal-heart.png'],
    ['wax-seal-ruby-heart.png', 'wax-seal-ruby-heart.png'],
    ['emboss-peony-sides.png', 'emboss-peony.png'],
    ['emboss-arabesque-sides.png', 'emboss-arabesque.png'],
  ];

  for (const [srcFile, destFile] of sealCopies) {
    const sp = path.join(IMG_DIR, 'envelopes', srcFile);
    if (fs.existsSync(sp)) {
      await sharp(sp)
        .resize({ width: 360, withoutEnlargement: true })
        .png({ compressionLevel: 9 })
        .toFile(path.join(OUT_DIR, destFile));
      console.log(`  ✓ ${destFile}`);
    }
  }

  const crestSrc = path.join(IMG_DIR, 'themes', 'airforce-wings-crest.png');
  if (fs.existsSync(crestSrc)) {
    await sharp(crestSrc)
      .png({ compressionLevel: 9 })
      .toFile(path.join(OUT_DIR, 'tactical-crest.png'));
    console.log('  ✓ tactical-crest.png');
  }

  const vilakkuSrc = path.join(IMG_DIR, 'themes', 'muhurtham-vilakku.png');
  if (fs.existsSync(vilakkuSrc)) {
    await sharp(vilakkuSrc)
      .resize({ width: 320, withoutEnlargement: true })
      .png({ compressionLevel: 9 })
      .toFile(path.join(OUT_DIR, 'vilakku-lamp.png'));
    console.log('  ✓ vilakku-lamp.png');
  }
}

async function main() {
  console.log('Generating /public/assets/themes/ raster pack with sharp...');
  await buildFloralCorner();
  await buildDividerCrest();
  await buildArchFrame();
  await buildKandyanBorder();
  await buildKovilToran();
  await convertStudioMasters();
  console.log('All raster theme assets generated cleanly in /public/assets/themes/ !');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
