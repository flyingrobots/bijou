import { describe, expect, it } from 'vitest';
import { formatEslintRatchetFailures } from './eslint-results.mjs';

describe('formatEslintRatchetFailures', () => {
  const baseline = {
    total: 0,
    errors: 0,
    warnings: 0,
    rules: new Map<string, number>(),
  };

  it('includes file:line locations and rule IDs when the ratchet fails', () => {
    const results = [
      {
        filePath: '/repo/packages/bijou-mermaid/src/example.ts',
        errorCount: 1,
        warningCount: 0,
        messages: [
          {
            ruleId: '@typescript-eslint/prefer-nullish-coalescing',
            line: 42,
            column: 15,
            message: 'Prefer using nullish coalescing operator (`??`).',
          },
        ],
      },
    ];

    const failures = formatEslintRatchetFailures(results, baseline, '/repo');
    const output = failures.join('\n');
    expect(output).toContain('@typescript-eslint/prefer-nullish-coalescing: 1 > 0');
    expect(output).toContain('packages/bijou-mermaid/src/example.ts:42:15');
  });

  it('returns an empty list when results are within the baseline', () => {
    const results = [
      {
        filePath: '/repo/packages/bijou-mermaid/src/example.ts',
        errorCount: 0,
        warningCount: 0,
        messages: [],
      },
    ];

    expect(formatEslintRatchetFailures(results, baseline, '/repo')).toEqual([]);
  });
});
