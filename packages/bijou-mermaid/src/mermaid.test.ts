import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BIJOU_LIGHT, themeContrastRatio } from '@flyingrobots/bijou';
import { chalkStyle } from '@flyingrobots/bijou-node';
import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { SURVEY_SHELL_THEMES } from '../examples/survey-themes.js';
import { DEMOS_A } from '../examples/demo-samples-a.js';
import { DEMOS_B } from '../examples/demo-samples-b.js';
import showcaseSyntax from '../examples/showcase-syntax.json' with { type: 'json' };
import { showcaseCode } from '../examples/showcase-code.js';
import { showcaseHeading } from '../examples/showcase-heading.js';
import {
  renderAgentflowToSurface,
  renderErToSurface,
  renderInfoToSurface,
  renderMermaid,
  renderPieToSurface,
  renderRadarToSurface,
  renderSankeyToSurface,
  renderVennToSurface,
  resolveMermaidPalette,
  terminalMeasurer,
} from './index.js';
describe('@flyingrobots/bijou-mermaid', () => {
  it.each(['H', 'F'])('preserves the middle stroke of the Risque %s', (name) => {
    const heading = showcaseHeading(name, 100, 35, createTestContext());
    const middle = Math.floor(heading.width / 2);
    const stroke = [2, 3, 4].map((y) => heading.get(middle, y).char).join('');
    expect(stroke).toMatch(/[\u2801-\u28ff]/u);
  });

  it('renders a 26-dot Braille heading and keeps a plain diagram name in accessible mode', () => {
    const heading = showcaseHeading('pie', 100, 35, createTestContext());
    expect(heading.height).toBe(7);
    expect(heading.width).toBeLessThanOrEqual(100);
    const row = (y: number) => Array.from({ length: heading.width }, (_, x) => heading.get(x, y).char);
    const firstInk = row(0).findIndex((char) => /[\u2801-\u28ff]/u.test(char));
    expect(heading.get(firstInk, 0).fg).toBe(createTestContext().semantic('accent').hex);
    expect(row(0).join('')).toMatch(/[\u2801-\u28ff]/u);
    const lastRowDots = row(6).map((char) => (char.codePointAt(0) ?? 0) - 0x2800);
    expect(lastRowDots.some((dots) => dots > 0)).toBe(true);
    expect(lastRowDots.every((dots) => (dots & 0xe4) === 0)).toBe(true);

    const plain = showcaseHeading('pie', 100, 35, createTestContext({ mode: 'accessible' }));
    expect(plain.height).toBe(1);
    expect([0, 1, 2].map((x) => plain.get(x, 0).char).join('')).toBe('PIE');
  });

  it('shows the matching TypeScript with themed syntax and muted line numbers', () => {
    const ctx = createTestContext({ style: chalkStyle({ level: 3 }) });
    const demo = DEMOS_A.find(({ name }) => name === 'venn');
    if (demo === undefined) throw new Error('Expected the Venn showcase demo.');
    const source = showcaseCode(demo.typescript, 120, ctx);
    const row = (y: number) => source.getRow(y).map(({ char }) => char).join('');
    const listing = Array.from({ length: source.height }, (_, y) => row(y)).join('\n');
    expect(row(0).startsWith(' 1  import')).toBe(true);
    expect(source.get(1, 0).fg).toBe(ctx.semantic('muted').hex);
    expect(source.get(4, 0).fg).toBe(ctx.semantic('accent').hex);
    expect(source.get(11, 1).fg).toBe(ctx.semantic('success').hex);
    expect(listing).toContain('renderVennToSurface');
    expect(listing).toContain('width: 60');
    expect(listing).toContain('height: 20');
    expect(demo.render(ctx).surface.width).toBe(60);
  });

  it('includes generated Graft highlighting for every showcase snippet', () => {
    const hashes = [...DEMOS_A, ...DEMOS_B].map(({ typescript }) => createHash('sha256').update(typescript).digest('hex'));
    expect(Object.keys(showcaseSyntax).sort()).toEqual(hashes.sort());
  });

  it('loads ten ranked survey pairs with readable terminal roles', () => {
    expect(SURVEY_SHELL_THEMES).toHaveLength(10);
    expect(SURVEY_SHELL_THEMES[0]?.label).toBe('Visual Studio C/C++');
    for (const { label, modes } of SURVEY_SHELL_THEMES) {
      expect(modes?.map(({ id }) => id)).toEqual(['dark', 'light']);
      for (const { id, theme } of modes ?? []) {
        for (const [role, color] of Object.entries(theme.semantic)) {
          for (const { bg } of Object.values(theme.surface)) {
            expect(bg && themeContrastRatio(color.hex, bg), `${label} ${id} ${role} on ${String(bg)}`)
              .toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });

  it('measures wide and emoji graphemes using Bijou graphemeWidth', () => {
    expect(terminalMeasurer.width('abc', 1, 0)).toBe(3);
    expect(terminalMeasurer.width('日本語', 1, 0)).toBe(6);
  });

  it('resolves palette tokens from BijouContext', () => {
    const ctx = createTestContext({ mode: 'interactive' });
    const pal = resolveMermaidPalette(ctx);
    expect(pal.accent).toBe(ctx.semantic('accent').hex);
    expect(pal.border).toBe(ctx.border('primary').hex);
    expect(pal.series.length).toBeGreaterThanOrEqual(6);
  });

  it('respects Bijou pipe mode lowering by stripping ANSI codes', () => {
    const pipeCtx = createTestContext({ mode: 'pipe' });
    const out = renderMermaid('flowchart LR\n  A[Start] --> B[End]', { ctx: pipeCtx });
    expect(out).toContain('Start');
    expect(out).toContain('End');
    expect(out.includes('\x1b')).toBe(false);
  });

  it.each(['info\n  showInfo', '---\ntitle: A longer title for the Mermaid information diagram\n---\ninfo\n  showInfo'])(
    'keeps Info text inside the frame for %j',
    (source) => {
      const { text } = renderInfoToSurface(source);
      const [, heading, engine, title, supported] = text.split('\n');
      expect(heading).toMatch(/^│ .* │$/u);
      expect(engine).toMatch(/^│ Diagram Engine : Pele Layout \+ Bijou Surface +│$/u);
      expect(title).toMatch(/^│ Title +: .* +│$/u);
      expect(supported).toMatch(/^│ Supported +: 33 \/ 33 Mermaid Types +│$/u);
    },
  );

  it('fills the light pie with Braille dots in the legend colors', () => {
    const ctx = createTestContext({ theme: BIJOU_LIGHT, colorScheme: 'light' });
    const { surface, text } = renderPieToSurface('pie\n  "Chrome" : 65\n  "Safari" : 35', { ctx });

    expect(text).not.toContain('█');
    expect(text).toContain('Chrome (65.0%)');
    expect(text).toContain('Safari (35.0%)');
    expect(surface.get(21, 10)).toMatchObject({ char: '⣿', fg: ctx.semantic('accent').hex });
    expect(surface.get(8, 8)).toMatchObject({ char: '⣿', fg: ctx.semantic('success').hex });
  });

  it('renders ER, Venn, Radar, Sankey, and Agentflow cleanly', () => {
    const ctx = createTestContext({ mode: 'pipe' });
    const er = renderErToSurface('erDiagram\n  USER ||--o{ ORDER : places\n  USER {\n    uuid id PK\n  }', { ctx });
    expect(er.text).toContain('USER');
    expect(er.text).toContain('PK');

    const venn = renderVennToSurface('venn-beta\n  set A["Alpha"]:10\n  set B["Beta"]:10\n  union A,B["Both"]:3', { ctx });
    expect(venn.text).toContain('Alpha');
    expect(venn.text).toContain('Both');

    const radar = renderRadarToSurface('radar-beta\n  axis a, b, c\n  curve x{10, 20, 30}', { ctx });
    expect(radar.text).toContain('■ x');

    const sankey = renderSankeyToSurface('sankey-beta\nA,B,30\nA,C,10', { ctx });
    expect(sankey.text).toContain('▌A');

    const agent = renderAgentflowToSurface('agentflow-beta LR\n  U[User] --> A(Planner)\n  A --> T[Tool]\n  T --> A', { ctx });
    expect(agent.text).toContain('Planner');
  });
});
