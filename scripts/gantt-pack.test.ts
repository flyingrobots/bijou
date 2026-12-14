import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from 'vitest';

const consumer = `
import { renderGanttToSurface, type GanttLanes } from '@flyingrobots/bijou/gantt';
const source = [
  'gantt', 'dateFormat YYYY-MM-DD HH:mm:ss',
  'Write :w, 2026-12-14 00:00:00, 10s',
  'Merge :milestone, m, 2026-12-14 00:00:20, 0s',
].join('\\n');
const gantt: GanttLanes = { selected: 'm', intervals: {
  w: { lane: 'Policy', phase: 'Write' }, m: { lane: 'Policy', phase: 'Merge' },
} };
for (const width of [38, 100]) {
  const { geometry, surface } = renderGanttToSurface(source, { width, gantt });
  const merge = geometry?.get('m');
  const work = geometry?.get('w');
  if (!merge?.selected || !work || merge.y !== work.y || work.x + work.width >= merge.x
    || merge.width !== 1 || merge.x !== width - 1 || surface.get(merge.x, merge.y).char !== '◆') {
    throw new Error('Lost selection, gap or milestone');
  }
}
`;

test('packed Gantt entry and types work outside the workspace offline', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'bijou-gantt-'));
  try {
    const npm = process.env['npm_execpath'];
    if (!npm) throw new Error('Run this test via npm');
    execFileSync(process.execPath, [npm, 'pack', '--offline', '--pack-destination', cwd], {
      cwd: resolve('packages/bijou'), stdio: 'pipe',
    });
    const archive = readdirSync(cwd).find(name => name.endsWith('.tgz'));
    if (!archive) throw new Error('Missing Bijou package');
    writeFileSync(join(cwd, 'package.json'), '{"type":"module","private":true}');
    execFileSync(process.execPath, [npm, 'install', '--ignore-scripts', '--offline', '--no-audit', './' + archive], { cwd });
    writeFileSync(join(cwd, 'consumer.ts'), consumer);
    execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '--module', 'NodeNext',
      '--target', 'ES2022', '--strict', 'consumer.ts'], { cwd });
    execFileSync(process.execPath, ['consumer.js'], { cwd });
    expect(readFileSync(join(cwd, 'node_modules/@flyingrobots/bijou/dist/gantt.js'), 'utf8')).toContain('2026 kepano');
    expect(readFileSync(join(cwd, 'node_modules/@flyingrobots/bijou/dist/gantt.js'), 'utf8')).toContain('2026 James Ross');
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}, 60_000);
