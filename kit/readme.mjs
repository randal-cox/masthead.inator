// The top of a project's README on GitHub: its masthead, a few big buttons, and a short TL;DR, from the settings the site
// already has. GitHub takes styling out of a README, so the masthead and the buttons are pictures that are links, each with
// words for people who can't see it. They carry their own background, so they are right in light and dark. Pure.
import { esc, OUT } from './pages.mjs';

export const START = '<!-- masthead:top · written by the site kit from `readme` in site/site.config.mjs. Change it there. -->';
export const END = '<!-- masthead:end · everything below is yours. -->';
const HEAD = /<!-- masthead:top\b[^]*?-->/g, TAIL = /<!-- masthead:end\b[^]*?-->/g;
const stop = s => { throw Object.assign(new Error(s), { wrong: [s] }); };
const SERIF = 'Georgia, \'Times New Roman\', serif', SANS = '-apple-system, \'Segoe UI\', Helvetica, Arial, sans-serif';

/** The site's own colors: the last stylesheet that sets one wins, as in a browser. */
export const colors = sheets => Object.fromEntries(['navy', 'cyan', 'gold'].map(k => [k, sheets.map(s => new RegExp(`--${k}:\\s*(#[0-9a-f]{3,8})\\b`, 'i').exec(s)?.[1]).filter(Boolean).at(-1)]));

// The logo, drawn inside another picture. `mark` is { type, text } for an SVG, or { type, base64 } for any other.
function logo(mark, x, y, size) {
  const at = `x="${x}" y="${y}" width="${size}" height="${size}"`;
  if (mark.type !== 'image/svg+xml') return `<image ${at} href="data:${mark.type};base64,${mark.base64}"/>`;
  const [, attrs, inner] = /<svg\b([^>]*)>([^]*)<\/svg>/i.exec(mark.text) || stop('The logo is not an SVG picture the README can use.');
  const one = k => new RegExp(`\\s${k}="([^"]*)"`).exec(attrs)?.[1];
  const box = one('viewBox') || `0 0 ${parseFloat(one('width')) || 64} ${parseFloat(one('height')) || 64}`;
  const rest = attrs.replace(/\s(?:xmlns|viewBox|width|height|x|y|role|aria-[a-z]+|class|id)="[^"]*"/g, '');
  return `<svg ${at} viewBox="${box}"${rest}>${inner}</svg>`;
}
/** The masthead as a picture. */
export function mastheadPicture(site, mark, c) {
  const fit = (s, most, each) => Math.min(most, Math.floor(1040 / (Math.max(1, s.length) * each)));
  const name = fit(site.name, 72, .56), line = fit(site.tagline || '', 36, .54);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="200" viewBox="0 0 1280 200"><rect width="1280" height="200" rx="14" fill="${c.navy}"/><rect x="40" y="194" width="1200" height="6" rx="3" fill="${c.cyan}"/>${logo(mark, 44, 34, 128)}<text x="204" y="${site.tagline ? 100 : 122}" font-family="${SERIF}" font-size="${name}" fill="#ffffff">${esc(site.name)}</text>${site.tagline ? `<text x="206" y="154" font-family="${SANS}" font-size="${line}" font-weight="600" fill="#a5c2e4">${esc(site.tagline)}</text>` : ''}</svg>\n`;
}
/** A button as a picture. The first is filled with the site's gold, and the others with its navy. */
export function buttonPicture(label, first, c) {
  const w = Math.round(64 + [...label].length * 13.8);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="64" viewBox="0 0 ${w} 64"><rect x="2" y="2" width="${w - 4}" height="60" rx="12" fill="${first ? c.gold : c.navy}" stroke="${c.gold}" stroke-width="3"/><text x="${w / 2}" y="41" text-anchor="middle" font-family="${SANS}" font-size="25" font-weight="700" fill="${first ? c.navy : '#ffffff'}">${esc(label)}</text></svg>\n`;
}

/** The README and its pictures, as { path: text }. `old` is the README there is now ('' for none). */
export function readme(site, old, mark, c) {
  const r = site.readme, folder = r.folder || 'site/readme/', out = {};
  if (!/^https:\/\/\S+\/$/.test(r.url || '')) stop('readme.url is the site’s own address, which starts with https:// and ends with /.');
  if (!r.buttons?.length || r.buttons.length > 4) stop('readme.buttons needs one to four buttons, the docs first.');
  if (!String(r.tldr || '').trim()) stop('readme.tldr is missing: a few sentences that say what the project is for.');
  for (const l of [...r.buttons, ...(r.links || [])]) if (!l.label?.trim() || !l.href?.trim()) stop('Each of readme’s buttons and links needs a label and an address.');
  const to = href => esc(OUT.test(href) ? href : r.url + href.replace(/^@/, ''));
  const button = (b, i) => {
    const file = `${folder}button-${i + 1}.svg`;
    out[file] = buttonPicture(b.label, !i, c);
    return `  <a href="${to(b.href)}"><img src="${esc(file)}" height="56" alt="${esc(b.label)}"></a>`;
  };
  if (!r.banner) out[folder + 'masthead.svg'] = mastheadPicture(site, mark, c);
  const top = r.banner || { src: folder + 'masthead.svg', alt: site.name + (site.tagline ? ': ' + site.tagline : '') };
  if (!top.src || !top.alt?.trim()) stop('readme.banner needs src, and alt: what it shows, in words.');
  const words = `${START}
<h1><a href="${esc(r.url)}"><img src="${esc(top.src)}" width="100%" alt="${esc(top.alt)}"></a></h1>

<p align="center">
${r.buttons.map(button).join('\n')}
</p>
${r.links?.length ? `\n<p align="center">${r.links.map(l => `<a href="${to(l.href)}">${esc(l.label)}</a>`).join(' · ')}</p>\n` : ''}
## TL;DR

${r.tldr.trim()}

${END}`;
  const heads = [...old.matchAll(HEAD)], tails = [...old.matchAll(TAIL)];
  if (!heads.length && !tails.length) out['README.md'] = words + '\n' + (old.trim() ? '\n' + old : '');   // the first time: all there was is kept, below
  else if (heads.length === 1 && tails.length === 1 && heads[0].index < tails[0].index) out['README.md'] = old.slice(0, heads[0].index) + words + old.slice(tails[0].index + tails[0][0].length);
  else stop('README.md should have one masthead:top line, and one masthead:end line after it. Put back the one that is gone, or take out both to start again.');
  return out;
}
