// Lowtide hand-in (Node 22, standard library + the kit's vendored make.fun library).
// Copies the static site (app/) and its screenshots (screenshots/) to the output directory and writes
// dossier.json with buildDossier, the summary the judge reads. Nothing here touches the network, and two runs
// write the same bytes.
//   Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: 4 screenshots of at most 256 KiB, app/ at most 993 entries and 16 MiB, text cut at 160 KiB.
const SHOT_MAX_BYTES = 262144;
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: SHOT_MAX_BYTES },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

/** The screenshot mistakes the gate would refuse later, each as one line. */
function screenshotProblems(dir: string): string[] {
  if (!existsSync(dir)) return ['screenshots/ is missing'];
  const shots = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  const problems: string[] = [];
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} files (3 to 4 wanted)`);
  for (const name of shots) {
    if (!/\.(png|jpe?g)$/i.test(name)) problems.push(`screenshots/${name} is not a PNG or JPEG`);
    const bytes = statSync(join(dir, name)).size;
    if (bytes > SHOT_MAX_BYTES) problems.push(`screenshots/${name} is ${bytes} bytes (max ${SHOT_MAX_BYTES})`);
  }
  return problems;
}

function handIn(): number {
  const problems = screenshotProblems(join(root, 'screenshots'));
  if (problems.length > 0) {
    console.error('main.ts: not handing in:\n  ' + problems.join('\n  '));
    return 1;
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(root, 'app'), join(out, 'app'), { recursive: true });
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: buildDossier refused the entry: ${err.message}`);
    return 1;
  }
  return 0;
}

process.exitCode = handIn();
