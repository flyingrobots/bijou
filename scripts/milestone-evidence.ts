import type { ReleaseReadinessTrackerItem } from './release-readiness-tracker.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function record(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new Error('Invalid milestone record');
  return value;
}

function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new Error('Invalid milestone count');
  return value;
}

function trackerItem(value: unknown, target: number): ReleaseReadinessTrackerItem {
  const row = record(value);
  const number = count(row['number']);
  const kind = row['kind'];
  const state = row['state'];
  const labels: unknown = row['labels'];
  if (number === 0 || row['milestone'] !== target || (kind !== 'issue' && kind !== 'pull-request')
    || (state !== 'open' && state !== 'closed') || !Array.isArray(labels)) {
    throw new Error('Invalid milestone item');
  }
  return {
    number, kind, state, title: '#' + String(number),
    labels: labels.map((label: unknown) => {
      if (typeof label !== 'string' || !label.trim()) throw new Error('Invalid milestone label');
      return label;
    }),
  };
}

/** The freshness bound applies at admission. The host checks for changes again after the gate. */
export function verifyMilestone(
  data: unknown, milestone: string, revision: string, now: number, checkout: { status: string; packet: string; version: string; omitted?: readonly string[] },
): readonly ReleaseReadinessTrackerItem[] {
  const snapshot = record(data);
  if (snapshot['repository'] !== 'flyingrobots/bijou' || snapshot['milestone'] !== milestone
    || !/^v[0-9][\w.-]*$/.test(milestone) || snapshot['revision'] !== revision || !/^[a-f0-9]{40}$/.test(revision)) {
    throw new Error('Wrong release repository, milestone or checkout');
  }
  const age = now - count(snapshot['observed']);
  if (age < 0 || age > 600_000) throw new Error('Milestone evidence outside ten-minute admission window');
  const number = count(snapshot['number']);
  if ('v' + checkout.version !== milestone) throw new Error('Workspace version does not match milestone');
  // The seal omits .claude from the worktree while retaining the full Git index.
  const expected = (checkout.omitted ?? []).map(path => ' D ' + path + '\0').join('');
  if (checkout.status !== expected) throw new Error('Unexpected sealed file changes: ' + JSON.stringify(checkout.status.slice(0, 320)));
  const links = [...checkout.packet.matchAll(/\(https:\/\/github\.com\/flyingrobots\/bijou\/milestone\/(\d+)\)/gu)];
  if (links.length !== 1 || links[0]?.[1] !== String(number)) {
    throw new Error('Milestone does not match the release packet');
  }
  const rows: unknown = snapshot['items'];
  if (!number || !Array.isArray(rows)) throw new Error('Missing milestone observations');
  const items = rows.map((row: unknown) => trackerItem(row, number));
  const open = items.filter(item => item.state === 'open').length;
  if (new Set(items.map(item => item.number)).size !== items.length
    || open !== count(snapshot['open']) || items.length - open !== count(snapshot['closed'])) {
    throw new Error('Incomplete or duplicate milestone observations');
  }
  return items;
}
