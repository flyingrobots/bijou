import { createSurface, type Surface } from '@flyingrobots/bijou';

/** Center the slide as a group when it fits and expose a scroll window otherwise. */
export function showcaseLayout(
  sections: readonly Surface[], width: number, height: number, scroll: number,
): Surface {
  const contentHeight = sections.reduce((total, section) => total + section.height, 0)
    + Math.max(0, sections.length - 1);
  const full = createSurface(Math.max(1, width), Math.max(1, height, contentHeight));
  let y = Math.max(0, Math.floor((height - contentHeight) / 2));
  for (const section of sections) {
    const x = Math.max(0, Math.floor((width - section.width) / 2));
    full.blit(section, x, y);
    y += section.height + 1;
  }
  const offset = Math.min(scroll, Math.max(0, contentHeight - height));
  if (offset === 0 && full.height <= height) return full;
  const view = createSurface(Math.max(1, width), Math.max(1, height));
  view.blit(full, 0, 0, 0, offset, width, height);
  return view;
}
