// The top of a README: made from the settings, and the only part of the README that is touched.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { readme, colors, mastheadPicture, buttonPicture, START, END } from '../kit/readme.mjs';
import { checkSite } from '../kit/build.mjs';

const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = { navy: '#071f4a', cyan: '#28cce6', gold: '#e5b762' }, MARK = { type: 'image/svg+xml', text: '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="40" height="20" fill="red"><path d="M0 0h9"/></svg>' };
const site = (r = {}) => ({ name: 'Atlas', tagline: 'Maps & more', readme: { url: 'https://example.org/atlas/', buttons: [{ href: 'docs/', label: 'Read the docs' }, { href: 'https://example.com/', label: 'Try "it"' }], tldr: 'Maps.', ...r } });
const make = (old = '', r) => readme(site(r), old, MARK, C);

test('the first time, it goes on top, and everything there was is kept', () => {
  const old = '# Atlas\n\nMy own words.\n', t = make(old)['README.md'];
  assert.ok(t.startsWith(START) && t.endsWith(`${END}\n\n${old}`));
  assert.ok(make('')['README.md'].endsWith(END + '\n'));
});

test('again, it changes only its own part, and a second time changes nothing', () => {
  const mine = '\n\nMy own words, and $& and $1.\n', one = 'Above.\n\n' + make('')['README.md'].trimEnd() + mine;
  const two = make(one, { tldr: 'Charts, for $1.' })['README.md'];
  assert.ok(two.startsWith('Above.\n\n' + START) && two.endsWith(END + mine));
  assert.match(two, /Charts, for \$1\./);
  assert.doesNotMatch(two, /\nMaps\.\n/);
  assert.equal(make(two, { tldr: 'Charts, for $1.' })['README.md'], two);
});

test('a marker that is gone or doubled stops it, and nothing is guessed', () => {
  const t = make('')['README.md'];
  for (const bad of [t.replace(END, ''), t.replace(START, ''), t + t, END + '\n' + START]) assert.throws(() => make(bad), e => /one masthead:top line/.test(e.wrong[0]));
});

test('the pictures are links with words, and their words are safe', () => {
  const out = make(''), t = out['README.md'];
  assert.match(t, /<h1><a href="https:\/\/example\.org\/atlas\/"><img src="site\/readme\/masthead\.svg" width="100%" alt="Atlas: Maps &amp; more"><\/a><\/h1>/);
  assert.match(t, /href="https:\/\/example\.org\/atlas\/docs\/"><img src="site\/readme\/button-1\.svg" height="56" alt="Read the docs">/);
  assert.match(t, /href="https:\/\/example\.com\/">.*alt="Try &quot;it&quot;"/);
  for (const [f, svg] of Object.entries(out).filter(([f]) => f.endsWith('.svg'))) { assert.doesNotMatch(svg, /<script|\son[a-z]+=|undefined|NaN|<\?xml/, f); assert.equal(svg.match(/<svg/g).length, svg.match(/<\/svg>/g).length, f); }
  assert.match(out['site/readme/masthead.svg'], /viewBox="0 0 40 20" fill="red"><path/);
  assert.match(mastheadPicture(site(), { type: 'image/png', base64: 'AAAA' }, C), /<image [^>]*href="data:image\/png;base64,AAAA"/);
});

test('a long name is made smaller to fit, and a button is as wide as its words', () => {
  const size = n => +/font-size="(\d+)"/.exec(mastheadPicture({ name: n }, MARK, C))[1], wide = s => +/width="(\d+)"/.exec(buttonPicture(s, true, C))[1];
  assert.equal(size('Atlas'), 72);
  assert.ok(size('A very long name for a project, and then some more') < 40);
  assert.ok(wide('Read all of the documents') > wide('Try it'));
});

test('a picture of your own can be the masthead, and the colors are the site’s', () => {
  const out = make('', { banner: { src: 'pic.jpg', alt: 'A map.' } });
  assert.ok(!('site/readme/masthead.svg' in out));
  assert.match(out['README.md'], /src="pic\.jpg" width="100%" alt="A map\."/);
  assert.deepEqual(colors([':root { --navy: #071f4a; --cyan: #28cce6; --gold: #e5b762; }', ':root { --navy: #4a1f0f; }']), { ...C, navy: '#4a1f0f' });
});

test('what is missing is said', () => {
  for (const [r, says] of [[{ url: 'example.org' }, /readme\.url/], [{ buttons: [] }, /one to four buttons/], [{ tldr: ' ' }, /tldr is missing/], [{ buttons: [{ href: 'x' }] }, /needs a label/], [{ banner: { src: 'x.jpg' } }, /alt/]]) assert.throws(() => make('', r), e => says.test(e.wrong[0]));
});

test('in a project: the builder writes it, the check finds it out of date or with a dead button', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(here, 'example'), dir, { recursive: true });
  fs.cpSync(path.join(here, 'kit'), path.join(dir, 'site/kit'), { recursive: true });
  const config = path.join(dir, 'site/site.config.mjs'), kit = path.join(dir, 'site/kit/build.mjs');
  fs.writeFileSync(config, fs.readFileSync(config, 'utf8').replace(/^  kit: .*\n/m, '').replace("href: 'try/', label: 'Try the kettle'", "href: 'gone/', label: 'Try the kettle'"));
  fs.appendFileSync(path.join(dir, 'README.md'), '\nMine.\n');
  execFileSync(process.execPath, [kit]);
  assert.ok(fs.readFileSync(path.join(dir, 'README.md'), 'utf8').endsWith('\nMine.\n'));
  assert.deepEqual(await checkSite(dir), ['README.md: nothing at https://randal-cox.github.io/masthead.inator/example/gone/']);
  fs.writeFileSync(path.join(dir, 'README.md'), fs.readFileSync(path.join(dir, 'README.md'), 'utf8').replace('boils water', 'boils milk'));
  assert.match((await checkSite(dir)).join('\n'), /README\.md is out of date/);
  fs.writeFileSync(path.join(dir, 'README.md'), START + '\n');
  const run = spawnSync(process.execPath, [kit], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.equal(run.stderr.trim().split('\n').length, 1);
});
