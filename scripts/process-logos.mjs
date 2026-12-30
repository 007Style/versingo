// One-off: derive web-ready logo variants from the originals in /assets
import sharp from 'sharp';

const A = 'assets/';
const OUT = 'public/img/';
const NAVY_G = 31, CYAN_G = 194;

// Remove the white background (un-composite from white), optionally recolor navy -> white.
async function knockout(file, out, { light = false } = {}) {
  const { data, info } = await sharp(A + file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const a = Math.min(1, Math.max(0, (255 - Math.min(r, g, b)) / 255 / 0.97));
    if (a < 0.02) { data[i + 3] = 0; continue; }
    let R = (r - 255 * (1 - a)) / a, G = (g - 255 * (1 - a)) / a, B = (b - 255 * (1 - a)) / a;
    if (light) {
      const t = Math.min(1, Math.max(0, (G - NAVY_G) / (CYAN_G - NAVY_G)));
      R = 255 + (4 - 255) * t; G = 255 + (194 - 255) * t; B = 255 + (240 - 255) * t;
    }
    data[i] = Math.max(0, Math.min(255, R));
    data[i + 1] = Math.max(0, Math.min(255, G));
    data[i + 2] = Math.max(0, Math.min(255, B));
    data[i + 3] = Math.round(a * 255);
  }
  await sharp(data, { raw: info }).trim({ threshold: 1 }).png().toFile(OUT + out);
}

await knockout('Split Navy and Cyan V Mark-3.png', 'mark.png');
await knockout('Split Navy and Cyan V Mark-3.png', 'mark-light.png', { light: true });
await knockout('Versingo split-color wordmark-2.png', 'wordmark.png');
await knockout('Versingo split-color wordmark-2.png', 'wordmark-light.png', { light: true });

// App icon: crop the navy square, round the corners.
const icon = await sharp(A + 'Split V navy app icon-1.png').trim({ threshold: 20 }).toBuffer();
const { width, height } = await sharp(icon).metadata();
const s = Math.min(width, height);
const sq = await sharp(icon).resize(s, s, { fit: 'cover' }).toBuffer();
const mask = Buffer.from(`<svg width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="${s * 0.22}" fill="#fff"/></svg>`);
const rounded = await sharp(sq).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
await sharp(rounded).resize(512, 512).toFile(OUT + 'icon-512.png');
await sharp(rounded).resize(180, 180).toFile(OUT + 'apple-touch-icon.png');
await sharp(rounded).resize(64, 64).toFile('public/favicon.png');

// Social share card 1200x630
const wm = await sharp(OUT + 'wordmark-light.png').resize({ width: 820 }).toBuffer();
const bg = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#0b2a5c"/><stop offset="1" stop-color="#050b1a"/></radialGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<text x="600" y="520" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" letter-spacing="6" fill="#04c2f0">TECHNOLOGIES · AI · GAMES</text></svg>`);
await sharp(bg).composite([{ input: wm, gravity: 'centre', top: 200, left: 190 }]).png().toFile('public/og.png');
console.log('done');
