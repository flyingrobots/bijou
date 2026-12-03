# East Asian text width

This page is the reference for how Bijou measures East Asian text in terminal
cells, and how wrapping, truncation and tables use that measure. The
[test plan](./test-plan.md) lists the test that holds each statement.

## Cell widths

Bijou lays text out on a grid of terminal cells. `graphemeWidth()` and
`graphemeClusterWidth()` in `@flyingrobots/bijou` measure one grapheme cluster
at a time:

| Characters | UAX #11 class | Cells |
| --- | --- | --- |
| Han ideographs, hiragana, katakana, precomposed Hangul syllables | W | 2 |
| Fullwidth Latin and punctuation (`Ａ`, `，`, `！`), CJK punctuation (`。`, `「`) | F or W | 2 |
| Halfwidth katakana (`ｶ`, `ｰ`) | H | 1 |
| Halfwidth sound marks `ﾞ` and `ﾟ`, attached to the letter before them (`ｶﾞ`) | H | 1 each, so `ｶﾞ` is 2 |
| Hangul written as conjoining jamo (`U+1112 U+1161 U+11AB`), and a lone leading jamo | leading jamo W, vowel and final jamo N | 2 |
| Combining marks (U+0301, U+3099) | not a cell of its own | 0 |
| Yi, Tangut, Khitan, Nushu and the kana supplements | W | 2 |
| Emoji-presentation symbols and pictographs (`⌚`, `☕`, `✅`, `😀`) | W | 2 |
| Text-presentation symbols (`🌡`, `🕳`, `🀀`) | N | 1, or 2 with U+FE0F |
| Regional indicators (each half of a flag) | N | 2, by Bijou policy |

## Where the widths come from

`isWideChar()` reads a range table generated from the Unicode Character
Database: every code point whose UAX #11 East_Asian_Width is W or F is two
cells, and every other code point is one. The only addition is the regional
indicators U+1F1E6..U+1F1FF, which UAX #11 classes N: Bijou counts them wide so
that a flag measures two cells.

A cluster uses the widest code point that contributes base width. Combining
extenders such as U+3099 contribute no base width even when the width table
classes them W. An attached extender that UAX #11 classes H (Halfwidth) adds
one cell. The generated H ranges come from the same Unicode version as the
wide table.

Bijou counts each attached spacing mark after the base as one cell:
`General_Category=Mc` extenders such as Devanagari `U+093F` and Bengali `U+09BF`,
as well as Thai `SARA AM` (`U+0E33`) and Lao `U+0EB3` (classed `Lo` with
`Grapheme_Cluster_Break=SpacingMark`, which terminals draw in their own cell).
Spacing marks inside an emoji ZWJ sequence do not push the cluster past 2
cells. A cluster made only of zero-width code points (such as an isolated
`U+0301`, `U+200B`, or `U+3099`) measures `0` cells, except `U+00AD` (soft
hyphen), which stays `1`. `U+FE0F` still requests two-cell emoji presentation.

- Unicode version: 18.0.0. Supported Node.js versions ship
  different `Intl.Segmenter` data (ICU 76.1, Unicode 16.0, in Node 20.19 and
  22.12; Unicode 17.0 in the sealed Node 22 image), and between 16.0 and 18.0
  the W and F sets only gained newly assigned code points.
- Input: `scripts/unicode/ucd/18.0.0/EastAsianWidth.txt`, vendored with the
  Unicode License v3 in `scripts/unicode/ucd/UNICODE-LICENSE.txt`.
- Output: `packages/bijou/src/core/text/generated/east-asian-wide.ts`, holding
  the W and F ranges and the H ranges. Do not
  edit it. Regenerate it with `npm run unicode:wide-table`, and
  `npm run unicode:wide-table -- --check` reports drift.
- `npm run unicode:width-report` lists every code point and cluster whose width
  differs from the hand-written table this one replaced (JSON Lines;
  `--human` for Markdown tables).

## Ambiguous width policy: narrow

Characters of UAX #11 class A (East Asian Ambiguous), such as `±`, `°`, `α`,
`Д`, `…`, `①`, `㉈` and the box-drawing characters `─ │ ┌`, take **one** cell. This
is how terminals draw them outside CJK legacy locales. Table borders and the
truncation ellipsis depend on it: a terminal set to draw Ambiguous characters
wide will misalign Bijou output.

## Wrapping

`wrapToWidth()` breaks at a space when one fits, and otherwise between any two
grapheme clusters, so a spaceless Chinese paragraph wraps between ideographs. A
wide character that would need the last free cell and one more moves to the
next line; it is never split.

## Truncation

`constrain({ maxWidth })` in `interactive` and `static` modes clips a line that
is too wide and appends `…` (one cell). It never splits a wide character. In
`pipe` and `accessible` modes the content passes through unchanged.

## Tables

`table()` in `interactive` and `static` modes sizes each column by the widest
cell in cells and pads every cell to that width, so kana, Han and Hangul rows
align with narrow rows. A fixed-width cell with `overflow: 'truncate'` drops a
wide character that does not fit and pads the free cell with a space; with the
default wrapping, the wide character moves to the next line of the cell.

## Known defects

These cases do not yet follow the rules above. The repository has no
expected-failure test mechanism, so each case is recorded in its issue rather
than in the suite.

- `constrain()` leaves a truncated line one cell short instead of padding it
  when a wide character meets the edge: flyingrobots/bijou#851.
- At width 1, `wrapToWidth()` and wrapping table cells emit a two-cell
  character: flyingrobots/bijou#852.
- A line that starts with a space can wrap one cell too wide:
  flyingrobots/bijou#853.
