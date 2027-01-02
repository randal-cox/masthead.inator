// The kit on the example project: copied in as a project copies it, built, and checked.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build, checkSite, readCitation, citations } from '../kit/build.mjs';
import { masthead, footer, rooted } from '../kit/pages.mjs';
import { STARTS, readNav, contrast, files } from '../try/settings.mjs';

const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
function project(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'masthead-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(here, 'example'), dir, { recursive: true });
  fs.cpSync(path.join(here, 'kit'), path.join(dir, 'site/kit'), { recursive: true });
  const config = path.join(dir, 'site/site.json'), { kit, ...site } = JSON.parse(fs.readFileSync(config, 'utf8'));
  fs.writeFileSync(config, JSON.stringify(site));   // a copy in site/kit/ needs no kit
  execFileSync(process.execPath, [path.join(dir, 'site/kit/build.mjs')]);
  return dir;
}

test('the example builds, nothing on it is wrong, and every page has one masthead and footer', async t => {
  const dir = project(t), pages = Object.entries(await build(dir)).filter(([f]) => f.endsWith('.html'));
  assert.deepEqual(await checkSite(dir), []);
  assert.deepEqual(pages.map(([f]) => f).sort(), ['guide/index.html', 'index.html', 'milestones/index.html', 'site/built-with.html', 'site/cite.html', 'site/license.html', 'try/index.html', 'whats-new/index.html']);
  for (const [f, html] of pages) for (const c of ['mast', 'foot']) assert.equal(html.split(`class="${c}"`).length, 2, `${f}: ${c}`);
});

test('this site and the example beside it have nothing wrong with them', async () => {
  assert.deepEqual(await checkSite(here), []);
  assert.deepEqual(await checkSite(path.join(here, 'example')), []);
});

test('Try it: menus as lines, a warning color, and files a project can use', async t => {
  assert.deepEqual(readNav('A = a/\n\nDocs\n  G = g.html = how\nB'), [{ href: 'a/', label: 'A' }, { label: 'Docs', items: [{ href: 'g.html', label: 'G', note: 'how' }] }, { href: '#', label: 'B' }]);
  assert.ok(contrast('#000000', '#ffffff') === 21 && contrast('#ffe066', '#cfdef4') < 4.5);
  assert.equal(files(STARTS.masthead).css, '');
  const f = files({ ...STARTS.kettle, name: 'O"Kettle\\', nav: '' }), dir = project(t);
  fs.writeFileSync(path.join(dir, 'site/site.json'), f.config);
  fs.writeFileSync(path.join(dir, 'site/site.css'), f.css);
  execFileSync(process.execPath, [path.join(dir, 'site/kit/build.mjs')]);
  assert.deepEqual(await checkSite(dir), []);
  assert.match(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), /O&quot;Kettle\\<\/strong>[^]*|site\/site\.css/);
});

test('a page out of date, a dead link, a picture with no words, and anything inline are said', async t => {
  const dir = project(t), home = path.join(dir, 'site/pages/home.html');
  fs.appendFileSync(home, '<a href="@nowhere.html">x</a><img src="@site/mark.svg"><p style="color:red">x</p>\n');
  const wrong = (await checkSite(dir)).join('\n');
  for (const w of [/index\.html is out of date/, /nothing at nowhere\.html/, /no alt/, /something inline/]) assert.match(wrong, w);
});

test('How to cite comes from CITATION.cff, with ORCIDs where there are any', () => {
  const c = readCitation(fs.readFileSync(path.join(here, 'example/CITATION.cff'), 'utf8'));
  assert.equal(c.version, '1.0.0');
  assert.deepEqual(citations(c).map(([n]) => n), ['APA', 'Chicago', 'MLA', 'BibTeX']);
  assert.doesNotMatch(JSON.stringify(citations(c)), /ORCID/);
  c.authors[0].orcid = '0000-0002-1825-0097';
  for (const [n, text] of citations(c)) assert.match(text, /0000-0002-1825-0097/, n);
});

test('the kit names no project of its own', () => {
  for (const f of fs.readdirSync(path.join(here, 'kit')).filter(f => f !== 'README.md')) assert.doesNotMatch(fs.readFileSync(path.join(here, 'kit', f), 'utf8'), /draft\.inator|cite\.inator/i, f);
});

test('the masthead and footer alone are the ones on every page, with addresses for where the page is', async () => {
  const site = JSON.parse(fs.readFileSync(path.join(here, 'site/site.json'), 'utf8')), page = (await build(here))['gallery/index.html'];
  for (const part of [masthead(site), footer(site)]) assert.ok(page.includes(rooted(part, '../')));
  assert.doesNotMatch(rooted(masthead(site), ''), /"@/);
  assert.match(rooted(masthead(site), '../'), /src="\.\.\/site\/mark\.svg"/);
});

test('application header omits citation and empty navigation, with a configurable brand destination',()=>{
 const html=masthead({name:'Atlas',tagline:'A local workspace',mark:'mark.svg',home:'#main',nav:[],cite:false});
 assert.doesNotMatch(html,/<nav|How to cite/);assert.match(html,/class="brand" href="#main"/);
 const nav=masthead({name:'Atlas',mark:'mark.svg',nav:[{href:'#one',label:'One'}],navLabel:'Workspace',cite:false});assert.match(nav,/aria-label="Workspace"/);assert.match(nav,/href="#one"/);
});
