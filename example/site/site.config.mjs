// A made-up project's settings: everything the kit can use, at its smallest. draft.inator's own config is a full one.
export default {
  kit: '../kit/',   // only because the example sits beside the kit: a copy in site/kit/ needs no such line
  styles: ['site/site.css'],
  name: 'Kettle.inator', tagline: 'Boil it, pour it, blame it', mark: 'site/mark.svg', icon: 'site/icon.svg',
  nav: [{ href: 'try/', label: 'Try it' }, { label: 'Docs', items: [{ href: 'guide/', label: 'Guide', note: 'How to boil water' }] }],
  cite: { page: 'site/cite.html' },
  about: [{ href: 'site/built-with.html', label: 'Built with' }, { href: 'site/license.html', label: 'License' }],
  license: { page: 'site/license.html', text: 'LICENSE', sums: true, say: 'Use it for anything that needs boiling.' },
  uses: { page: 'site/built-with.html', notices: 'site/notices.txt', say: 'Each project it is built with, and its license.',
    projects: [{ name: 'Water', href: 'https://example.org/water', by: 'Two hydrogens and an oxygen', version: 'Version 1', license: 'MIT', text: 'LICENSE', ships: true, what: 'The part that boils.' }] },
  pages: [
    { path: 'index.html', home: true, title: 'Kettle.inator', description: 'A made-up project.', body: 'home.html' },
    { path: 'try/index.html', title: 'Try it', description: 'Try the kettle.', body: 'try.html' },
    { path: 'guide/index.html', title: 'Guide', description: 'How to boil water.', body: 'guide.html' }
  ]
};
