import { V8_DOGFOOD_RELEASE_TITLE } from './release-title-v8.js';
import type { OutputMode } from '@flyingrobots/bijou';
import type { LocalizationPort } from '../../packages/bijou-i18n/src/index.js';

export interface DogfoodReleaseTitleProofLane {
  readonly id: string;
  readonly label: string;
  readonly localizationKey: string;
}
export interface DogfoodReleaseTitle {
  readonly id: string;
  readonly title: string;
  readonly titleKey: string;
  readonly summary: string;
  readonly summaryKey: string;
  readonly subtitle: string;
  readonly subtitleKey: string;
  readonly gate: string;
  readonly gateKey: string;
  readonly navigation: readonly string[];
  readonly navigationKey: string;
  readonly motif?: string;
  readonly motifKey?: string;
  readonly proofLanes: readonly DogfoodReleaseTitleProofLane[];
}
export interface DogfoodReleaseTitleFact {
  readonly key: string;
  readonly value: string;
}
export interface RenderDogfoodReleaseTitleTextOptions {
  readonly release?: DogfoodReleaseTitle;
  readonly mode: OutputMode;
  readonly width: number;
  readonly localization?: LocalizationPort;
}
export const DOGFOOD_RELEASE_TITLE_GALLERY: readonly DogfoodReleaseTitle[] =
  Object.freeze([V8_DOGFOOD_RELEASE_TITLE]);
export const CURRENT_DOGFOOD_RELEASE_TITLE = V8_DOGFOOD_RELEASE_TITLE;
export function dogfoodReleaseTitleFacts(
  release: DogfoodReleaseTitle = CURRENT_DOGFOOD_RELEASE_TITLE,
): readonly DogfoodReleaseTitleFact[] {
  return Object.freeze([
    { key: 'release_id', value: release.id },
    { key: 'release_title', value: release.title },
    ...(release.motif == null
      ? []
      : [{ key: 'release_motif', value: release.motif }]),
    ...release.proofLanes.map((lane) => ({
      key: 'proof_lane',
      value: lane.label,
    })),
    { key: 'navigation_available', value: 'true' },
  ]);
}
