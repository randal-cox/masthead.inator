// What Try it makes from its boxes. Pure, so test/kit.test.js runs it too.

export const COLORS = { navy: '#071f4a', cyan: '#28cce6', gold: '#e5b762' };   // kit.css's own
export const STARTS = {
  masthead: { name: 'Masthead.inator', tagline: 'One look, every site', mark: 'site/mark.svg', ...COLORS, nav: 'Gallery = gallery/\nTry it = try/\nGuide = kit/' },
  draft: { name: 'Draft.inator', tagline: 'Write it, cite it, publish it.', mark: 'site/logos/draft.svg', ...COLORS, nav: 'Gallery = demo/\nTry it = try/\nDocs\n  For writers = docs/writers.html = Everything the editor does\n  For developers = docs/integration.html = Put it in your app' },
  kettle: { name: 'Kettle.inator', tagline: 'Boil it, pour it, blame it', mark: 'site/logos/kettle.svg', navy: '#4a1f0f', cyan: '#ffb454', gold: '#f3d9b1', nav: 'Try it = try/\nDocs\n  Guide = guide/ = How to boil water' }
};

/** The menus typed as lines ("Name = address", and "  Name = address = note" inside the one above), for the config. */
export function readNav(text) {
  const nav = [];
  for (const line of text.split('\n')) {
    const [label, href = '', note = ''] = line.split('=').map(s => s.trim());
    if (!label) continue;
    const top = nav.at(-1);
    if (/^\s/.test(line) && top) { (top.items ||= []).push({ href: href || '#', label, note }); delete top.href; }
    else nav.push({ href: href || '#', label });
  }
  return nav;
}

/** How far apart two colors are, 1 to 21 (WCAG): words need 4.5. */
export function contrast(a, b) {
  const light = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const q = s => JSON.stringify(s);
/** The two files to copy: site/site.config.mjs, and site/site.css (empty when the colors are the kit's own). */
export function files(s) {
  const item = i => `{ href: ${q(i.href)}, label: ${q(i.label)}, note: ${q(i.note)} }`;
  const nav = readNav(s.nav).map(m => (m.items ? `    { label: ${q(m.label)}, items: [\n${m.items.map(i => '      ' + item(i)).join(',\n')}\n    ] }` : `    { href: ${q(m.href)}, label: ${q(m.label)} }`)).join(',\n');
  const own = Object.keys(COLORS).filter(k => s[k] !== COLORS[k]);
  return {
    css: own.length ? `:root {\n${own.map(k => `  --${k}: ${s[k]};`).join('\n')}\n}\n` : '',
    config: `export default {
  name: ${q(s.name)}, tagline: ${q(s.tagline)},
  mark: "site/mark.svg", icon: "site/icon.svg",
${own.length ? '  styles: ["site/site.css"],\n' : ''}  nav: [
${nav}
  ],
  cite: { page: "site/cite.html" },
  footer: {
    milestones: "milestones/",
    whatsNew: { omit: "No release history yet." },
    builtWith: { omit: "Dependency information has not been configured." },
    github: { omit: "No public repository configured." },
    reportProblem: { omit: "No public support channel configured." }
  },
  license: { page: "site/license.html", text: "LICENSE" },
  pages: [
    { path: "milestones/index.html", title: "Milestones", description: "Project milestones", body: () => '<article class="wrap top narrow"><h1>Milestones</h1><p>No milestones published yet.</p></article>' },
    { path: "index.html", home: true, title: ${q(s.name)}, description: ${q(s.tagline)}, body: "home.html" }
  ]
};
`
  };
}
