---
title: DL-044 Documents Translate as Block-Level Segments with Numbered Tokens
lane: localization
priority: high
github_issue: 987
status: decided
keywords:
  - localization
  - i18n
  - segmentation
  - markdown
  - xliff
---

# Documents Translate as Block-Level Segments with Numbered Tokens

## Linked Work

- Decision issue: flyingrobots/bijou#987 (container flyingrobots/bijou#992)
- Applied by: flyingrobots/bijou#988 (splitting), flyingrobots/bijou#989
  (rebuilding), flyingrobots/bijou#985 (XLIFF 2)

## Sponsors

- **Human:** James Ross — accepted the recommendation on 2026-11-28.
- **Agent:** Claude — compared the options and recorded the decision.

## Decision Summary

A Markdown document is translated as **one segment per block**: paragraph,
heading, list item, table cell, image alt text and callout body. Inline markup
inside a segment is replaced by numbered tokens, so a translator or a model sees
the words and where the markup sits, but never the markup itself. Code blocks,
front matter and link targets are never segments.

## Tokens

| Markup | Token | Kept outside the segment |
| --- | --- | --- |
| Emphasis, strong, strikethrough | `⟦b1⟧…⟦/b1⟧` (paired) | The delimiters |
| Link | `⟦a1⟧…⟦/a1⟧` (paired; the link text is translated) | The target |
| Inline code | `⟦c1/⟧` (standalone) | The code |
| Inline HTML, footnote reference, image inside text | `⟦x1/⟧` (standalone) | The markup |

_Table 1. The token for each kind of inline markup._

Tokens are numbered from 1 within each segment. The brackets are U+27E6 and
U+27E7, which ordinary prose does not use. A translation may move tokens and
change their order. It may not drop, add, unpair or nest them differently from
the source.

## Example: the README's Windows note

Source:

```markdown
> [!NOTE]
> **Windows is partly verified.** On every pull request, CI builds Bijou on a
> GitHub-hosted Windows Server 2022 runner and runs a focused set of its tests
> there: the event bus, the pipeline, the Node host and the MCP server, among
> others. The rest of the suite runs only on Linux. Bijou in Windows Terminal is
> not tested.
```

One segment. The callout marker is structure and is not part of it:

```text
id:     README.md#platform-support/note-1/p1
source: ⟦b1⟧Windows is partly verified.⟦/b1⟧ On every pull request, CI builds Bijou on a GitHub-hosted Windows Server 2022 runner and runs a focused set of its tests there: the event bus, the pipeline, the Node host and the MCP server, among others. The rest of the suite runs only on Linux. Bijou in Windows Terminal is not tested.
```

A zh-Hans translation, which the rebuild turns back into the callout with the
bold restored and the spacing after the bold handled for CJK:

```text
⟦b1⟧Windows 仅经过部分验证。⟦/b1⟧在每个拉取请求中，CI 会在 GitHub 托管的 Windows Server 2022 运行器上构建 Bijou……
```

A segment with code and a link: `Run it with ⟦c1/⟧, or open the ⟦a1⟧demo gallery⟦/a1⟧.`

## Segment ids

An id is the file, the path of heading slugs above the block, and the block's
kind and position under its heading: `README.md#platform-support/note-1/p1`.

Re-extraction keeps ids stable:

1. A segment whose source text is unchanged keeps its previous id, matched by
   source hash, even when an edit elsewhere moved its position.
2. A changed segment keeps the id of its position, and its translation is marked
   stale (DL-043).
3. A new segment gets a new id. A removed segment's translation is dropped.

So editing a neighbouring paragraph changes nothing for this segment. Inserting
a paragraph before it changes its position, but rule 1 keeps its id.

## String tables and XLIFF

- **String table:** each segment is one row. The namespace is `doc:` plus the
  file path (`doc:README.md`), the id is the segment id, the kind is `message`,
  and the source value is the tokenized text.
- **XLIFF 2:** each segment is a `<unit>` with that id holding one `<segment>`.
  Paired tokens map to `<pc id="b1">…</pc>` and standalone tokens to
  `<ph id="c1"/>`. The original markup is stored in the unit's `<originalData>`,
  so a translation tool can show it without being able to change it.

## Consequences

- Structural errors seen in the README translation bake-off of 2026-11-28 (broken
  bold, a wrong heading level, cut alt text, a wrong language line) cannot occur,
  because the rebuild writes the structure.
- Models in that bake-off kept Markdown inline markup almost perfectly. These
  tokens were not part of it. flyingrobots/bijou#988 and #989 must test that
  models keep them, and #989 reports any segment whose tokens do not match.
- Translation memory (flyingrobots/bijou#983) works on whole blocks, so a
  repeated sentence inside a longer paragraph is not reused.

## Options Considered

- **Sentence-level segments.** Rejected: better reuse, but many languages
  reorder or merge sentences, and models translate better with the paragraph.
- **XLIFF inline codes as the only token form.** Rejected for prompts and string
  tables: verbose and easy for a model to damage. They remain the XLIFF form.
- **Markdown markup left in the text.** Rejected: that is what produced the
  bake-off's structural errors.
