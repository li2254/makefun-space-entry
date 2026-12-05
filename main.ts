// AURORA DRIFT entry point.
// The playable game lives in game/index.html as one self-contained page.
// This script stages that page plus the four screenshots into the output
// directory and asks the vendored dossier builder to summarise them for
// the judge. Run locally with MAKEFUN_OUTPUT_DIR pointing somewhere writable.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps handed to the dossier builder, matching the bounty gate.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageFolder(name: string): void {
  const from = join(entryDir, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

mkdirSync(outputDir, { recursive: true });
stageFolder('game');
stageFolder('screenshots');

try {
  const dossier = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`AURORA DRIFT staged in ${outputDir} (dossier ${dossier.length} bytes)`);
} catch (problem) {
  if (problem instanceof DossierError) {
    console.error(`dossier refused: ${problem.message}`);
    process.exitCode = 1;
  } else {
    throw problem;
  }
}
