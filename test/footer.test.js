// The footer's standard links: none can be forgotten, blank, repeated, or dead.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { STANDARD, readFooter, footerLinks } from '../kit/footer.mjs';
import { footer, masthead } from '../kit/pages.mjs';
import { build, checkFooter, checkSite } from '../kit/build.mjs';
import { footerOf, repoOf } from '../try/settings.mjs';

const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = (set = {}, rest = {}) => ({ name: 'Atlas', mark: 'mark.svg', nav: [{ label: 'Maps', href: 'maps/' }],
  cite: { page: 'cite.html' }, uses: { page: 'built.html' }, license: { page: 'license.html' }, ...rest,
  footer: { whatsNew: 'news/', milestones: 'milestones/', github: 'https://example.org/repo', reportProblem: 'mailto:help@example.org', ...set } });
const wrong = (set, rest) => readFooter(site(set, rest)).wrong.join('\n');
const labels = s => footerLinks(s).map(l => l.label);

test('the standard links, in one order, whatever order they are set in; How to cite is in the masthead', () => {
  const s = site();
  s.footer = Object.fromEntries(Object.entries(s.footer).reverse());
  assert.deepEqual(labels(s), ['What’s new', 'Milestones', 'Built with', 'License', 'GitHub', 'Report a problem']);
  assert.equal(footer(s).match(/<a /g).length, 6);
  assert.match(masthead(s), /Maps[^]*How to cite/);
});

test('with no How to cite in the masthead, the footer has it, or says why not', () => {
  const s = site({ cite: 'cite.html' }, { cite: false });
  assert.match(footer(s), /How to cite/);
  assert.doesNotMatch(masthead(s), /How to cite/);
  assert.match(wrong({}, { cite: false }), /footer\.cite is missing/);
});

test('every standard link that is missing or blank is named, all at once', () => {
  const bare = { name: 'Atlas', footer: {} }, { wrong: all } = readFooter(bare);
  assert.equal(all.length, Object.keys(STANDARD).length);
  for (const k of Object.keys(STANDARD)) assert.ok(all.some(w => w.startsWith(`footer.${k} is missing`)), k);
  for (const k of ['whatsNew', 'milestones', 'github', 'reportProblem']) for (const v of [undefined, null, '', ' ', false]) assert.match(wrong({ [k]: v }), new RegExp(`footer\\.${k} is missing`));
  assert.throws(() => footer(bare), e => e.wrong.length === all.length);
});

test('a link can be left out with a reason, which readers never see; Milestones can’t', () => {
  assert.doesNotMatch(footer(site({ whatsNew: { omit: 'No releases yet.' } })), /What’s new|No releases/);
  for (const omit of ['', ' ', true, undefined]) assert.match(wrong({ github: { omit } }), /footer\.github is left out with no reason/);
  assert.match(wrong({ milestones: { omit: 'None.' } }), /footer\.milestones can’t be left out/);
});

test('a page the kit writes is linked from its own setting, and is not set twice', () => {
  for (const v of ['elsewhere.html', { omit: 'Shy.' }]) assert.match(wrong({ license: v }), /footer\.license is not needed: License goes to license\.page/);
});

test('two links to one place, however it is written', () => {
  for (const v of ['milestones/', 'milestones', 'milestones/index.html', '@milestones/', './milestones/', 'x/../milestones/']) assert.match(wrong({ whatsNew: v }), /footer\.milestones goes to the same place as footer\.whatsNew/, v);
  assert.match(wrong({ whatsNew: 'license.html' }), /license\.page goes to the same place as footer\.whatsNew/);
  assert.equal(wrong({ github: 'https://example.org/repo', reportProblem: 'https://example.org/repo/issues' }), '');
});

test('an address a link can’t use, and a setting that isn’t one', () => {
  for (const v of ['javascript:alert(1)', '//example.org', '/news', '#', 'two words', 'https://', 'a%']) assert.match(wrong({ github: v }), /footer\.github is not an address/, v);
  assert.match(wrong({ milestone: 'm/' }), /footer\.milestone is not one of/);
});

test('more links come last, and can’t stand in for a standard one', () => {
  assert.equal(labels(site({ more: [{ href: 'team/', label: 'Team' }] })).at(-1), 'Team');
  assert.match(wrong({ more: [{ href: 'x/', label: "what's new" }] }), /footer\.more\[0\] is a standard link/);
  assert.match(wrong({ more: [{ href: 'news/', label: 'News' }] }), /footer\.more\[0\] goes to the same place as footer\.whatsNew/);
  assert.match(wrong({ more: [{ href: 'x/' }] }), /needs a label/);
  assert.match(wrong({ more: 'x/' }), /is a list/);
});

test('an older config, with about, is told what to do', () => {
  const old = { name: 'Atlas', about: [{ href: 'license.html', label: 'License' }] };
  assert.match(readFooter(old).wrong[0], /name its links in footer, in place of about/);
  assert.match(readFooter({ ...site(), about: old.about }).wrong[0], /about is no longer used/);
  assert.doesNotThrow(() => masthead({ ...old, mark: 'm.svg' }));   // the masthead alone needs no footer
});

function folder(t, files = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'footer-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const [f, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), text); }
  return root;
}

test('a link to a local page that isn’t there, or to a part of it that isn’t', t => {
  const root = folder(t, { 'news/index.html': '<h1 id="top">', 'built.html': '', 'license.html': '', 'plans.md': '# Plans', '../footer-outside.html': '' });
  t.after(() => fs.rmSync(path.join(root, '../footer-outside.html'), { force: true }));
  const look = (set, docs) => checkFooter(root, site({ whatsNew: 'news/', ...set }, { docs }), { 'milestones/index.html': '<h2 id="next">' });
  assert.deepEqual(look({}), []);
  assert.deepEqual(look({ whatsNew: 'news/#top', milestones: 'milestones/?a=1#next' }), []);
  assert.deepEqual(look({ milestones: 'gone.html' }), ['The footer\'s Milestones: nothing at gone.html']);
  assert.deepEqual(look({ milestones: 'milestones/#gone' }), ['The footer\'s Milestones: no id="gone" at milestones/#gone']);
  assert.match(look({ milestones: '../footer-outside.html' })[0], /nothing at/);
  // A Markdown file is a page only where GitHub Pages makes one of it, which is what `docs` says.
  assert.match(look({ milestones: 'plans.html' })[0], /nothing at plans\.html/);
  assert.deepEqual(look({ milestones: 'plans.html' }, true), []);
});

test('the builder writes nothing, and says why, when a link is missing or dead', async t => {
  for (const [from, to, says] of [["milestones: 'milestones/', ", '', /^footer\.milestones is missing/], ["milestones: 'milestones/'", "milestones: 'gone/'", /^The footer's Milestones: nothing at gone\//]]) {
    const dir = folder(t), config = path.join(dir, 'site/site.config.mjs');
    fs.cpSync(path.join(here, 'example'), dir, { recursive: true });
    fs.cpSync(path.join(here, 'kit'), path.join(dir, 'site/kit'), { recursive: true });
    const text = fs.readFileSync(config, 'utf8').replace(/^  kit: .*\n/m, '');
    assert.ok(text.includes(from));
    fs.writeFileSync(config, text.replace(from, to));
    fs.rmSync(path.join(dir, 'index.html'));
    const run = spawnSync(process.execPath, [path.join(dir, 'site/kit/build.mjs')], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stderr, says);
    assert.doesNotMatch(run.stderr, /\n\s+at /);   // sentences, not a stack
    assert.equal(fs.existsSync(path.join(dir, 'index.html')), false);
    assert.match((await checkSite(dir))[0], says);
    await assert.rejects(build(dir), e => says.test(e.wrong[0]));
  }
});

test('Try it writes a footer with nothing wrong, with a repository or without, and while one is typed', () => {
  for (const repo of ['', 'https://git', 'https://github.com/you/kettle', 'https://github.com/you/kettle/', '" onclick="x']) assert.deepEqual(readFooter({ name: 'K', cite: { page: 'c.html' }, license: { page: 'l.html' }, footer: footerOf({ repo }) }).wrong, [], repo);
  assert.equal(repoOf('https://github.com/you/kettle/'), 'https://github.com/you/kettle');
});
