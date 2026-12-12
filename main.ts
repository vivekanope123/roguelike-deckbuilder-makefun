// Gloamspire Descent — make.fun hand-in.
// Run with Node 22:  MAKEFUN_OUTPUT_DIR=out node main.ts
// Copies the static game plus its screenshots into the output
// directory, then asks the vendored make.fun library to build
// dossier.json exactly the way the competition gate rebuilds it.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  game_max_bytes: 50331648,
  game_max_files: 993,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 262144 },
  text_max_bytes: 163840,
};

for (const needed of ['game/index.html', 'game/src/main.js', 'game/src/engine.js', 'screenshots']) {
  if (!existsSync(join(repoRoot, needed))) {
    console.error(`hand-in aborted: ${needed} is missing`);
    process.exit(1);
  }
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json (${dossier.length} bytes) -> ${outputDir}`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error('dossier refused:', error.message);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
