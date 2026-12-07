// main.ts — hands the game in: copies game/ and screenshots/ into the
// output directory and writes dossier.json with buildDossier from the
// kit's vendor library. Node standard library only.
//
// The output directory itself is never removed, renamed or chmodded —
// only its contents are cleared — because on the grader /output is a
// mount point the program may write into but may not remove.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, chmodSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function clearContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(src: string, dest: string): void {
  cpSync(src, dest, { recursive: true });
  const walk = (d: string): void => {
    chmodSync(d, 0o755);
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else chmodSync(p, 0o644);
    }
  };
  walk(dest);
}

clearContents(outputDir);
copyTree(join(here, 'game'), join(outputDir, 'game'));
copyTree(join(here, 'screenshots'), join(outputDir, 'screenshots'));
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
chmodSync(join(outputDir, 'dossier.json'), 0o644);
console.log(`dossier written: ${dossier.length} bytes`);
