import sharp from 'sharp';
import { readdir } from 'fs/promises';
import { join } from 'path';
import { existsSync, statSync } from 'fs';

const DIRS = [
  'src/assets/stickers/IndvidualStickers',
  ...await getFolders('src/assets/letters'),
];

async function getFolders(base) {
  const entries = await readdir(base, { withFileTypes: true });
  return entries.filter(e => e.isDirectory()).map(e => join(base, e.name));
}

let done = 0;
let saved = 0;

for (const dir of DIRS) {
  if (!existsSync(dir)) continue;
  const files = (await readdir(dir)).filter(f => f.endsWith('.webp'));

  for (const file of files) {
    const path   = join(dir, file);
    const before = statSync(path).size;

    const tmp = path + '.tmp.webp';
    await sharp(path)
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ lossless: true })
      .toFile(tmp);

    const after = statSync(tmp).size;
    await import('fs').then(fs => fs.promises.rename(tmp, path));

    saved += before - after;
    done++;
    process.stdout.write(`\r  ${done} files resized...`);
  }
}

console.log(`\n✓ ${done} files resized to max 800px`);
console.log(`✓ Saved an additional ${(saved / 1024 / 1024).toFixed(1)} MB`);
