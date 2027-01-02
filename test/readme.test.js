// The README's masthead and footer: made from the site's settings, and the only parts of the README that are touched.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { readme, colors, mastheadPictures, buttonPicture, START, END, FOOT, FOOT_END } from '../kit/readme.mjs';
import { checkSite } from '../kit/build.mjs';

const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = { navy: '#071f4a', cyan: '#28cce6', gold: '#e5b762' }, MARK = { type: 'image/svg+xml', text: '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="40" height="20" fill="red"><path d="M0 0h9"/></svg>' }, ART = { mark: MARK, cite: MARK };
const site = (r = {}, more = {}) => ({ name: 'Atlas', tagline: 'Maps & more', nav: [{ href: 'docs/', label: 'Read "it"' }, { label: 'More', items: [{ href: 'a/', label: 'A', note: '' }, { href: 'b/', label: 'B', note: '' }] }], cite: { page: 'cite.html' },
  license: { page: 'license.html', text: 'LICENSE' }, footer: { milestones: 'plans/', whatsNew: 'https://example.com/news', builtWith: { omit: 'Nothing.' }, github: { omit: 'Private.' }, reportProblem: { omit: 'Private.' } }, readme: { tldr: 'Maps.', ...r }, ...more });
const make = (old = '', r, more) => readme(site(r, more), old, ART, C, 'https://example.org/atlas/');

test('with no more than a TL;DR, it has the whole masthead, buttons, and the footer', () => {
  const t = make()['README.md'], links = s => [...s.matchAll(/href="([^"]*)"/g)].map(m => m[1].replace('https://example.org/atlas/', '@'));
  const [top, foot] = t.split(END);
  assert.deepEqual(links(top), ['@', '@docs/', '@a/', '@cite.html', '@docs/', '@a/', '@b/', '@']);
  assert.deepEqual([...top.matchAll(/alt="([^"]*)"/g)].slice(0, 4).map(m => m[1]), ['Atlas: Maps &amp; more', 'Read &quot;it&quot;', 'More', 'How to cite']);
  assert.deepEqual(links(foot), ['https://example.com/news', '@plans/', '@license.html']);
});

test('the first time, everything there was is kept, between the two parts', () => {
  const old = '# Atlas\n\nMy own words.\n', t = make(old)['README.md'];
  assert.ok(t.startsWith(START) && t.includes(`${END}\n\n${old}\n${FOOT}`) && t.endsWith(FOOT_END + '\n'));
});

test('again, it changes only its own parts, and a second time changes nothing', () => {
  const mine = '\n\nMy own words, and $& and $1.\n\n', one = 'Above.\n\n' + make('')['README.md'].replace(`${END}\n\n`, () => END + mine) + 'Below.\n';
  const two = make(one, { tldr: 'Charts, for $1.' })['README.md'];
  assert.ok(two.startsWith('Above.\n\n' + START) && two.includes(END + mine + FOOT) && two.endsWith(FOOT_END + '\nBelow.\n'));
  assert.match(two, /Charts, for \$1\./);
  assert.doesNotMatch(two, /\nMaps\.\n/);
  assert.equal(make(two, { tldr: 'Charts, for $1.' })['README.md'], two);
});

test('a marker that is gone, doubled, or out of order stops it, and nothing is guessed', () => {
  const t = make('')['README.md'];
  for (const bad of [t.replace(END, ''), t.replace(START, ''), t.replace(FOOT, ''), t.replace(FOOT_END, ''), t + t, [FOOT, FOOT_END, START, END].join('\n')]) assert.throws(() => make(bad), e => /four masthead lines/.test(e.wrong[0]));
});

test('the masthead has the site’s own height, no rounded corners, and fills each row exactly', () => {
  for (const nav of [[], site().nav, ['Gallery', 'Documents', 'Examples', 'Everything else'].map(label => ({ label, href: 'x/' }))]) for (const cite of [{ page: 'c.html' }, false]) {
    const rows = mastheadPictures(site({}, { nav, cite }), ART, C), all = rows.flat();
    for (const row of rows) assert.equal(row.reduce((t, p) => t + p.percent, 0), 100);
    assert.equal(all.filter(p => p.file.startsWith('menu')).length, nav.length, 'no menu is dropped');
    assert.equal(all.some(p => p.file === 'cite'), !!cite);
    for (const p of all) { assert.match(p.wide, /^<svg [^>]*height="78"/); assert.match(p.small, /^<svg [^>]*height="56"/); assert.doesNotMatch(p.wide + p.small, /\srx=|<script|\son[a-z]+=|undefined|NaN|<\?xml/); }
  }
  assert.equal(mastheadPictures(site({}, { nav: ['Gallery', 'Documents', 'Examples', 'Everything else'].map(label => ({ label, href: 'x/' })) }), ART, C).length, 2, 'many menus have a row of their own');
  assert.throws(() => mastheadPictures(site({}, { nav: Array(12).fill({ label: 'Everything', href: 'x/' }) }), ART, C), e => /no room/.test(e.wrong[0]));
});

test('a long name is made smaller to fit, the logo is drawn in, and a button is as wide as its words', () => {
  const name = n => mastheadPictures(site({}, { name: n }), ART, C)[0][0].wide, px = n => +/font-size="([\d.]+)"/.exec(name(n))[1], wide = s => +/width="(\d+)"/.exec(buttonPicture(s, true, C))[1];
  assert.equal(px('Atlas'), 24);
  assert.ok(px('A very long name for a project, and then some more') < 20);
  assert.match(name('Atlas'), /viewBox="0 0 40 20" fill="red"><path/);
  assert.match(mastheadPictures(site(), { ...ART, mark: { type: 'image/png', base64: 'AAAA' } }, C)[0][0].wide, /<image [^>]*href="data:image\/png;base64,AAAA"/);
  assert.ok(wide('Read all of the documents') > wide('Try it'));
});

test('a picture of your own goes under the masthead, not in place of it, and the colors are the site’s', () => {
  const out = make('', { banner: { src: 'pic.jpg', alt: 'A map.' } });
  assert.ok('site/readme/masthead-name.svg' in out);
  assert.match(out['README.md'], /src="pic\.jpg" width="100%" alt="A map\."/);
  assert.deepEqual(colors([':root { --navy: #071f4a; --cyan: #28cce6; --gold: #e5b762; }', ':root { --navy: #4a1f0f; }']), { ...C, navy: '#4a1f0f' });
});

test('what is missing is said', () => {
  for (const [r, says] of [[{ url: 'example.org' }, /readme\.url/], [{ buttons: [] }, /one to four buttons/], [{ tldr: ' ' }, /tldr is missing/], [{ buttons: [{ href: 'x' }] }, /needs a label/], [{ banner: { src: 'x.jpg' } }, /alt/]]) assert.throws(() => make('', r), e => says.test(e.wrong[0]));
});

test('in a project: the builder writes it, and the check finds it out of date or with a dead button', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(here, 'example'), dir, { recursive: true });
  fs.cpSync(path.join(here, 'kit'), path.join(dir, 'site/kit'), { recursive: true });
  const config = path.join(dir, 'site/site.json'), file = path.join(dir, 'README.md'), builder = path.join(dir, 'site/kit/build.mjs'), { kit, ...own } = JSON.parse(fs.readFileSync(config, 'utf8'));
  fs.writeFileSync(config, JSON.stringify(own));
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(END, END + '\n\nMine.'));
  execFileSync(process.execPath, [builder]);
  assert.match(fs.readFileSync(file, 'utf8'), /\n\nMine\.\n/);
  assert.deepEqual(await checkSite(dir), []);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('boils water', 'boils milk'));
  assert.match((await checkSite(dir)).join('\n'), /README\.md is out of date/);
  fs.writeFileSync(config, JSON.stringify({ ...own, readme: { ...own.readme, buttons: [{ href: 'gone/', label: 'Go' }] } }));
  assert.deepEqual(await checkSite(dir), ['README.md: nothing at https://randal-cox.github.io/masthead.inator/example/gone/']);
  fs.writeFileSync(config, JSON.stringify(own));
  fs.writeFileSync(file, START + '\n');
  const run = spawnSync(process.execPath, [builder], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.equal(run.stderr.trim().split('\n').length, 1);
});
