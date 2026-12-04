import { createHash } from 'node:crypto';
import { realpathSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { DEMOS_A } from './demo-samples-a.ts';
import { DEMOS_B } from './demo-samples-b.ts';

const graftBin = process.argv[2];
if (!graftBin) throw new Error('Pass the path to the Graft 0.14.0 executable.');
const { createProjectionBundle, ensureParserReady } = await import(
  new URL('../dist/index.js', pathToFileURL(realpathSync(graftBin))).href
);
await ensureParserReady();

const tones = new Map([
  ['keyword', 'accent'],
  ['string', 'success'],
  ['number', 'info'],
  ['function', 'info'],
  ['type', 'info'],
  ['comment', 'muted'],
]);
const entries = [...DEMOS_A, ...DEMOS_B].map(({ typescript }) => {
  let offset = 0;
  const lineStarts = typescript.split('\n').map((line) => {
    const start = offset;
    offset += line.length + 1;
    return start;
  });
  const { syntax } = createProjectionBundle('diagram.ts', typescript);
  if (syntax.partial) throw new Error('Graft returned a partial TypeScript syntax projection.');
  const spans = syntax.spans.flatMap(({ className, range: { start, end } }) => {
    const tone = tones.get(className);
    return tone === undefined ? [] : [[lineStarts[start.row] + start.column, lineStarts[end.row] + end.column, tone]];
  });
  const hash = createHash('sha256').update(typescript).digest('hex');
  return `  ${JSON.stringify(hash)}: ${JSON.stringify(spans)}`;
});
writeFileSync(new URL('./showcase-syntax.json', import.meta.url), `{\n${entries.join(',\n')}\n}\n`);
