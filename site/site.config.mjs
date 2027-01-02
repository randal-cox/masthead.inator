// masthead.inator's website, built with itself. Who to cite, and which version, is in CITATION.cff.
const REPO = 'https://github.com/randal-cox/masthead.inator';
export default {
  kit: 'kit/',   // the kit's own home; a project that copies it to site/kit/ needs no such line
  name: 'Masthead.inator', tagline: 'One look, every site', mark: 'site/mark.svg', icon: 'site/icon.svg',
  nav: [{ href: 'gallery/', label: 'Gallery' }, { href: 'try/', label: 'Try it' }, { href: 'kit/', label: 'Guide' }],
  cite: { page: 'site/cite.html' },
  footer: { whatsNew: 'CHANGELOG.html', milestones: 'milestones/', github: REPO, reportProblem: REPO + '/issues' },
  license: { page: 'site/license.html', text: 'LICENSE', sums: true, say: 'Use it for anything, in a commercial product too. Keep this notice with your copy.' },
  uses: { page: 'site/built-with.html', say: 'Nothing but itself: no packages, and no fonts or scripts from anywhere else. Node.js runs the builder on your own computer, and nothing of it is in your site.',
    usedBy: [
      { name: 'Draft.inator', href: 'https://randal-cox.github.io/draft.inator/', logo: 'site/logos/draft.svg', what: 'An editor for articles with citations, figures, and footnotes.' },
      { name: 'Cite.inator', href: 'https://randal-cox.github.io/cite.inator/', logo: 'site/logos/cite.svg', what: 'Citations in an article, from a DOI to the finished reference. It makes its own pages, and takes only the masthead and footer.' },
      { name: 'Masthead.inator', href: 'https://randal-cox.github.io/masthead.inator/', logo: 'site/mark.svg', what: 'This site. You are looking at it.' }
    ] },
  readme: { url: 'https://randal-cox.github.io/masthead.inator/',
    banner: { src: 'site/shots/banner.jpg', alt: 'Masthead.inator: a great golden mastodon with cyan tusks. Every site its own. All of them family. One masthead for all your projects.' },
    buttons: [{ href: 'kit/', label: 'Read the guide' }, { href: 'try/', label: 'Try it' }, { href: '@', label: 'See the website' }],
    links: [{ href: 'gallery/', label: 'Gallery' }, { href: 'site/cite.html', label: 'How to cite' }],
    tldr: `Masthead.inator puts the same masthead and footer on each of your projects’ websites, and writes the pages every project
should have and few get around to: How to cite, License, and Built with. Copy one small folder, write one settings file, and
run one command.` },
  docs: true,
  pages: [
    { path: 'index.html', home: true, title: 'Masthead.inator: one look, every site', description: 'One masthead and footer for a family of websites, and the pages every project should have.', body: 'home.html' },
    { path: 'gallery/index.html', title: 'Gallery', description: 'Sites that use masthead.inator.', body: 'gallery.html' },
    { path: 'try/index.html', title: 'Try it', description: 'Change the settings, and see the masthead change.', body: 'try.html', styles: ['try/try.css'], scripts: ['try/try.mjs'] },
    { path: 'milestones/index.html', title: 'Milestones', description: 'What is out, and what comes next.', body: 'milestones.html' }
  ]
};
