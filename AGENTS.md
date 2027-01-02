# Masthead.inator

Read README.md and kit/README.md first. This repository owns the shared kit;
change it here, never in a consuming project's copy. Run `npm test` before every
merge. Keep existing website output compatible unless a versioned change is
intentional. Build generated pages with `npm run build`.

Draft and Cite consume the kit. Cite pins its copy to v0.0.1 and verifies bytes;
notify both projects when a new version is released. Do not update their copies
without coordinating. CMS will adopt later; do not ask it to do anything until
Randal explicitly says so.

The next feature milestone is 0.1.0, Pedigree. Its family tree and combined-license
summary must use explicit provenance and deterministic rules, no language model
and no guessing. Unknown or changed licenses, ambiguous alternatives and uncertain
shipping boundaries need human decisions. Do not present inferred compatibility
or a generated summary as legal advice.

Every pull request description starts with a `## Try it` section, as in the template: a line `Try page: /kit/` naming the
page that shows the change, then up to about 8 short, numbered steps saying what to do and what should happen.
`./bin/serve <number>` opens that page and prints the steps.

Use the author's identity and ORCID from CITATION.cff. Product copy speaks to
readers. Keep machine paths, mailboxes and private runtime data out of this repo.
