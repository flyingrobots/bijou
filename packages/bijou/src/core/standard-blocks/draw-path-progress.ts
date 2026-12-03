import type { BijouContext } from '../../ports/context.js';
import { createSurface, type Surface } from '../../ports/surface.js';
import { stepper } from '../components/stepper.js';
import { parseAnsiToSurface } from '../render/differ-ansi.js';
import { graphemeClusterWidth, stripAnsi } from '../text/index.js';
import { interactiveComponentCtx } from './draw-context.js';
import type { StandardDrawInput } from './draw-input.js';
import { drawDirection, drawLines, inlineLines, partLine, span, textLine, textParts, type DrawLine, type DrawSpan, type SlotPart } from './draw-rows.js';
import { listParts, partText, slotPart } from './draw-slots.js';

function markOf(index: number, current: number, ctx: BijouContext): string {
  const stepCurrent = index < current ? 1 : index === current ? 0 : -1;
  return stripAnsi(stepper([{ label: '' }], { current: stepCurrent, ctx })).trim();
}

/** A step's mark and label as one span, so the mark stays before the label under `rtl`, as in `stepper`. */
function stepSpan(text: string, index: number, current: number, ctx: BijouContext): DrawSpan {
  const modifiers = index === current ? ['bold'] : index < current ? [] : ['dim'];
  const mark = markOf(index, current, ctx);
  return span(text === '' ? mark : `${mark} ${text}`, ...modifiers);
}

/** All steps on one row rendered through `stepper()`, when every step is text and the row fits. */
function stepperRow(
  steps: readonly SlotPart[],
  current: number,
  width: number,
  ctx: BijouContext,
  direction: 'ltr' | 'rtl',
): DrawLine | undefined {
  const texts = textParts(steps);
  if (texts?.length !== steps.length) return undefined;
  const rendered = stepper(texts.map((label) => ({ label })), { current, ctx });
  const visible = graphemeClusterWidth(stripAnsi(rendered));
  if (visible > width) return undefined;
  const row = createSurface(width, 1);
  const parsed = parseAnsiToSurface(rendered, visible, 1);
  row.blit(parsed, direction === 'rtl' ? width - visible : 0, 0);
  return partLine(row);
}

/** One step per row: its mark and wrapping label, or its mark above a nested Surface. */
function stepLines(steps: readonly SlotPart[], current: number, ctx: BijouContext): DrawLine[] {
  return steps.flatMap((step, index) => (typeof step === 'string'
    ? [textLine([stepSpan(step, index, current, ctx)])]
    : [textLine([stepSpan('', index, current, ctx)]), partLine(step, 2)]));
}

/**
 * Draws `PathProgressBlock` as a stepper: steps before the one named by
 * `current` are marked `✓`, that step `●`, and later steps `○`, joined by `──`
 * on one row via `stepper()`, or one step per row when the row would not fit.
 * Under `rtl` the steps run right to left from the right edge; each step
 * keeps its mark before its label, as `stepper` does.
 */
export function drawPathProgress(input: StandardDrawInput): Surface {
  const width = input.bounds.width;
  const ctx = interactiveComponentCtx();
  const direction = drawDirection();
  const steps = listParts(input, 'path');
  const named = slotPart(input.sections, 'current');
  const current = steps.findIndex((step) => typeof step === 'string' && step === partText(named));

  const [step, total] = [slotPart(input.sections, 'step') ?? '', slotPart(input.sections, 'total') ?? ''];
  const position = typeof step === 'string' && typeof total === 'string' ? [`Step ${step} of ${total}`] : ['Step', step, 'of', total];
  const summary = inlineLines([...position, current === -1 ? named : undefined, slotPart(input.sections, 'status')], ' · ', 'dim');
  const row = stepperRow(steps, current, width, ctx, direction);
  return drawLines([...(row === undefined ? stepLines(steps, current, ctx) : [row]), ...summary], width, direction);
}
