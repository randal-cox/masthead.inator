import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { footerLinks, FOOTER_ROLES } from '../kit/footer.mjs';
import { footer, masthead } from '../kit/pages.mjs';
import { build } from '../kit/build.mjs';

const site = () => ({ name: 'Atlas', mark: 'mark.svg', nav: [{ label: 'Custom', href: 'custom/' }],
  cite: { page: 'cite.html' }, uses: { page: 'built.html' }, license: { page: 'license.html' },
  footer: { milestones: 'milestones/', whatsNew: 'news/', github: 'https://example.org/repo', reportProblem: 'mailto:help@example.org' } });

test('canonical footer roles, fixed labels and one citation placement', () => {
  const s = site(), html = footer(s);
  assert.deepEqual(footerLinks(s).map(l => l.role), ['milestones', 'whatsNew', 'builtWith', 'license', 'github', 'reportProblem']);
  for (const label of ['Milestones', 'What’s new', 'Built with', 'License', 'GitHub', 'Report a problem']) assert.ok(html.includes(label));
  assert.doesNotMatch(html, /How to cite/);
  assert.match(masthead(s), /How to cite/);
  assert.match(masthead(s), /Custom/);
  s.cite = false; s.footer.cite = 'cite.html';
  assert.match(footer(s), /How to cite/); assert.doesNotMatch(masthead(s), /How to cite/);
});

test('every role rejects missing and blank settings; Milestones cannot be exempted', () => {
  for (const role of Object.keys(FOOTER_ROLES)) for (const value of [undefined, '', ' ', false]) {
    const s = site(); s.footer[role] = value;
    assert.throws(() => footer(s), new RegExp(role));
  }
  const s = site(); s.footer.milestones = { omit: 'No plan.' };
  assert.throws(() => footer(s), /milestones/);
  assert.throws(() => footer({ ...site(), footer: undefined, about: [] }), /named standard/);
});

test('exemptions are explicit and never displayed; configured pages retain their links', () => {
  const s = site(); s.footer.whatsNew = { omit: 'No releases yet.' };
  assert.doesNotMatch(footer(s), /What’s new|No releases/);
  s.footer.builtWith = { omit: 'Skip it.' };
  assert.throws(() => footer(s), /cannot be omitted/);
  delete s.uses; assert.doesNotThrow(() => footer(s));
  s.footer.builtWith = { omit: ' ' }; assert.throws(() => footer(s), /builtWith/);
});

test('duplicate, unsafe, unknown and legacy settings cannot silently replace standard roles', () => {
  for (const href of ['milestones/', 'milestones/index.html', '@milestones/', './milestones/', 'other/../milestones/index.html']) {
    const s = site(); s.footer.whatsNew = href; assert.throws(() => footer(s), /Duplicate/);
  }
  for (const href of ['javascript:alert(1)', '//example.org', '#', 'bad link', 'https://']) {
    const s = site(); s.footer.github = href; assert.throws(() => footer(s), /github/);
  }
  const s = site(); s.footer.extra = [{ href: 'other/', label: 'Milestones' }];
  assert.throws(() => footer(s), /named footer role/);
  s.footer.extra = [{ href: 'news/', label: 'Updates' }]; assert.throws(() => footer(s), /Duplicate/);
  delete s.footer.extra; s.footer.typo = 'x'; assert.throws(() => footer(s), /Unknown/);
  delete s.footer.typo; s.about = [{ href: 'x', label: 'X' }]; assert.throws(() => footer(s), /Move site.about/);
});

async function fixture(t, destination) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'masthead-footer-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'site'), { recursive: true });
  const settings = site(); delete settings.license; delete settings.uses; settings.cite = false;
  settings.footer.builtWith = settings.footer.license = settings.footer.cite = { omit: 'Not applicable in this fixture.' };
  settings.footer.milestones = destination; settings.pages = [{ path: 'milestones/index.html', title: 'Milestones', description: '', body: () => '<h1 id="ready">Milestones</h1>' }, { path: 'news/index.html', title: 'News', description: '', body: () => '<h1>News</h1>' }];
  // Functions need a module expression rather than JSON serialization.
  fs.writeFileSync(path.join(root, 'site/site.config.mjs'), `export default ${JSON.stringify({ ...settings, pages: [] })};` .replace(/"pages":\[\]/, `"pages":[{path:'milestones/index.html',title:'Milestones',description:'',body:()=>'<h1 id="ready">Milestones</h1>'},{path:'news/index.html',title:'News',description:'',body:()=>'<h1>News</h1>'}]`));
  return root;
}

test('build accepts generated local pages and validates their HTML anchors', async t => {
  const root = await fixture(t, 'milestones/#ready');
  assert.ok((await build(root))['milestones/index.html']);
});

test('build fails before output for missing local pages, anchors and escaping paths', async t => {
  for (const [href, error] of [['missing/', /no local page/], ['milestones/#missing', /no anchor/], ['../outside.html', /leaves the site/]]) {
    const root = await fixture(t, href);
    await assert.rejects(build(root), error);
    assert.equal(fs.existsSync(path.join(root, 'milestones/index.html')), false);
  }
});

test('an unrendered Markdown source does not establish an HTML footer route', async t => {
  const root = await fixture(t, 'milestones.html');
  fs.writeFileSync(path.join(root, 'milestones.md'), '# Milestones\n');
  await assert.rejects(build(root), /no local page/);
  fs.writeFileSync(path.join(root, 'milestones.md'), '---\nlayout: default\n---\n# Milestones\n');
  assert.ok(await build(root));
  fs.writeFileSync(path.join(root, 'milestones.md'), '---\npermalink: /different.html\n---\n# Milestones\n');
  await assert.rejects(build(root), /no local page/);
});
