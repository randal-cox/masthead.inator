// The one file to fill out: what is missing or misspelled is said, and an older project can move to it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkSettings, readSettings, toJson } from '../kit/settings.mjs';
import { checkSite } from '../kit/build.mjs';

const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const good = () => JSON.parse(fs.readFileSync(path.join(here, 'example/site/site.json'), 'utf8'));
function project(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'settings-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(here, 'example'), dir, { recursive: true });
  fs.cpSync(path.join(here, 'kit'), path.join(dir, 'site/kit'), { recursive: true });
  const { kit, ...site } = good();
  fs.writeFileSync(path.join(dir, 'site/site.json'), JSON.stringify(site));
  return { dir, site, json: path.join(dir, 'site/site.json'), script: path.join(dir, 'site/site.config.mjs'), run: (...a) => spawnSync(process.execPath, [path.join(dir, 'site/kit/build.mjs'), ...a], { encoding: 'utf8' }) };
}

test('each setting that is needed is asked for by name, all at once', () => {
  assert.deepEqual(checkSettings(good()), []);
  for (const k of ['name', 'tagline', 'mark', 'icon', 'cite', 'license', 'readme', 'pages']) { const s = good(); delete s[k]; const w = checkSettings(s); assert.equal(w.length, 1, k); assert.ok(w[0].startsWith(`${k} is missing: `), w[0]); }
  assert.ok(checkSettings({}).length >= 8);
  for (const s of [null, [], 'x']) assert.equal(checkSettings(s).length, 1);
});

test('what can be gone without is said out loud, and a misspelled setting is found', () => {
  assert.deepEqual(checkSettings({ ...good(), tagline: '', cite: false, license: false, readme: { omit: 'It is private.' } }), []);
  assert.match(checkSettings({ ...good(), readme: { omit: ' ' } })[0], /^readme is not filled in/);
  assert.match(checkSettings({ ...good(), tagLine: 'x' })[0], /^tagLine is not a setting/);
  assert.match(checkSettings({ ...good(), nav: [{ label: 'Docs' }] })[0], /nav\[0\] needs an href, or items/);
  assert.match(checkSettings({ ...good(), nav: [{ label: 'Docs', items: [{ href: 'a/' }] }] })[0], /nav\[0\] is a menu/);
  assert.match(checkSettings({ ...good(), pages: [{ path: 'a.html', title: 'A', description: 'A' }] })[0], /pages\[0\] needs a body/);
});

test('an older footer and a missing README are said in the same run', async t => {
  const p = project(t), { footer, readme, ...old } = p.site;
  fs.writeFileSync(p.json, JSON.stringify({ ...old, about: [] }));
  assert.deepEqual((await checkSite(p.dir)).map(w => w.split(' ')[0]), ['readme', 'The']);
});

test('a file that is not JSON, or two files of settings, is a sentence and not a stack', async t => {
  const p = project(t);
  fs.writeFileSync(p.json, '{ "name": "Kettle", }');
  const r = p.run();
  assert.equal(r.status, 1);
  assert.match(r.stderr, /^site\/site\.json can’t be read: .*comma/);
  assert.equal(r.stderr.trim().split('\n').length, 1);
  fs.writeFileSync(p.script, 'export default {};');
  assert.match((await checkSite(p.dir))[0], /two files of settings/);
});

test('an older project moves with one command, and its pages stay the same', async t => {
  const p = project(t);
  p.run();
  const before = fs.readFileSync(path.join(p.dir, 'index.html'), 'utf8');
  fs.rmSync(p.json);
  fs.writeFileSync(p.script, `const A = 'A made-up project.';\nexport default ${JSON.stringify(p.site)};\n`);
  assert.equal(p.run().status, 0, 'a script still works');
  assert.match(p.run('--to-json').stdout, /Wrote site\/site\.json.*take out site\/site\.config\.mjs/);
  assert.match(p.run('--to-json').stderr, /already/);
  fs.rmSync(p.script);
  assert.equal(p.run().status, 0);
  assert.deepEqual(await readSettings(p.dir), p.site);
  assert.equal(fs.readFileSync(path.join(p.dir, 'index.html'), 'utf8'), before);
});

test('a page made by a script: a function can’t move, and its own file can', async t => {
  assert.throws(() => toJson({ pages: [{ body: () => '' }] }), e => /^pages\[0\]\.body is a function\. Put it in a file of its own in site\/pages/.test(e.wrong[0]));
  const p = project(t);
  fs.writeFileSync(path.join(p.dir, 'site/pages/made.mjs'), "export default () => '<h1>Made</h1>';\n");
  p.site.pages.find(x => x.path === 'try/index.html').body = 'made.mjs';
  fs.writeFileSync(p.json, JSON.stringify(p.site));
  assert.equal(p.run().status, 0);
  assert.match(fs.readFileSync(path.join(p.dir, 'try/index.html'), 'utf8'), /<h1>Made<\/h1>/);
});
