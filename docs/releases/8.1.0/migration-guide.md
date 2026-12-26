# Migrating to Bijou 8.1.0

**8.1.0-alpha.2 is a preview.** To try the candidate, use matching versions
of all Bijou packages in your application. Keep 8.0.0 for stable deployments.

1. For `createCanvas2dPresenter()`, set the mount's `cellPx` width and height
   to the same CSS pixel values as `cellWidth` and `cellHeight`. Remove any
   extra multiplication by the device pixel ratio.
2. For a custom presenter that draws in CSS pixels, return `cellUnits: 'css'`
   on the presenter. Atlas presenters can omit the field to keep physical pixels.
3. At pixel ratios 1 and 2, check the last visible cell and pointer position.
   Repeat after resizing the container and switching backends.
4. Handle rejection of `switchBackend()` and `done` if a resize listener throws
   during the switch. Create a new mount to recover.
5. Check that the underline cursor stays visible over a space.

See the [web adapter reference](../../topics/bijou-web/README.md#size-input-and-focus).
