import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { souborIkony, vsechnyCestyIkon } from '../src/lib/firmy-ikony';

async function main() {
  const slozka = path.join(process.cwd(), 'public', 'email', 'ikony');
  fs.mkdirSync(slozka, { recursive: true });
  for (const d of vsechnyCestyIkon()) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 24 24">
      <path d="${d}" fill="none" stroke="#e0c58f" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
    const cil = path.join(slozka, souborIkony(d));
    await sharp(Buffer.from(svg)).png().toFile(cil);
  }
  console.log(String(vsechnyCestyIkon().length));
}

void main();
