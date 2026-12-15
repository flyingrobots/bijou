import type { ReleaseReadinessTrackerItem } from './release-readiness-tracker.js';

export function verifyMilestone(
  data: unknown, milestone: string, revision: string, now: number,
): readonly ReleaseReadinessTrackerItem[] {
  throw new Error('Milestone verification not implemented');
}
