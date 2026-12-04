import { graphemeWidth, wrapToWidth } from '@flyingrobots/bijou';
import { decodeEntities } from '#pele/text/entities.js';
import { LINETYPE, type SeqActor, type SeqMessage } from '#pele/diagrams/sequence/types.js';

export const actorWidth = 16;

/** Allocate rows before painting so wrapped labels keep their own arrow and following message. */
export function sequenceLayout(actors: readonly SeqActor[], messages: readonly SeqMessage[], title: string | undefined, requestedWidth?: number) {
  const normalStep = actorWidth + 4;
  const minWidth = Math.max(40, actors.length * normalStep + 2);
  const width = Math.max(minWidth, requestedWidth ?? minWidth);
  const step = actors.length < 2 ? normalStep : normalStep + Math.floor((width - minWidth) / (actors.length - 1));
  const positions = new Map(actors.map((actor, index) => [actor.name, 1 + index * step + actorWidth / 2]));
  const titleLines = title ? wrapToWidth(title, width - 4) : [];
  const titleOffset = titleLines.length ? titleLines.length + 1 : 0;
  let nextRow = titleOffset + 4;
  const rows = messages.flatMap(message => {
    if (!message.from || !message.to || typeof message.message !== 'string') return [];
    const x1 = positions.get(message.from);
    const x2 = positions.get(message.to);
    if (x1 === undefined || x2 === undefined) return [];
    const text = decodeEntities(message.message);
    const note = message.type === LINETYPE.NOTE;
    const available = note ? width - 4 : x1 === x2 ? width - x1 - 3 : Math.abs(x1 - x2) - 2;
    const lines = wrapToWidth(text, available);
    const contentWidth = Math.max(0, ...lines.map(graphemeWidth));
    const row = nextRow;
    nextRow += lines.length + 2;
    return [{ message, x1, x2, lines, contentWidth, row }];
  });
  return { step, width, height: nextRow + 4, titleOffset, titleLines, rows };
}
