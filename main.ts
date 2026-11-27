// Hand-in program: copy the playable files and screenshots into the output
// directory, then write the dossier the judge reads. Standard library only.

import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const caps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1_000,
};

async function copyInto(name: string): Promise<void> {
  const target = join(out, name);
  await rm(target, { recursive: true, force: true });
  await cp(join(here, name), target, { recursive: true });
}

await mkdir(out, { recursive: true });
await copyInto('game');
await copyInto('screenshots');

const dossier = buildDossier(here, caps);
await writeFile(join(out, 'dossier.json'), dossier);

console.log(`entry written to ${out}`);
console.log(`dossier.json: ${dossier.byteLength} bytes`);
console.log('copied: game/, screenshots/');
