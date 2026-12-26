# Bijou 8.1.0-alpha.2 release evidence

The [alpha milestone](https://github.com/flyingrobots/bijou/milestone/15) carries [the Canvas2D space decoration fix](https://github.com/flyingrobots/bijou/pull/1289). Jim uses an underlined space to show the insertion cursor on whitespace.

## Canvas2D check

Create a packed surface with one underlined space, an 8.4 by 17 CSS pixel cell and a pixel ratio of 2. In alpha.1 the presenter skipped the space before drawing the underline. The corrected presenter strokes the line from (0, 15) to (8.4, 15) in the foreground colour. Neither version draws a space glyph.

The [regression test](../../../packages/bijou-web/src/canvas2d-decorations.test.ts) also covers strikethrough, combined decorations, plain spaces and empty cells.

## Release checklist

1. Compare the changes since v8.1.0-alpha.1 with the changelog and run `npm run release:preflight`.
2. Run [Release Dry Run](../../../.github/workflows/release-dry-run.yml) on the merged revision for milestone `v8.1.0-alpha.2`. Check the sealed gates, milestone readiness and all package dry runs before tagging that revision.
3. Verify the [publish workflow](../../../.github/workflows/publish.yml) and the GitHub prerelease. Confirm all thirteen public packages use the new alpha tag and every other distribution tag stays unchanged.
4. Install the published web package, repeat the packed space check and confirm the 100 by 20 grid at both pixel ratios for [Jim #774](https://github.com/flyingrobots/jim/issues/774).
