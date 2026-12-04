import { BIJOU_DARK, cloneContextWithTheme, parseAnsiToSurface, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { DOGFOOD_LIGHT_THEME } from '../../../examples/docs/dogfood-shell-themes.js';
import type { DemoEntry } from './demo-samples-a.js';
import { showcaseCode } from './showcase-code.js';
import { showcaseHeading } from './showcase-heading.js';
import { showcaseLayout } from './showcase-layout.js';

export function showcaseDiagram(
  entry: DemoEntry, width: number, height: number, ctx: BijouContext,
  { showCode, scroll }: { readonly showCode: boolean; readonly scroll: number },
  darkOnLight: boolean,
): Surface {
  const previewPie = darkOnLight && entry.name === 'pie' && !ctx.theme.noColor
    && (ctx.mode === 'interactive' || ctx.mode === 'static');
  const diagramCtx = previewPie ? cloneContextWithTheme(ctx, BIJOU_DARK) : ctx;
  const chart = entry.render(diagramCtx);
  const surface = parseAnsiToSurface(chart.text, chart.surface.width, chart.surface.height);
  if (previewPie) {
    for (let y = 0; y < surface.height; y++) {
      for (let x = 0; x < surface.width; x++) {
        surface.set(x, y, { ...surface.get(x, y), bg: DOGFOOD_LIGHT_THEME.surface.primary.bg, empty: false });
      }
    }
  }
  const sections = [showcaseHeading(entry.name, width, height, ctx), surface];
  if (showCode) sections.push(showcaseCode(entry.typescript, Math.max(1, width - 4), ctx));
  return showcaseLayout(sections, width, height, scroll);
}
