// What Try it makes from its boxes. Pure, so test/kit.test.js runs it too.

export const COLORS = { navy: '#071f4a', cyan: '#28cce6', gold: '#e5b762' };   // kit.css's own
export const STARTS = {
  masthead: { name: 'Masthead.inator', tagline: 'One look, every site', mark: 'site/mark.svg', ...COLORS, repo: 'https://github.com/randal-cox/masthead.inator', nav: 'Gallery = gallery/\nTry it = try/\nGuide = kit/' },
  draft: { name: 'Draft.inator', tagline: 'Write it, cite it, publish it.', mark: 'site/logos/draft.svg', ...COLORS, repo: 'https://github.com/randal-cox/draft.inator', nav: 'Gallery = demo/\nTry it = try/\nDocs\n  For writers = docs/writers.html = Everything the editor does\n  For developers = docs/integration.html = Put it in your app' },
  kettle: { name: 'Kettle.inator', tagline: 'Boil it, pour it, blame it', mark: 'site/logos/kettle.svg', navy: '#4a1f0f', cyan: '#ffb454', gold: '#f3d9b1', repo: '', nav: 'Try it = try/\nDocs\n  Guide = guide/ = How to boil water' }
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

/** The project's address on GitHub, or '' when that isn't one (yet: it is being typed). */
export const repoOf = text => /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(?=\/?$)/.exec(text.trim())?.[0] || '';
/** The footer's settings. What a project with no repository leaves out, it says why. */
export function footerOf(s) {
  const repo = repoOf(s.repo), none = { omit: 'It is not on GitHub yet.' };
  return { whatsNew: repo ? repo + '/releases' : none, milestones: 'milestones/', builtWith: { omit: 'Nothing is listed yet. To list it, fill in uses, and take this line out.' },
    github: repo || none, reportProblem: repo ? repo + '/issues' : none };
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
${Object.entries(footerOf(s)).map(([k, v]) => `    ${k}: ${v.omit ? `{ omit: ${q(v.omit)} }` : q(v)}`).join(',\n')}
  },
  license: { page: "site/license.html", text: "LICENSE" },
  pages: [
    { path: "index.html", home: true, title: ${q(s.name)}, description: ${q(s.tagline)}, body: "home.html" },
    { path: "milestones/index.html", title: "Milestones", description: "What is done, and what comes next.", body: "milestones.html" }
  ]
};
`
  };
}
