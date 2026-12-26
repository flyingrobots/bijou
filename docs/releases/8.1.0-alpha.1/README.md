# Bijou 8.1.0-alpha.1 release evidence

This [alpha milestone](https://github.com/flyingrobots/bijou/milestone/14) covers the built-in Canvas2D presenter correction in [#1059](https://github.com/flyingrobots/bijou/issues/1059). The wider 8.1.0 milestone remains open.

## What to verify

At pixel ratios 1 and 2, an 805 by 410 CSS pixel container with 10 by 20 CSS pixel cells must fit 80 columns and 20 rows. The input surface covers the first 800 by 400 CSS pixels. The backing store scales with the display. Atlas presenters continue to use physical cells.

The published 8.0.0 geometry calculation produced 161 columns and 41 rows at ratio 2. Check the built-in presenter after mounting, after a resize and after switching back from a physical-pixel presenter.

## Release checklist

1. Compare the first-parent changes since v8.0.0 with the changelog. Check the workspace pins with `npm run release:preflight`.
2. Run [Release Dry Run](../../../.github/workflows/release-dry-run.yml) at the integrated commit with milestone `v8.1.0-alpha.1`. Require the sealed checks, milestone readiness and packed package checks to pass.
3. Tag the verified commit. The [publish workflow](../../../.github/workflows/publish.yml) publishes the thirteen public packages together under `alpha`. Check the prerelease flag and verify that the previous `latest` and `next` tags have not moved.
4. Install the exact versions in Jim and exercise synchronous first paint, resize, input and immediate teardown using the browser tests for [Jim #774](https://github.com/flyingrobots/jim/issues/774).
