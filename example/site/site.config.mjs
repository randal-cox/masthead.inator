// A made-up project's settings: everything the kit can use, at its smallest. draft.inator's own config is a full one.
export default {
  kit: '../kit/',   // only because the example sits beside the kit: a copy in site/kit/ needs no such line
  styles: ['site/site.css'],
  name: 'Kettle.inator', tagline: 'Boil it, pour it, blame it', mark: 'site/mark.svg', icon: 'site/icon.svg',
  nav: [{ href: 'try/', label: 'Try it' }, { label: 'Docs', items: [{ href: 'guide/', label: 'Guide', note: 'How to boil water' }] }],
  cite: { page: 'site/cite.html' },
  footer: { milestones: 'milestones/', whatsNew: { omit: 'A made-up project has no releases.' },
    github: { omit: 'It has no repository of its own.' }, reportProblem: { omit: 'Nobody is there to answer.' } },
  license: { page: 'site/license.html', text: 'LICENSE', sums: true, say: 'Use it for anything that needs boiling.' },
  uses: { page: 'site/built-with.html', notices: 'site/notices.txt', say: 'Each project it is built with, and its license.',
    projects: [{ name: 'Water', logo: 'site/logos/water.svg', href: 'https://example.org/water', by: 'Two hydrogens and an oxygen', version: 'Version 1', license: 'MIT', text: 'LICENSE', ships: true, what: 'The part that boils.',
      note: 'The license is for the water in this example. Your tap has its own terms.',
      uses: [{ name: 'Hydrogen', logo: 'site/logos/hydrogen.svg', href: 'https://example.org/hydrogen', license: 'MIT' }, 
        { name: 'Oxygen', logo: 'site/logos/oxygen.svg', href: 'https://example.org/oxygen', license: 'MIT', note: 'Shared with the air.' }] }],
    usedBy: [{ name: 'Teapot.inator', logo: 'site/logos/teapot.svg', href: 'https://example.org/teapot', license: 'MIT', what: 'A made-up teapot, which waits for the kettle.' }] },
  pages: [
    { path: 'index.html', home: true, title: 'Kettle.inator', description: 'A made-up project.', body: 'home.html' },
    { path: 'try/index.html', title: 'Try it', description: 'Try the kettle.', body: 'try.html' },
    { path: 'guide/index.html', title: 'Guide', description: 'How to boil water.', body: 'guide.html' },
    { path: 'milestones/index.html', title: 'Milestones', description: 'What the kettle does now, and what comes next.', body: 'milestones.html' }
  ]
};
