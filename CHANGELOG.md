# Changelog

## 0.1.0 · “Pedigree” (not released yet)

- **One file to fill out.** The settings are in `site/site.json`. The builder draws everything from it, and says in plain words
  what is missing, misspelled, or goes nowhere. `--to-json` writes it from an older `site.config.mjs`, which still works.
- **A README that gets people to the docs.** The builder gives `README.md` the site's own masthead, with its menus and How to
  cite, a few big buttons, a TL;DR, and the footer's links. Everything between is left alone. `readme` is now needed, if only
  to say why there is none.
- **The example follows every standard,** with What's new, GitHub, and Report a problem in its footer.

**To move a site to this version,** follow [Moving to this version](moving.md).

- **What the licenses add up to.** With `sums` in `license`, the License page says what someone can do, what they owe, and which
  license says so, worked out by rules from the license files. What the rules can't tell is asked, and the page waits for
  the answer. `node site/kit/build.mjs --licenses` shows it all. Nothing changes for a site that doesn't ask for it.

## 0.0.3 · 2027-01-01 · A footer that can’t be forgotten

**The footer can't leave a link out.** It has the same links in the same order on every site: What's new, Milestones, Built
with, License, GitHub, and Report a problem. How to cite stays in the masthead. Each has its own setting in `footer`, and
Milestones is required. The builder writes nothing, and says what to fix, when a link is missing, blank, repeated, or goes to
a page that isn't there. Any but Milestones can be left out with a reason. Steward wrote the first version.

**To move a site to this version,** replace `about` with `footer` in the site's config. The guide's [Moving from
`about`](kit/README.md#moving-from-about) says how. A site that keeps its copy of an older kit works as before.

- New file: `kit/footer.mjs`, which `kit/pages.mjs` needs. A project that copies only some of the kit's files copies it too.
- `checkFooter` in `kit/build.mjs` is for a project whose own script makes its pages.
- Try it asks for the project's address on GitHub, and writes the footer's settings.
- This site and the example each have a Milestones page.

## 0.0.2

Application headers may omit the citation action with `cite: false`. Empty navigation is omitted, and `home` and `navLabel` may be configured. Existing website output is preserved.

0.1.0, Pedigree, remains the next feature milestone.
