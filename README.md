# masthead.inator

One look for the inator projects' websites: a navy masthead with the logo, the name, and a line under it; menus; How
to cite, with its mark; a License page; Built with, which credits every project a site uses; and a footer. Plain files, no
packages, and nothing inline, so a site keeps a strict Content Security Policy.

It came from [draft.inator](https://github.com/randal-cox/draft.inator)'s website, which is the first to use it.
It is for public websites. The apps themselves take their masthead from Inator Commons.

## Use it

Copy `kit/` into your project as `site/kit/`, and follow [its README](kit/README.md). [`example/`](example/) is the
smallest project that uses all of it.

Change the kit here, not in a project's copy. Then copy it to each project that uses it, so the sites stay the same.

## Test it

`npm test` (Node 22, nothing to install) builds the example and checks it.

## To come

Pedigree: for each project, the projects it uses, the projects that use it, and notes about their licenses. Built with is
the first part.

MIT license.
