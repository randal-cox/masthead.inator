// masthead.inator's website, built with itself. Who to cite, and which version, is in CITATION.cff.
const REPO = 'https://github.com/randal-cox/masthead.inator';
export default {
  kit: 'kit/',   // the kit's own home; a project that copies it to site/kit/ needs no such line
  name: 'Masthead.inator', tagline: 'One look, every site', mark: 'site/mark.svg', icon: 'site/icon.svg',
  nav: [{ href: 'gallery/', label: 'Gallery' }, { href: 'try/', label: 'Try it' }, { href: 'kit/', label: 'Guide' }],
  cite: { page: 'site/cite.html' },
  footer: { whatsNew: 'CHANGELOG.html', milestones: 'milestones/', github: REPO, reportProblem: REPO + '/issues' },
  license: { page: 'site/license.html', text: 'LICENSE', sums: true, say: 'Use it for anything, in a commercial product too. Keep this notice with your copy.' },
  uses: { page: 'site/built-with.html', say: 'No packages, just two tools.',
    projects: [
      { name: 'Node.js', href: 'https://nodejs.org/', by: 'The OpenJS Foundation and Node.js contributors', version: 'Version 22 or newer', license: 'MIT', ships: false,
        what: 'Runs the builder and the tests, on your own computer.', note: 'Its license file also lists the projects inside it, each with its own license.' },
      { name: 'Jekyll', href: 'https://jekyllrb.com/', by: 'Tom Preston-Werner and Jekyll contributors', version: 'The version GitHub Pages runs', license: 'MIT', ships: false,
        what: 'Turns this site’s Markdown, such as the guide, into pages. Yours needs it only if you do the same.' }
    ],
    usedBy: [
      { name: 'Draft.inator', href: 'https://randal-cox.github.io/draft.inator/', logo: 'site/logos/draft.svg', what: 'An editor for articles with citations, figures, and footnotes.' },
      { name: 'Cite.inator', href: 'https://randal-cox.github.io/cite.inator/', logo: 'site/logos/cite.svg', what: 'Citations in an article, from a DOI to the finished reference. It makes its own pages, and takes only the masthead and footer.' },
      { name: 'Masthead.inator', href: 'https://randal-cox.github.io/masthead.inator/', logo: 'site/mark.svg', what: 'This site. You are looking at it.' }
    ] },
  docs: true,
  pages: [
    { path: 'index.html', home: true, title: 'Masthead.inator: one look, every site', description: 'One masthead and footer for a family of websites, and the pages every project should have.', body: 'home.html' },
    { path: 'gallery/index.html', title: 'Gallery', description: 'Sites that use masthead.inator.', body: 'gallery.html' },
    { path: 'try/index.html', title: 'Try it', description: 'Change the settings, and see the masthead change.', body: 'try.html', styles: ['try/try.css'], scripts: ['try/try.mjs'] },
    { path: 'milestones/index.html', title: 'Milestones', description: 'What is out, and what comes next.', body: 'milestones.html' }
  ]
};
