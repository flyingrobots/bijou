---
dogfood:
  localization:
    sourceLocale: en
    locales:
      - de
      - es
      - fr
    localized:
      de: ./release-overview.de.md
      es: ./release-overview.es.md
      fr: ./release-overview.fr.md
---

# Release and Migration

This section publishes the current-line release story and migration
guidance inside DOGFOOD. The version number is read from package.json
at startup — see the Release pages for the current version.

## Available in this reader

- `What's New` for the current release
- `Current Release Story` for the release-story reader path
- `GraphQL Proof Walkthrough` for the real NavigationListBlock chain
- `CHANGELOG History` for version boundaries from `docs/CHANGELOG.md`
- `Migration Guide` for the current release
- the short-form `CHANGELOG.md` remains the release ledger and is now readable
  from DOGFOOD without making a second release-history source

## How to use this section

- read the overview first if you want the release boundary and story
- open `What's New` for the long-form explanation of the release line
- open `Current Release Story` for the running version and release-evidence boundary
- open `Guides → Latest Features` for the recent font, typography, and theme additions
- open `GraphQL Proof Walkthrough` to show the checked-in GraphQL SDL,
  `bijou-block/1`, `ui-scene-ir/1`, terminal proof, and debug facts
- open `CHANGELOG History` to move through release version boundaries
- open `Migration Guide` if you are upgrading from a prior major/minor

What’s New and the migration guide describe 8.0.0 as prepared on `main`. It is
not yet tagged or published; the release evidence packet tracks the remaining
gates. The teaching book now lives in the job-monitor companion repository;
its 7.2.0 teaching application is distinct from the running package version.
