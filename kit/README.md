# The site kit

One look for the inator projects' websites: a navy masthead with the logo, the name, and a line under it; menus; a
How to cite page and its mark; a footer; and page layouts for a front page, a gallery, and documents. Plain files, no
packages, and nothing inline, so a site keeps a strict Content Security Policy.

The kit knows nothing about the project it is in. Everything of the project's own is outside this folder.

| The kit (`site/kit/`, copied as it is) | The project's own |
|---|---|
| `build.mjs` writes the pages, and `checkSite` says what is wrong with them | `site/site.json`, [the one file you fill out](#the-settings): name, line, logo, menus, footer, pages |
| `pages.mjs` draws the masthead, the footer, and the pages the kit writes itself; it runs in a browser too | Each picture, script, and style of its own |
| `footer.mjs`: the footer's standard links, and what is wrong with a project's settings for them | `site/pages/milestones.html`: what is done, and what comes next |
| `licenses.mjs`: what the licenses add up to, for the License page | |
| `settings.mjs`: reads the settings, and says what is missing or misspelled | |
| `readme.mjs`: the README's masthead and footer, and its pictures | `README.md`: everything between them |
| `masthead.css`, `kit.css`, `kit.js`: the masthead and footer's look, the pages' look, the menus and Copy buttons | `site/pages/`: each page's words, as HTML |
| `cite-mark.svg`: the How to cite mark, the same on every site | `site/mark.svg` and `site/icon.svg`: the logo, and the tab's icon |
| `doc-page.mjs`: a Markdown document as a page, for a local server | `CITATION.cff`: who, which version, when; How to cite is written from it |

## Take it to another project

1. Copy masthead.inator's `kit/` into the project as `site/kit/`.
2. Draw `site/mark.svg` (for a navy background, 64 by 64) and `site/icon.svg`.
3. Fill out [`site/site.json`](#the-settings). masthead.inator's `example/` is a small one that has everything.
   Its `styles` names the project's own stylesheet, if any: `:root { --navy: #3b1f4a; }` there changes the masthead.
   [Try it](../try/) writes both files for you.
4. Write the pages' words in `site/pages/`, with [what every site should
   have](#what-every-site-should-have), a Milestones page among them. An address that starts with `@` starts at the site's root.
5. Run `node site/kit/build.mjs`, and commit what it writes: the site, and the README's masthead and footer. If something is
   missing, it writes nothing and says what.
6. In a test, assert that `checkSite(root)` finds nothing: pages out of date, dead links, pictures with no words, or
   anything inline.

`"docs": true` in the settings also writes `_layouts/default.html`, which GitHub Pages puts round every Markdown document
when Pages is set to build from a branch. A project whose Pages come from a workflow leaves it out.

`uses` in the settings writes Built with: each project you use, who made it, its license, and its logo. `usedBy` in it
lists the projects that use yours.

## The settings

`site/site.json` is the one file to fill out. The builder draws everything else from it, and stops with a sentence for each
thing that is missing, misspelled, or goes nowhere.

```json
{
  "name": "Kettle.inator",
  "tagline": "Boil it, pour it, blame it",
  "mark": "site/mark.svg",
  "icon": "site/icon.svg",
  "nav": [
    { "label": "Try it", "href": "try/" },
    { "label": "Docs", "items": [{ "label": "Guide", "href": "guide/", "note": "How to boil water" }] }
  ],
  "cite": { "page": "site/cite.html" },
  "license": { "page": "site/license.html", "text": "LICENSE" },
  "uses": { "page": "site/built-with.html", "say": "Each project it is built with, and its license.", "projects": [] },
  "footer": {
    "whatsNew": "CHANGELOG.html",
    "milestones": "milestones/",
    "github": "https://github.com/you/kettle",
    "reportProblem": "https://github.com/you/kettle/issues"
  },
  "readme": { "tldr": "Kettle.inator boils water, pours it, and says whose fault it was." },
  "pages": [
    { "path": "index.html", "home": true, "title": "Kettle.inator", "description": "Boils water.", "body": "home.html" },
    { "path": "milestones/index.html", "title": "Milestones", "description": "What comes next.", "body": "milestones.html" }
  ]
}
```

| Setting | What goes in it |
|---|---|
| `name`, `tagline`, `mark`, `icon` | The project's name, the line under it, its logo, and the tab's picture. Always needed; the line can be `""`. |
| `nav` | The menus: each a label and an address, or a label and `items`. |
| `cite` | Where How to cite goes. `false` for an app that doesn't ask to be cited. `more` adds words of your own after it. |
| `license` | Where License goes, and the license's file. `say` is its first line, and `sums` [adds up the licenses](#let-the-kit-add-up-the-licenses). |
| `uses` | Built with: `projects`, and `usedBy`. Leave it out only if [the footer](#the-footer) says why. |
| `footer` | [The links at the foot of every page](#the-footer). |
| `readme` | [The README](#a-readme-that-gets-people-to-the-docs). Only `tldr` is needed. For none, `{ "omit": "why" }`. |
| `pages` | Each page with words of your own. `body` is its file in `site/pages/`: HTML, or a `.mjs` file whose default export returns the HTML. |
| `styles`, `docs`, `note`, `kit`, `home`, `navLabel` | Your own stylesheets; Markdown as pages; a line under the footer's links; where the kit is, if not `site/kit/`; and [two for apps](#application-headers). |

JSON has no comments, and no comma after the last thing in a list. A project that has to work its settings out with a script
can keep them in `site/site.config.mjs` instead, with `export default`. It is checked in the same way.

## What every site should have

The builder checks [the footer](#the-footer). It can't check the rest for you, but every site that uses the kit should have
all of them. The front page may not fit a project with no public introduction, such as an app only its own users open: say
so in that project's README.

### A logo, a name, and a line under it

They are the first thing anyone sees, on every page, and the masthead looks best with all three:

- **A logo** (`mark`): one simple shape that is still clear at 50 pixels, on navy. Draw `icon` from the same shape, for the
  browser's tab. The kit expects both files.
- **A name** (`name`): written the same way everywhere, in the masthead, the README, and `CITATION.cff`.
- **A line under it** (`tagline`): a few words that say what the project is for, or what it stands for, short enough for one
  line on a phone. “Every claim. Every source.” is cite.inator's. Use the same line at the top of the README. It is the one
  of the three you can do without: write `"tagline": ""`.

### A front page that welcomes people

The logo leads to an introduction, not straight into the app. Someone who has never heard of the project should learn
from the first screen:

- who it is for, and what it helps them do, in their words;
- what it looks like in use, in a real picture of it;
- where to begin: one clear button that opens the working app. A gallery can be a second, quieter one.

Reasons to use it, and its parts one at a time, come further down. [Draft.inator's front
page](https://randal-cox.github.io/draft.inator/) is a good one to copy from. To start, in `site/pages/home.html`:

```html
<section class="hero">
  <div class="wrap">
    <div>
      <h1>Boil the water. Keep the kitchen.</h1>
      <p class="lede">Kettle.inator is for people who want tea and have been told to be careful.</p>
      <p class="go"><a class="button" href="@try/">Try it</a> <a class="button quiet" href="@gallery/">See the gallery</a></p>
    </div>
    <a class="shot" href="@try/"><img src="@site/shots/app.jpg" width="1280" height="800" alt="What the picture shows, in words."></a>
  </div>
</section>
```

If the app was the front page until now, keep its old addresses working, with whatever comes after the `?` and the `#`.

### Each project's own logo on Built with

Give every project in `uses` its `logo`, where it has one:

- Use the project's official logo, and follow its rules for using it.
- Keep the file in your own site, such as `site/logos/`, never loaded from someone else's. Write down where it came from.
- If a project has no logo, leave `logo` out. Don't draw one for it, or make a badge.

### A Milestones page

Say what is out now, what is under way, and what is planned, and keep the three apart, so nobody takes a plan for a promise
already kept. It can be a page in `site/pages/`, or a roadmap the project already has. [The footer](#the-footer) links it.

### What the licenses add up to

License should say, in plain words, what someone may do with the project **as it ships**, with everything in it, and what
they owe in return. Write it in a file of its own in `site/pages/`, and name that file in `license.summary`. The full
license comes after it, and `uses.notices` gathers every notice into one file.

- Cover each license that is really in what you ship. “Everything is MIT” is often not true.
- Where a project offers a choice of licenses, say which one you chose.
- Say which notices have to be kept, `NOTICE` files too, and where they are.
- It is a summary, not legal advice, and the full texts are what count. Say so on the page.

The kit can [work out a first draft](#let-the-kit-add-up-the-licenses) for you.

[Draft.inator's License page](https://randal-cox.github.io/draft.inator/site/license.html) is an example.

## A README that gets people to the docs

Most people meet a project on GitHub first, so the README has the site's own masthead, with its menus and How to cite, and the
footer's links at the end. The builder draws them from the settings the site already has. You write one thing, the TL;DR:

```json
"readme": { "tldr": "Kettle.inator boils water, pours it, and says whose fault it was." }
```

| Part | Where it comes from |
|---|---|
| The masthead | Your logo, name, line, colors, menus, and How to cite, at the size they are on the site, with a smaller one for phones. A menu that opens can't open there, so it goes to its first page. Many menus get a row of their own. |
| The buttons | The first three pages in your menus, and the website. To choose your own, give one to four in `buttons`, the docs first: `[{ "href": "docs/", "label": "Read the docs" }]`. |
| TL;DR | `tldr`: who it is for, and what it does for them, in two or three sentences. Markdown works. |
| The links at the end | [The footer](#the-footer), with the same links in the same order. |
| Everything between | Yours. Why to use it, a picture of it in use, and how to start are good next parts. |

The site's address comes from `url` in `CITATION.cff`, or from `readme.url`. To show a picture of your own under the masthead,
add `"banner": { "src": "site/shots/banner.jpg", "alt": "What it shows" }`.

The first time, everything in the README you have is kept, between the two parts. Take out what they replace, such as the old
title. After that, the builder changes only its own parts, which are between `masthead` comments, so leave those in.

GitHub takes the styling out of a README, so the masthead and the buttons are pictures, each a link with words for people who
can't see it. They are in `site/readme/`; to keep them somewhere else, set `folder`.

## Let the kit add up the licenses

With `sums` in `license`, the kit writes the License page's table: what someone can do, what they owe, and which license says
so. It works by rules, from the license files the settings already name. There is no language model in it, it looks nothing
up, and it doesn't guess: what it can't tell, it asks you.

```json
"license": { "page": "site/license.html", "text": "LICENSE", "sums": true },
"uses": { "projects": [
  { "name": "Ink", "license": "MIT", "text": "vendor/ink/LICENSE", "ships": true, … },
  { "name": "Paper", "license": "MIT OR Apache-2.0", "chosen": "MIT", "text": "vendor/paper/LICENSE", "ships": true, … },
  { "name": "Lamp", "license": "MIT", "ships": false, … }
] }
```

- **`ships`** says whether the project goes out with yours. A tool you only build with doesn't, and its license isn't added up.
- **`chosen`** says which license you take, where there is a choice.
- **`node site/kit/build.mjs --licenses`** shows what it found, what there is to decide, and the table so far.

The page isn't written until everything is decided. You are asked about:

- a license the kit doesn't know, or one whose words were changed, even by one word;
- anything else in a license file that reads like a condition;
- a project whose file doesn't match what the settings say;
- two licenses that don't go together in one work, and one that can reach your whole work.

Read the words, decide, and write your answer. The report gives you the line to paste:

```json
"sums": { "decided": [
  { "about": "Ink: 3f9a1c22", "why": "A note to people who send in code. It asks nothing of anyone else." },
  { "about": "Paper: 90b2e7d1", "as": "BSD-2-Clause", "why": "The same license, with two words missing." },
  { "about": "Lamp: 77aa01fe", "why": "A license of its own.", "rows": [{ "can": "Sell the lamp", "answer": "No", "know": "Ask its maker." }] },
  { "about": "Ink: Apache-2.0", "leaveOut": true, "why": "That is for a part we don’t ship." }
] }
```

`why` is always needed, and the page shows it. `as` counts the words as a license the kit knows, `rows` adds rows of your own, and
`leaveOut` leaves out a license that was found. An answer is for exactly those words: if they change, you are asked again.

It knows MIT, ISC, 0BSD, BSD-2-Clause, BSD-3-Clause, Zlib, Unlicense, CC0-1.0, Apache-2.0, MPL-2.0, OFL-1.1, GPL-2.0, GPL-3.0,
AGPL-3.0, LGPL-2.1, and LGPL-3.0. `licenses.mjs` says where in each license every answer comes from. To add words of your own
after the table, use `summary` too. The table is a summary, not legal advice, and it says so.

## The footer

Every site's footer has the same links, in the same order, so that nobody has to hunt for them. The kit draws them from
named settings, and the builder writes nothing until each one is right.

| Link | Where it goes | Setting |
|---|---|---|
| What’s new | each release, and what changed in it | `footer.whatsNew` |
| **Milestones** | what is done, what is under way, and what is planned | `footer.milestones`, always needed |
| Built with | the page the kit writes from `uses` | `uses.page` |
| License | the page the kit writes from `license` | `license.page` |
| GitHub | the repository | `footer.github` |
| Report a problem | where to say that something is wrong | `footer.reportProblem` |
| How to cite | in the masthead, not the footer, so it is linked once | `cite.page` |

```json
"footer": {
  "whatsNew": "CHANGELOG.html",
  "milestones": "milestones/",
  "github": "https://github.com/you/your-project",
  "reportProblem": "https://github.com/you/your-project/issues"
},
```

- **To leave one out, say why:** `"github": { "omit": "The code is not public." }`. The reason is for whoever reads the settings,
  and is never on the page. Milestones can't be left out.
- **A project with no `uses`, `license`, or `cite`** sets `footer.builtWith`, `footer.license`, or `footer.cite` itself: an
  address, or why not. With `cite: false`, How to cite goes in the footer.
- **Links of your own** go last: `"more": [{ "href": "team/", "label": "Team" }]`.
- **The menus in the masthead are yours.** Nothing here limits them.

The builder stops when a link is missing or blank, when two go to the same place, when a setting's name is misspelled, and
when a page on your own site, or the part of it after `#`, isn't there. It doesn't open other people's sites, or look for
the part after `#` in a Markdown document. A Markdown document counts as a page only with `"docs": true`.

### Moving from `about`

The footer was once a free list named `about`. [Moving to this version](../moving.md) says how to change it.

## Only the masthead and footer

A project whose own script makes its pages can take just these, and keep its own stylesheet:

```js
import { masthead, footer, rooted } from './kit/pages.mjs';

const site = { kit: 'kit/', name: 'Kettle.inator', tagline: 'Boil it, pour it, blame it', mark: 'mark.svg',
  nav: [{ href: 'guide.html', label: 'Guide' }], cite: { page: 'cite.html' },
  license: { page: 'license.html' },
  footer: { whatsNew: 'news.html', milestones: 'milestones.html', builtWith: { omit: 'It uses nothing.' },
    github: 'https://github.com/you/kettle', reportProblem: 'https://github.com/you/kettle/issues' } };
const top = rooted(masthead(site), '../');     // for a page one folder down; '' for one at the root
const bottom = rooted(footer(site), '../');
```

Put `top` first in `<body>`, `bottom` last, and an `id="main"` on `<main>`, which Skip to content goes to. Each page also
links `kit/masthead.css` and `kit/kit.js`. Take out the page's own rules for `header`, `nav`, and `footer`, or they
change these too. `citeBody(site, readCitation(text))` writes How to cite's words from `CITATION.cff`.

[The footer](#the-footer) has the same links here. `footer(site)` fails when one is missing, blank, or repeated. To find the
ones that go nowhere, run this in a test, once your pages are written:

```js
import { checkFooter } from './kit/build.mjs';
assert.deepEqual(checkFooter('the/folder/your/pages/are/in', site), []);
```

## Classes for the words

`wrap` keeps a section to the page's width. `hero`, `tldr`, `feature`, and `own` are the front page's sections; `cards`
is the gallery's grid; `lede` is an opening line; `button` and `button quiet` are links that act; `shot` is a
picture of the app; `narrow` is a page of reading.

The kit's home is [masthead.inator](https://github.com/randal-cox/masthead.inator). Change it there, then copy it to each
project, so the copies stay the same.

## Application headers

Use `cite: false` when citation is not a primary application action. An empty
`nav` then omits the navigation region. `home` overrides the brand destination
(for example `'#main'` inside a dashboard); `navLabel` names a non-default
navigation region. Existing site settings keep their current output.

Applications may add their own controls inside the generated header and provide
a project stylesheet for compact spacing. Keep those controls outside the kit.
The renderer does not attach application actions or choose an app's active tab.
