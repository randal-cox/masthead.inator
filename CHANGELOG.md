# Changelog

## Unreleased · Standard footer

The shared footer uses named roles and rejects missing, blank and duplicate
destinations. Milestones is required; other roles support explicit exemptions.
The builder checks local targets before writing pages. Existing `about` lists
must migrate to `footer` when adopting this candidate; older pins are unchanged.
Main navigation and header-only application use remain customizable.

## 0.0.2

Application headers may omit the citation action with `cite: false`. Empty navigation is omitted, and `home` and `navLabel` may be configured. Existing website output is preserved.

0.1.0, Pedigree, remains the next feature milestone.
