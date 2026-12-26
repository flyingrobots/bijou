# What's New in Bijou 8.1.0

**8.1.0-alpha.2 is a preview.** It corrects the grid for the built-in
Canvas2D presenter in `@flyingrobots/bijou-web`. Stable 8.0.0 remains available.

An 805 × 410 CSS pixel container fits 80 columns and 20 rows of 10 × 20
CSS pixel cells. At a device pixel ratio of 2, the backing store doubles
in both dimensions. The grid stays the same size. The pointer surface
covers the 800 × 400 CSS pixels occupied by whole cells.

The mount follows the presenter selected during fallback or a backend
switch. Atlas presenters keep their physical cell sizes. A switch preserves
a visible or pending crash screen. If a resize listener throws while the
new presenter starts, the mount releases both presenters.

Canvas2D now draws underlines and strikethroughs on spaces. An underline cursor stays visible over whitespace.

See the [migration guide](migration-guide.md) for upgrade checks.
