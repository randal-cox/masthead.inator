// Writes this site and the example's. --check says what is wrong with either, and fails if anything is.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, checkSite } from '../kit/build.mjs';

const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
try { for (const root of [here, path.join(here, 'example')]) {
  if (process.argv.includes('--check')) { for (const w of await checkSite(root)) { console.error(w); process.exitCode = 1; } continue; }
  for (const [f, text] of Object.entries(await build(root))) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), text); console.log(path.relative(here, path.join(root, f))); }
} } catch (e) { if (!e.wrong) throw e; console.error(e.message); process.exitCode = 1; }   // what the footer lacks
