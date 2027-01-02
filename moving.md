# Moving to this version

For a project that already uses the kit, at 0.0.1, 0.0.2, or 0.0.3. Your copy keeps working until you take the new one, so move
when it suits you. It is one move: everything that changes, changes once. These steps were tried on copies of Draft.inator and
Steward.inator, and their websites came out the same, but for the footer's order on Steward's.

## What is different

| | Before | Now |
|---|---|---|
| The settings | `site/site.config.mjs`, a script | `site/site.json`, one file to fill out. A script still works, if yours has to work something out. |
| The footer (0.0.1 and 0.0.2) | `about`, a free list | `footer`, with a name for each link, and Milestones always there |
| The README | yours to write | its masthead, menus, How to cite, buttons, and footer are drawn for you. You write `readme.tldr`. |
| A mistake | sometimes an error with a stack | a sentence for each thing to fix, and nothing is written until all are |

`readme` is now needed, as the footer is. To go without, say why: `"readme": { "omit": "The repository is private." }`.

## The steps

1. Copy the whole `kit/` over your `site/kit/`. It has four new files since 0.0.2: `footer.mjs`, `licenses.mjs`, `readme.mjs`,
   and `settings.mjs`.
2. If your settings have `about`, take it out and write `footer`:

   ```js
   // before
   about: [{ href: 'news.html', label: 'What’s new' }, { href: 'site/license.html', label: 'License' }, { href: REPO, label: 'GitHub' }],
   // now: License and Built with come from license.page and uses.page
   footer: { whatsNew: 'news.html', milestones: 'milestones/', github: REPO, reportProblem: REPO + '/issues' },
   ```

   No Milestones page? A roadmap you already have will do: give its address.
3. Add `readme: { tldr: '…' }`: two or three sentences that say who it is for, and what it does for them.
4. Run `node site/kit/build.mjs --to-json`. It writes `site/site.json` from your settings. If a page's words are made by a
   function, it says which: put the function in a file in `site/pages/`, such as `gallery.mjs`, with `export default`, and give
   that name as the page's `body`. Then look the new file over, and take out `site/site.config.mjs`. Notes you had written in
   it are not carried over.
5. Be sure `CITATION.cff` has your website's address in `url`, ending with a slash.
6. Run `node site/kit/build.mjs`, and fix what it says, if anything.
7. Open `README.md`. Take out what the new top and bottom replace, such as the old title, banner, and buttons. Commit it, with
   the pictures in `site/readme/`.
8. Run your tests. `checkSite(root)` should find nothing.

## Draft.inator, now at 0.0.3

- Steps 1, and 3 to 8. The footer is done.
- The Gallery page is made by a function that reads `site/examples/examples.mjs`. Put it in `site/pages/gallery.mjs`, and import
  the examples from `../examples/examples.mjs`.
- To have the licenses added up, which is up to you: give each project `ships`, and try `--licenses`. It asks about what it finds.

## Cite.inator, now at 0.0.1

- It makes its own pages, and takes the kit's parts with a script of its own. So steps 1 and 2 are all it has to do, in
  `learn/site.config.mjs`, where its settings are.
- Pin `kit/footer.mjs` in `SOURCE.json` with the other files, because `kit/pages.mjs` needs it.
- Its tests can call `checkFooter(folder, site)` once its pages are written. That is in `kit/build.mjs`, which needs the rest of
  the kit, so pin `licenses.mjs`, `readme.mjs`, and `settings.mjs` as well.
- The README's masthead comes with the builder, which Cite doesn't run. It can call `readme()` in `kit/readme.mjs` itself.

## Steward.inator, now at 0.0.2

- All the steps, for its website.
- `site/project-links.mjs` is shared by the website and the dashboard. Have it export the four `footer` addresses in place of the
  list. The website's settings then import them, and so stay a script: leave step 4 out, or write the addresses in `site.json`
  too and have the dashboard read them from there.
- The dashboard calls `footer()` with a list named `about`. Give it `footer` instead, with `builtWith`, `license`, and `cite` as
  addresses, since a dashboard has no `uses`, `license`, or `cite` of its own.
- `bin/masthead.test.mjs` expects the old list, with Milestones before What’s new. The kit now sets the order.
- Its README has a banner and buttons made by hand. Step 7 replaces them. To keep the lantern banner, name it in
  `readme.banner`, and it goes under the masthead.
