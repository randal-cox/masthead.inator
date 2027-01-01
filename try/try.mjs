// Try it: the boxes, the site they make (drawn by the kit's own shell), and the two files to copy.
import { shell, rooted, esc } from '../kit/pages.mjs';
import { STARTS, readNav, contrast, files, footerOf, repoOf } from './settings.mjs';

const $ = id => document.getElementById(id), root = new URL('../', import.meta.url).href;
const BOXES = ['name', 'tagline', 'navy', 'cyan', 'gold', 'repo', 'nav'];
let mark, wait;

const settings = () => Object.fromEntries(BOXES.map(k => [k, $(k).value]));
function start() {
  const s = STARTS[$('start').value];
  for (const k of BOXES) $(k).value = s[k];
  $('logo').value = '';
  mark = root + s.mark;
  draw();
}
function draw() {
  $('said').textContent = '';
  const s = settings();
  const html = shell({ kit: 'kit/', name: s.name, tagline: s.tagline, mark: 'MARK', icon: 'site/icon.svg', nav: readNav(s.nav), cite: { page: 'site/cite.html' }, footer: footerOf(s), license: { page: 'site/license.html' } },
    { kind: 'home', csp: false, title: esc(s.name), description: '', body: `<section class="hero"><div class="wrap"><div><h1>${esc(s.name) || 'Your project'}</h1><p class="lede">Your own words go here.</p><p class="go"><a class="button" href="@try/">Try it</a></p></div></div></section>
<section class="wrap tldr"><h2>Why use it</h2><p>The rest of the page is yours to write.</p></section>` });
  $('site').srcdoc = rooted(html, root).replace(root + 'MARK', () => esc(mark));
  const f = files(s);
  $('config').textContent = f.config;
  $('css').textContent = f.css || '/* Not needed: these are the colors it comes with. */';
  $('repo-said').textContent = s.repo.trim() && !repoOf(s.repo) ? 'The whole address, such as https://github.com/you/your-project.' : '';
  $('contrast').textContent = contrast(s.navy, '#cfdef4') < 4.5 ? 'This masthead color is too light for its pale words. Try a darker one.' : '';
}
// A scripted page's own colors: set on its root, since a style in the text would be inline.
$('site').addEventListener('load', () => {
  const doc = $('site').contentDocument, s = settings();
  for (const k of ['navy', 'cyan', 'gold']) doc.documentElement.style.setProperty('--' + k, s[k]);
  doc.documentElement.style.setProperty('--navy-2', `color-mix(in srgb, ${s.navy} 88%, white)`);
  doc.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    $('said').textContent = `On your site, that link opens ${a.getAttribute('href').replace(root, '') || 'the front page'}.`;
  });
});
$('settings').addEventListener('input', e => {
  if (e.target.id === 'logo') return;
  clearTimeout(wait);
  wait = setTimeout(draw, 200);
});
$('settings').addEventListener('submit', e => e.preventDefault());
$('logo').addEventListener('change', () => {
  const file = $('logo').files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => { mark = r.result; draw(); };
  r.onerror = () => { $('said').textContent = 'That file could not be read.'; };
  r.readAsDataURL(file);
});
$('start').addEventListener('change', start);
$('undo').addEventListener('click', start);
$('width').addEventListener('change', () => { $('site').classList.toggle('phone', $('width').value === 'phone'); });
start();
