// The project's settings: one file to fill out, site/site.json, and what is wrong with it, as sentences. A project that
// works its settings out with a script can keep them in site/site.config.mjs instead. The guide lists every setting.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFooter } from './footer.mjs';

const JSON_FILE = 'site/site.json', SCRIPT = 'site/site.config.mjs';
const GUIDE = 'See “The settings” in the kit’s README.md.';
const fail = wrong => { throw Object.assign(new Error(wrong.join('\n')), { wrong }); };
const isText = s => typeof s === 'string' && !!s.trim();
const has = (root, f) => fs.existsSync(path.join(root, f));

/** Whether a folder is a project's own: it has the settings in it. */
export const isProject = root => has(root, JSON_FILE) || has(root, SCRIPT);

/** The settings, or an error with what is wrong in `wrong`. */
export async function readSettings(root) {
  if (has(root, JSON_FILE) && has(root, SCRIPT)) fail([`There are two files of settings, ${JSON_FILE} and ${SCRIPT}. Take one out.`]);
  let site;
  if (has(root, JSON_FILE)) {
    try { site = JSON.parse(fs.readFileSync(path.join(root, JSON_FILE), 'utf8').replace(/^\uFEFF/, '')); }
    catch (e) { fail([`${JSON_FILE} can’t be read: ${e.message}. Look just before that place for a comma or a quotation mark too many, or missing.`]); }
  } else if (has(root, SCRIPT)) site = (await import(pathToFileURL(path.join(root, SCRIPT)).href)).default;
  else fail([`There is no ${JSON_FILE}. ${GUIDE}`]);
  const wrong = checkSettings(site);
  if (wrong.length && site?.license !== undefined && site.cite !== undefined) wrong.push(...readFooter(site).wrong);   // everything at once; with nothing else wrong, build() says it
  if (wrong.length) fail(wrong);
  return site;
}

// Every setting there is. What is needed says what it is for, and `off` is how to go without one that can be.
const NEEDED = {
  name: ['the project’s name'], tagline: ['the line under the name', s => typeof s === 'string', '""'], mark: ['the logo’s file'], icon: ['the file of the picture in the browser’s tab'],
  cite: ['{ "page": … }, where How to cite goes', s => isText(s?.page), 'false'], license: ['{ "page": …, "text": … }, where License goes, and the license’s file', s => isText(s?.page) && isText(s?.text), 'false'],
  footer: ['the links at the foot of every page', s => s && typeof s === 'object'], readme: ['{ "tldr": … }, for the top of README.md', s => isText(s?.tldr) || isText(s?.omit), '{ "omit": "why" }'],
  pages: ['the list of pages with words of your own', s => Array.isArray(s) && s.length > 0]
};
const OPTIONAL = ['nav', 'uses', 'styles', 'docs', 'kit', 'note', 'home', 'navLabel', 'about'];   // about: the footer says what became of it

/** What is wrong with the settings, as sentences. What the footer and the licenses lack, they say themselves. */
export function checkSettings(site) {
  if (!site || typeof site !== 'object' || Array.isArray(site)) return [`The settings are not a list of names and values. ${GUIDE}`];
  const wrong = [], known = [...Object.keys(NEEDED), ...OPTIONAL];
  for (const k of Object.keys(site)) if (!known.includes(k)) wrong.push(`${k} is not a setting. The settings are ${known.filter(x => x !== 'about').join(', ')}.`);
  for (const [k, [what, ok = isText, off]] of Object.entries(NEEDED)) {
    if (ok(site[k]) || (off === 'false' && site[k] === false)) continue;
    if (k === 'footer' && (site.about || site.footer === undefined)) continue;   // the footer's own check has better words for these
    wrong.push(`${k} is ${site[k] === undefined ? 'missing' : 'not filled in'}: ${what}${off ? `, or ${off} to go without` : ''}.`);
  }
  for (const [i, m] of (site.nav || []).entries()) {
    const at = `nav[${i}]`, items = m?.items;
    if (!isText(m?.label) && !isText(m?.html)) wrong.push(`${at} needs a label.`);
    if (items ? !Array.isArray(items) || !items.length || items.some(x => !isText(x?.label) || !isText(x?.href)) : !isText(m?.href)) wrong.push(items ? `${at} is a menu: each of its items needs a label and an href.` : `${at} needs an href, or items.`);
  }
  for (const [i, p] of (Array.isArray(site.pages) ? site.pages : []).entries()) for (const k of ['path', 'title', 'description', 'body']) if (!isText(p?.[k]) && !(k === 'body' && typeof p?.body === 'function')) wrong.push(`pages[${i}] needs ${k === 'body' ? 'a body: the name of its file in site/pages/' : `a ${k}`}.`);
  return wrong;
}

/** site/site.json, as text, from settings that a script makes. Fails when something in them can't be written down. */
export function toJson(site) {
  const wrong = [], look = (v, at) => {
    if (typeof v === 'function') wrong.push(`${at} is a function. ${/\.body$/.test(at) ? 'Put it in a file of its own in site/pages/, such as gallery.mjs, with “export default”, and give that file’s name here.' : 'Write its answer down instead.'}`);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) look(x, Array.isArray(v) ? `${at}[${k}]` : at ? `${at}.${k}` : k);
  };
  look(site, '');
  if (wrong.length) fail(wrong);
  return JSON.stringify(site, null, 2) + '\n';
}

/** Writes site/site.json from site/site.config.mjs, for a project that is moving, and says what to do next. */
export async function moveToJson(root) {
  if (has(root, JSON_FILE)) fail([`There is a ${JSON_FILE} already.`]);
  if (!has(root, SCRIPT)) fail([`There is no ${SCRIPT} to move from.`]);
  fs.writeFileSync(path.join(root, JSON_FILE), toJson((await import(pathToFileURL(path.join(root, SCRIPT)).href)).default));
  return `Wrote ${JSON_FILE}. Look it over, take out ${SCRIPT}, and build.`;
}
