/* The Clockmaker's Lantern, handed in (Node 22, standard library only): this program copies
 * game/ and screenshots/ from beside this file into /output (or MAKEFUN_OUTPUT_DIR outside the
 * grader) and writes /output/dossier.json with the vendored make.fun library, so the sealed
 * scorer can check the entry and the judge can read it. Run it locally first:
 *   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
 * Serve the game locally with `node serve.ts`, then open http://localhost:8080. */

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/* The scorer's caps: game/ stays small, screenshots stay few and small, the dossier stays
 * under its text cap so the judge's outline can show the whole source. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function walk(dir: string, rel: string, files: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
    if (entry.isDirectory()) walk(join(dir, entry.name), path, files);
    else if (entry.isFile()) files.push(path);
  }
}

/* A short, plain list of what would make buildDossier refuse, so a local run can be fixed
 * before anything is submitted. */
function localRefusals(): string[] {
  const problems: string[] = [];
  const gameDir = join(here, 'game');
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing');
    return problems;
  }
  const files: string[] = [];
  walk(gameDir, '', files);
  if (files.length > 993) problems.push(`game/ holds ${files.length} files (max 993)`);
  const totalBytes = files.reduce((sum, f) => sum + lstatSync(join(gameDir, f)).size, 0);
  if (totalBytes > 50331648) problems.push(`game/ comes to ${totalBytes} bytes (max 50331648)`);
  const index = files.find((f) => f === 'index.html');
  if (!index) problems.push('game/index.html is missing');
  else if (lstatSync(join(gameDir, 'index.html')).size > INDEX_HTML_MAX_BYTES) {
    problems.push(`game/index.html is over ${INDEX_HTML_MAX_BYTES} bytes`);
  }
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
    return problems;
  }
  const shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.') && lstatSync(join(shotsDir, name)).isFile())
    .sort();
  if (shots.length === 0) problems.push('screenshots/ holds no image');
  if (shots.length > DOSSIER_MAX_IMAGES) problems.push(`screenshots/ holds ${shots.length} images (max ${DOSSIER_MAX_IMAGES})`);
  for (const name of shots) {
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > DOSSIER_MAX_BYTES) problems.push(`screenshots/${name} is ${size} bytes (max ${DOSSIER_MAX_BYTES})`);
    const head = readFileSync(join(shotsDir, name)).subarray(0, 8);
    const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
  }
  return problems;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier written: ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const found = localRefusals();
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry.');
  for (const line of found) console.error(`  ${line}`);
  console.error(`  (buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}
