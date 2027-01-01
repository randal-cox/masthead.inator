// The site kit's builder: one masthead, footer, and look round a project's own words. It reads site/site.config.mjs
// and CITATION.cff, and writes the pages the config names, How to cite, and the layout GitHub Pages puts round the
// Markdown documents. No packages: Node alone.
//   node site/kit/build.mjs            writes them
//   node site/kit/build.mjs --check    says which are out of date, and fails if any is
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { OUT, readCitation, citeBody, notices, licenseBody, usesBody, shell, rooted } from './pages.mjs';
import { footerLinks } from './footer.mjs';

export { esc, readCitation, citations } from './pages.mjs';

/** Every page, as { path: html }. `root` is the project's folder. */
export async function build(root) {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const site = (await import(pathToFileURL(path.join(root, 'site/site.config.mjs')).href)).default, c = site.cite ? readCitation(read('CITATION.cff')) : null;
  const out = {}, put = (file, page) => { out[file] = rooted(shell(site, page), '../'.repeat(file.split('/').length - 1)); };
  for (const p of site.pages) put(p.path, { ...p, title: p.home ? p.title : `${p.title} · ${site.name}`, body: (typeof p.body === 'function' ? p.body() : read('site/pages/' + p.body)).trimEnd() });
  if (site.cite) put(site.cite.page, { title: `How to cite · ${site.name}`, description: `How to cite ${c.title}, in APA, Chicago, MLA, and BibTeX.`, body: citeBody(site, c) });
  if (site.license) put(site.license.page, { title: `License · ${site.name}`, description: `The license of ${site.name}.`, body: licenseBody(site, read(site.license.text), read) });
  if (site.uses) put(site.uses.page, { title: `Built with · ${site.name}`, description: `The projects ${site.name} is built with, and their licenses.`, body: usesBody(site, read) });
  if (site.uses?.notices) out[site.uses.notices] = notices(site, read);
  if (site.docs) out['_layouts/default.html'] = rooted(shell(site, { kind: 'docs', csp: false,
    title: `{% if page.title %}{{ page.title | strip_html | escape }} · {% endif %}${site.name}`, description: '{{ site.description | escape }}',
    body: '    <article class="wrap doc">\n{{ content }}\n    </article>' }), "{{ '/' | relative_url }}");
  // Validate generated targets before writing anything, not only on a later --check.
  for (const item of [...footerLinks(site), ...(site.cite ? [{ href: site.cite.page }] : [])]) {
    const href = item.href.replace(/^@/, '');
    if (OUT.test(href)) continue;
    const [raw, fragment] = href.split('#'), target = decodeURIComponent(raw.split('?')[0]);
    const absolute = path.resolve(root, target);
    if (absolute !== path.resolve(root) && !absolute.startsWith(path.resolve(root) + path.sep)) throw Error(`Footer target leaves the site: ${href}`);
    const candidates = [target, target.replace(/\/$/, '') + '/index.html'];
    // Only a Markdown page with front matter establishes a Jekyll HTML route.
    // An ordinary README or changelog file does not establish a published .html URL.
    const markdown = target.endsWith('.html') ? target.replace(/\.html$/, '.md') : null;
    if (markdown && fs.existsSync(path.join(root, markdown))) {
      const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(read(markdown));
      const permalink = header && /^permalink:\s*['"]?([^'"\r\n]+?)['"]?\s*$/m.exec(header[1]);
      if (header && !fragment && (!permalink || permalink[1].replace(/^\//, '') === target)) candidates.push(markdown);
    }
    const file = candidates.find(f => Object.hasOwn(out, f) || fs.existsSync(path.join(root, f)) && fs.statSync(path.join(root, f)).isFile());
    if (!file) throw Error(`Footer has no local page at ${href}`);
    const content = out[file] ?? read(file);
    if (fragment && file.endsWith('.html') && ![...content.matchAll(/\b(?:id|name)=["']([^"']*)["']/g)].some(m => m[1] === decodeURIComponent(fragment))) throw Error(`Footer has no anchor at ${href}`);
  }
  return out;
}

/** What is wrong with the site, as sentences (none: nothing). For the project's own tests. */
export async function checkSite(root) {
  const wrong = [], pages = await build(root);
  for (const [f, html] of Object.entries(pages)) {
    const at = path.join(root, f);
    if (!fs.existsSync(at) || fs.readFileSync(at, 'utf8') !== html) wrong.push(`${f} is out of date: run node site/kit/build.mjs`);
    if (!/\.html$/.test(f)) continue;
    if (/\son[a-z]+=|\sstyle=|<style|<script(?![^>]*\ssrc=)/i.test(html)) wrong.push(`${f}: something inline, which its Content Security Policy refuses`);
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(img)) wrong.push(`${f}: no alt: ${img}`);
    for (const [, u] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      if (OUT.test(u)) continue;
      const liquid = "{{ '/' | relative_url }}", rel = (u.startsWith(liquid) ? u.slice(liquid.length) : path.posix.join(path.posix.dirname(f), u)).split(/[?#]/)[0];
      const p = path.join(root, rel), has = x => fs.existsSync(path.join(p, x));
      const ok = pages[rel] || (fs.existsSync(p) ? !fs.statSync(p).isDirectory() || has('index.html') || has('README.md') : fs.existsSync(p.replace(/\.html$/, '.md')));
      if (!ok) wrong.push(`${f}: nothing at ${u}`);
    }
  }
  return wrong;
}

// The project the kit is in: the nearest folder above it with a site/site.config.mjs.
function rootOf(dir) {
  for (let d = dir; ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'site/site.config.mjs'))) return d;
    if (d === path.dirname(d)) throw new Error('No site/site.config.mjs in any folder above the kit.');
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = rootOf(path.dirname(fileURLToPath(import.meta.url)));
  if (process.argv.includes('--check')) { const w = await checkSite(root); w.forEach(x => console.error(x)); process.exitCode = w.length ? 1 : 0; } else {
    for (const [f, html] of Object.entries(await build(root))) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), html); console.log(f); }
  }
}
