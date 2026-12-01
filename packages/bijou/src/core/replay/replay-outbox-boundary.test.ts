import { describe, expect, it } from 'vitest';
import { createMemoryReplayOutbox } from './memory-replay-outbox.js';
import type { ReplayEventInput } from './replay-event.js';
import { createReplayOutbox } from './replay-outbox.js';
import { ReplayOutboxError } from './replay-outbox-error.js';

const fact = (atMs: number): ReplayEventInput => ({
  tick: 0, atMs, kind: 'debug-fact', payload: { name: 'n', value: atMs },
});

describe('ReplayOutbox input and sink boundaries', () => {
  it('rejects an event accessor without invoking it', () => {
    const outbox = createMemoryReplayOutbox();
    let reads = 0;
    const event = Object.defineProperty(fact(0), 'tick', { get: () => ++reads });
    expect(() => outbox.append(event)).toThrow('invalid-envelope');
    expect(reads).toBe(0);
  });

  it('rejects symbol keys and hidden fields in the envelope', () => {
    const outbox = createMemoryReplayOutbox();
    const symbolEvent = { ...fact(0), [Symbol('extra')]: 1 };
    const hiddenEvent = Object.defineProperty(fact(0), 'extra', { value: 1 });
    expect(() => outbox.append(symbolEvent)).toThrow('invalid-envelope');
    expect(() => outbox.append(hiddenEvent)).toThrow('invalid-envelope');
  });

  it('refuses a nested append before assigning another sequence number', () => {
    const lines: string[] = [];
    let attempted = false;
    let nested: unknown;
    let closes = 0;
    const outbox = createReplayOutbox({
      writeLine(line) {
        if (!attempted) {
          attempted = true;
          try {
            nested = outbox.append(fact(1));
          } catch (error: unknown) {
            nested = error;
          }
        }
        lines.push(line);
      },
      close() {
        closes += 1;
      },
    });
    expect(outbox.append(fact(0))).toBe(0);
    expect(nested).toBeInstanceOf(ReplayOutboxError);
    expect(nested).toMatchObject({ code: 'busy' });
    expect(lines).toHaveLength(1);
    expect(outbox.nextSeq).toBe(1);
    expect(closes).toBe(0);
  });
});
