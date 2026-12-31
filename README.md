# masthead.inator

**Every site its own. All of them family.** Masthead.inator puts the same masthead and footer on each of your projects'
websites, and writes the pages every project should have: How to cite, License, and Built with, which credits each
project you rely on.

**[See the website](https://randal-cox.github.io/masthead.inator/)**, which is built with itself ·
[Gallery](https://randal-cox.github.io/masthead.inator/gallery/) ·
[Try it](https://randal-cox.github.io/masthead.inator/try/) · [Guide](kit/README.md)

It is plain files, with no packages and nothing inline, so a site keeps a strict Content Security Policy. It began as
[draft.inator](https://github.com/randal-cox/draft.inator)'s website, and its look follows docs.inator's.

## Use it

Copy `kit/` into your project as `site/kit/`, and follow [its README](kit/README.md). [`example/`](example/) is the
smallest project that uses all of it.

Change the kit here, not in a project's copy. Then copy it to each project that uses it, so the sites stay the same.

## Test it

`npm test` (Node 22, nothing to install) checks the kit, this site, and the example. `npm run build` writes both sites, and `npm start`
shows them at http://localhost:4340/.

## To come

Pedigree: for each project, the projects it uses, the projects that use it, and notes about their licenses. Built with,
and its Used by list, are the first parts.

MIT license.
