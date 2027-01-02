<!-- masthead:top · written by the site kit from the site’s settings. Change it there. -->
<p><a href="https://randal-cox.github.io/masthead.inator/"><picture><source media="(max-width: 640px)" srcset="site/readme/masthead-name-small.svg"><img src="site/readme/masthead-name.svg" width="43%" align="top" alt="Masthead.inator: One look, every site"></picture></a><a href="https://randal-cox.github.io/masthead.inator/gallery/"><picture><source media="(max-width: 640px)" srcset="site/readme/masthead-menu-1-small.svg"><img src="site/readme/masthead-menu-1.svg" width="14%" align="top" alt="Gallery"></picture></a><a href="https://randal-cox.github.io/masthead.inator/try/"><picture><source media="(max-width: 640px)" srcset="site/readme/masthead-menu-2-small.svg"><img src="site/readme/masthead-menu-2.svg" width="13%" align="top" alt="Try it"></picture></a><a href="https://randal-cox.github.io/masthead.inator/kit/"><picture><source media="(max-width: 640px)" srcset="site/readme/masthead-menu-3-small.svg"><img src="site/readme/masthead-menu-3.svg" width="11%" align="top" alt="Guide"></picture></a><a href="https://randal-cox.github.io/masthead.inator/site/cite.html"><picture><source media="(max-width: 640px)" srcset="site/readme/masthead-cite-small.svg"><img src="site/readme/masthead-cite.svg" width="19%" align="top" alt="How to cite"></picture></a></p>

<p><a href="https://randal-cox.github.io/masthead.inator/"><img src="site/shots/banner.jpg" width="100%" alt="Masthead.inator: a great golden mastodon with cyan tusks. Every site its own. All of them family. One masthead for all your projects."></a></p>

<p align="center">
  <a href="https://randal-cox.github.io/masthead.inator/kit/"><img src="site/readme/button-1.svg" height="56" alt="Read the guide"></a>
  <a href="https://randal-cox.github.io/masthead.inator/try/"><img src="site/readme/button-2.svg" height="56" alt="Try it"></a>
  <a href="https://randal-cox.github.io/masthead.inator/"><img src="site/readme/button-3.svg" height="56" alt="See the website"></a>
</p>

## TL;DR

Masthead.inator puts the same masthead and footer on each of your projects’ websites, and writes the pages every project
should have and few get around to: How to cite, License, and Built with. Copy one small folder, write one settings file, and
run one command.

<!-- masthead:end · everything from here to the next masthead line is yours. -->

## Why use it

- **People know where they are.** The logo, the menus, and How to cite are in the same place on every site you make.
- **Credit is easy to give.** How to cite is written from the project's citation file, in APA, Chicago, MLA, and BibTeX,
  ready to copy.
- **Credit is easy to pay.** Built with names each project you rely on, with its logo and its license, and gathers every
  notice into one file.
- **Nothing is forgotten.** Every footer has What's new, Milestones, Built with, License, GitHub, and Report a problem. The
  builder stops when one is missing or goes nowhere.
- **Mistakes are caught before readers find them.** A test finds dead links, pictures with no description, and pages that
  are out of date.
- **It works for everyone.** Light and dark, phone and desk, keyboard and screen reader.
- **You own all of it.** It is one small folder in your project. Nothing to install, and nothing loaded from anyone else.

**It may not be for you** if your site is made by a framework, such as Next.js or Hugo: the builder writes its own pages.

## Your name, your colors, your mastodon

Type in a name, a line under it, colors, and menus, watch the masthead change, and copy the settings into your project.

[![The Try it page: settings on the left, and the site they make on the right](site/shots/try.jpg)](https://randal-cox.github.io/masthead.inator/try/)

## Who uses it

| [Draft.inator](https://randal-cox.github.io/draft.inator/) | [Cite.inator](https://randal-cox.github.io/cite.inator/) | [Kettle.inator](https://randal-cox.github.io/masthead.inator/example/index.html) |
|---|---|---|
| [![Draft.inator's front page](site/shots/draft.jpg)](https://randal-cox.github.io/draft.inator/) | [![Cite.inator's website](site/shots/cite.png)](https://randal-cox.github.io/cite.inator/) | [![Kettle.inator's front page, in brown](site/shots/kettle.jpg)](https://randal-cox.github.io/masthead.inator/example/index.html) |
| An editor for articles with citations, figures, and footnotes. | Citations in an article, from a DOI to the finished reference. | A made-up project, and the smallest site that uses everything, to copy from. |

## Use it

Copy `kit/` into your project as `site/kit/`, and follow [its README](kit/README.md): fill out one file, run one command. [`example/`](example/) is the
smallest project that uses all of it. Have an older copy? See [Moving to this version](moving.md).

Every site should also have [a logo, a name, and a line under it; a front page that welcomes people; each project's own logo
on Built with; and a plain summary of its licenses](kit/README.md#what-every-site-should-have).

Change the kit here, not in a project's copy. Then copy it to each project that uses it, so the sites stay the same.

## Test it

`npm test` (Node 22, nothing to install) checks the kit, this site, and the example. `npm run build` writes both sites, and `npm start`
shows them at http://localhost:4340/.

To try a pull request, run `./bin/serve` with its number, such as `./bin/serve 9`. It opens the page that changed, and lists
what to look for. Ctrl+C puts your copy back as it was.

## To come

### 0.1.0 · “Pedigree”

Where a project comes from, and what that means for someone who uses it. The first two parts work from one list of
projects. The third is the same welcome on GitHub as on the website.

- [ ] **The family tree:** for each project, the projects it uses, the projects that use it, and notes about their licenses.
  Built with, and its Used by list, are the first parts.
- [x] **What the licenses add up to, worked out for you:** a first draft of the License page's
  summary: what you can do, what you owe, and which license says so.
  - Plain rules, and no language model. A standard license is recognized from its text, and what it allows, asks for, and
    rules out comes from a table that says where each entry came from.
  - Licenses that don't go together are pointed out.
  - Nothing is guessed. A license it doesn't know, one whose words were changed, a choice between two, or a question of
    what really ships is marked for a person to decide, and the page isn't finished until someone has.
  - The page still says that it is a summary, not legal advice, and that the full texts are what count.
  - First test: it should agree with the summary written by hand for draft.inator, or show why not.
- [x] **A README for GitHub that gets people to the docs:** every project's README opens with its masthead, then a few big,
  friendly buttons (the docs first), then a short TL;DR about the project.
  - A template to copy, and a section in the guide that says what goes in each part.
  - A command that makes it: the masthead and buttons as pictures, from the settings the project already has, and the top
    of the README written for you. Running it again changes only that part; everything below it is yours.
  - GitHub takes styling out of a README, so the masthead and the buttons are pictures that are links, each with words for
    people who can't see it, and right in both light and dark.
  - First test: masthead.inator's own README.

MIT license.

<!-- masthead:foot · written by the site kit from the site’s settings. Change it there. -->
<hr>
<p align="center"><a href="https://randal-cox.github.io/masthead.inator/CHANGELOG.html"><b>What’s new</b></a> · <a href="https://randal-cox.github.io/masthead.inator/milestones/"><b>Milestones</b></a> · <a href="https://randal-cox.github.io/masthead.inator/site/built-with.html"><b>Built with</b></a> · <a href="https://randal-cox.github.io/masthead.inator/site/license.html"><b>License</b></a> · <a href="https://github.com/randal-cox/masthead.inator"><b>GitHub</b></a> · <a href="https://github.com/randal-cox/masthead.inator/issues"><b>Report a problem</b></a></p>
<!-- masthead:foot-end -->
