/**
 * Béžová karta Partner do e-mailu (PNG). Text je v obrázku, mail ho neřeší styly.
 */

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const W = 1200;
const H = 448;

function esc(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function svgText(firma: string, radek1: string, radek2: string): string {
  const nazev = esc(firma.trim());
  const a = esc(radek1.trim());
  const b = esc(radek2.trim());
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e8e0cc"/>
      <stop offset="45%" stop-color="#cfc4ab"/>
      <stop offset="100%" stop-color="#8d8472"/>
    </linearGradient>
    <linearGradient id="lesk" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="42%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect width="${W}" height="${H}" fill="url(#lesk)"/>
  <text x="1148" y="78" text-anchor="end" fill="#262018" font-family="Arial, Helvetica, sans-serif" font-size="28" letter-spacing="8">VIVIEN CLUB</text>
  <text x="1148" y="168" text-anchor="end" fill="#262018" font-family="Georgia, 'Times New Roman', serif" font-size="78">Partner</text>
  ${nazev ? `<text x="1148" y="300" text-anchor="end" fill="#262018" font-family="Arial, Helvetica, sans-serif" font-size="36">${nazev}</text>` : ''}
  <text x="1148" y="378" text-anchor="end" fill="#262018" font-family="Arial, Helvetica, sans-serif" font-size="32">
    <tspan>${a} </tspan>
    <tspan font-size="40" font-weight="700">${b}</tspan>
  </text>
</svg>`;
}

function maskaCesta(): string {
  return path.join(process.cwd(), 'va-logo-vtisk-maska.png');
}

type Barva = { r: number; g: number; b: number };

/** Maska má kresbu jen v průhlednosti. Černá výplň by na kartě zůstala černá. */
function vlozAlfu(src: Buffer, sw: number, sh: number, dx: number, dy: number): Buffer {
  const out = Buffer.alloc(W * H);
  for (let y = 0; y < sh; y++) {
    const ty = y + dy;
    if (ty < 0 || ty >= H) continue;
    for (let x = 0; x < sw; x++) {
      const tx = x + dx;
      if (tx < 0 || tx >= W) continue;
      out[ty * W + tx] = src[y * sw + x];
    }
  }
  return out;
}

async function rozmaz(raw: Buffer, sigma: number): Promise<Buffer> {
  const { data, info } = await sharp(raw, { raw: { width: W, height: H, channels: 1 } })
    .blur(sigma)
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width !== W || info.height !== H || info.channels !== 1) {
    throw new Error('rozmazani masky zmenilo velikost');
  }
  return data;
}

function rgbaZAlfy(alfa: Buffer, barva: Barva, sila: number): Buffer {
  const rgba = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = Math.min(255, Math.round(alfa[i] * sila));
    rgba[i * 4] = barva.r;
    rgba[i * 4 + 1] = barva.g;
    rgba[i * 4 + 2] = barva.b;
    rgba[i * 4 + 3] = a;
  }
  return rgba;
}

async function vtisk(podklad: Buffer): Promise<Buffer> {
  const maska = maskaCesta();
  if (!fs.existsSync(maska)) return podklad;
  const s = Math.round(H * 1.12);
  const alfa = await sharp(maska).resize(s, s, { fit: 'fill' }).ensureAlpha().extractChannel('alpha').raw().toBuffer();
  const x = -Math.round(s * 0.2);
  const y = -Math.round(s * 0.06);
  const polozena = vlozAlfu(alfa, s, s, x, y);
  const stin = await rozmaz(vlozAlfu(alfa, s, s, x + 2, y + 2), 2.2);
  const svetlo = await rozmaz(vlozAlfu(alfa, s, s, x - 2, y - 2), 1.6);
  // Prolis ve stejné béžové. Silná výplň by z loga udělala světlou placku.
  const vrstvy = [
    { alfa: stin, sila: 0.22, barva: { r: 108, g: 98, b: 82 } },
    { alfa: svetlo, sila: 0.26, barva: { r: 236, g: 230, b: 214 } },
    { alfa: polozena, sila: 0.1, barva: { r: 210, g: 200, b: 178 } },
  ];
  const inputs = vrstvy.map((v) => ({
    input: rgbaZAlfy(v.alfa, v.barva, v.sila),
    raw: { width: W, height: H, channels: 4 as const },
    left: 0,
    top: 0,
  }));
  return sharp(podklad).composite(inputs).png().toBuffer();
}

/** PNG karty. Vtisk VA vlevo, vpravo Partner a název. */
export async function pngKartyPartner(opts: {
  firma?: string;
  radek1: string;
  radek2: string;
}): Promise<Buffer> {
  const podklad = await sharp(Buffer.from(svgText(opts.firma || '', opts.radek1, opts.radek2)))
    .png()
    .toBuffer();
  const rovny = await vtisk(podklad);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="34" ry="34" fill="#fff"/></svg>`,
  );
  return sharp(rovny)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}
