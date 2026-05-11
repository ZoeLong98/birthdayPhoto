import sharp from 'sharp';
import { readdir, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const DIRS = [
  'src/assets/stickers/IndvidualStickers',
  ...await getFolders('src/assets/letters'),
];

async function getFolders(base) {
  const entries = await readdir(base, { withFileTypes: true });
  return entries.filter(e => e.isDirectory()).map(e => join(base, e.name));
}

let converted = 0;
let saved = 0;

for (const dir of DIRS) {
  if (!existsSync(dir)) continue;
  const files = (await readdir(dir)).filter(f => f.endsWith('.png'));

  for (const file of files) {
    const src  = join(dir, file);
    const dest = join(dir, file.replace('.png', '.webp'));

    const before = (await import('fs')).statSync(src).size;
    await sharp(src).webp({ lossless: true }).toFile(dest);
    const after  = (await import('fs')).statSync(dest).size;

    await unlink(src); // remove original PNG
    saved += before - after;
    converted++;
    process.stdout.write(`\r  ${converted} files converted...`);
  }
}

console.log(`\n✓ ${converted} files converted`);
console.log(`✓ Saved ${(saved / 1024 / 1024).toFixed(1)} MB`);
