import { readDocumentationFile as readFileSync } from '../../../scripts/documentation-corpus.js';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createTestContext } from '../../../packages/bijou/src/adapters/test/index.js';
import { runScript } from '../../../packages/bijou-tui/src/driver.js';
import { createDocsApp } from '../../../examples/docs/app.js';
import { existsRepoPath, readRepoFile } from '../repo.js';
import { must } from '@flyingrobots/bijou/adapters/test';
import { BIJOU_RELEASE_LINE } from '../../../examples/docs/app-release-line.js';

const PACKAGE_JSON = readFileSync(resolve(import.meta.dirname, '..', '..', '..', 'packages', 'bijou', 'package.json'), 'utf8');
const BIJOU_VERSION = must(/"version":\s*"([^"]+)"/u.exec(PACKAGE_JSON)?.[1], 'bijou package version');

function frameText(frame: { width: number; height: number; get(x: number, y: number): { char?: string } }) {
  let text = '';
  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      text += frame.get(x, y).char ?? ' ';
    }
    text += '\n';
  }
  return text;
}

describe('DF-023 publish repo, package, and release guides in DOGFOOD', () => {
  it('captures the cycle as a real design doc', () => {
    const cycle = readRepoFile('docs/design/DF-023-publish-repo-package-and-release-guides-in-dogfood.md');

    expect(cycle).toContain('## Sponsor human');
    expect(cycle).toContain('## Sponsor agent');
    expect(cycle).toContain('## Hill');
    expect(cycle).toContain('## Playback questions');
    expect(cycle).toContain('## Accessibility / assistive reading posture');
    expect(cycle).toContain('## Localization / directionality posture');
    expect(cycle).toContain('## Agent inspectability / explainability posture');
    expect(cycle).toContain('## Non-goals');
  });

  it('publishes repo orientation inside Guides', async () => {
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 120, rows: 40 } });
    const app = createDocsApp(ctx, { initialRoute: 'docs' });
    const result = await runScript(app, [{
      msg: { type: 'docs', msg: { type: 'select-guide', guideId: 'documentation-map' } },
    }], { ctx });
    const text = frameText(must(result.frames.at(-1)));

    expect(result.model.docsModel.activePageId).toBe('guides');
    expect(text).toContain('Documentation Map');
    expect(text).toContain('complete book');
    expect(text).toContain('426 guides');
  });

  it('publishes package explainer pages in the Packages section', async () => {
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 120, rows: 40 } });
    const app = createDocsApp(ctx, { initialRoute: 'docs', initialPageId: 'packages' });
    const opened = await runScript(app, [], { ctx });
    const packagesText = frameText(must(opened.frames.at(-1)));

    expect(opened.model.docsModel.activePageId).toBe('packages');
    expect(packagesText).toContain('Packages Overview');
    expect(packagesText).toContain('@flyingrobots/bijou');
    expect(packagesText).toContain('@flyingrobots/bijou-tui');
    expect(packagesText).toContain('bijou-i18n-tools-node');
    expect(packagesText).toContain('left pane');
    expect(packagesText).not.toContain('left lane');

    const packageDoc = await runScript(app, [
      { msg: { type: 'docs', msg: { type: 'select-guide', guideId: 'package-bijou' } } },
    ], { ctx });
    const packageText = frameText(must(packageDoc.frames.at(-1)));

    expect(packageText).toContain('The pure, zero-dependency core of Bijou.');
    expect(packageText).toContain('Surface primitives without abandoning');
  });

  // Nav titles and guide ids key off the release LINE; document bodies keep the
  // exact version. Two reasons, both surfaced by cutting the first prerelease
  // (#523): these guides open `docs/releases/<line>/`, so the line is what they
  // name; and `What's New in v8.0.0-rc.1` overflowed the nav column at 120x40,
  // rendering as `What's New in v8.0.0-rc.` and failing this assertion.
  it('publishes the current release story and migration guide in Release', async () => {
    const versionSlug = BIJOU_RELEASE_LINE.replaceAll('.', '-');
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 120, rows: 40 } });
    const app = createDocsApp(ctx, { initialRoute: 'docs', initialPageId: 'release' });
    const opened = await runScript(app, [], { ctx });
    const releaseText = frameText(must(opened.frames.at(-1)));

    expect(opened.model.docsModel.activePageId).toBe('release');
    expect(releaseText).toContain(`What's New in v${BIJOU_RELEASE_LINE}`);
    expect(releaseText).toContain(`Migration Guide v${BIJOU_RELEASE_LINE}`);

    const whatsNew = await runScript(app, [
      { msg: { type: 'docs', msg: { type: 'select-guide', guideId: `release-whats-new-${versionSlug}` } } },
    ], { ctx });
    expect(frameText(must(whatsNew.frames.at(-1)))).toContain(`New in Bijou ${BIJOU_RELEASE_LINE}`);

    const migration = await runScript(app, [
      { msg: { type: 'docs', msg: { type: 'select-guide', guideId: `release-migration-${versionSlug}` } } },
    ], { ctx });
    expect(frameText(must(migration.frames.at(-1)))).toContain(`Migrating to Bijou ${BIJOU_RELEASE_LINE}`);
  });

  it('keeps the release-story proof chain in the main reader flow', async () => {
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 140, rows: 48 } });
    const app = createDocsApp(ctx, { initialRoute: 'docs', initialPageId: 'release' });

    const story = await runScript(app, [
      { msg: { type: 'docs', msg: { type: 'select-guide', guideId: 'release-story-current' } } },
    ], { ctx });
    const storyText = frameText(must(story.frames.at(-1)));

    expect(storyText).toContain('Current Release Story');
    expect(storyText).toContain('What\'s New');
    expect(storyText).toContain('GraphQL proof walkthrough');
    expect(storyText).toContain('CHANGELOG');

    const proof = await runScript(app, [
      { msg: { type: 'docs', msg: { type: 'select-guide', guideId: 'release-graphql-proof' } } },
    ], { ctx });
    const proofText = frameText(must(proof.frames.at(-1)));

    expect(proofText).toContain('NavigationListBlock');
    expect(proofText).toContain('examples/docs/fixtures/graphql/navigation-list.graphql');
    expect(proofText).toContain('GraphQL SDL');
    expect(proofText).toContain('bijou-block/1');
    expect(proofText).toContain('ui-scene-ir/1');
    expect(proofText).toContain('terminal Surface proof');
    expect(proofText).toContain('graphql-bijou-block-debug/1');

    const changelog = await runScript(app, [
      { msg: { type: 'docs', msg: { type: 'select-guide', guideId: 'release-changelog-history' } } },
    ], { ctx });
    const changelogText = frameText(must(changelog.frames.at(-1)));

    expect(changelogText).toContain('CHANGELOG.md');
    expect(changelogText).toContain('[7.2.0]');
    expect(changelogText).toContain('[7.1.0]');
    expect(changelogText).toContain('[5.0.0]');
    expect(changelogText).not.toContain('[6.0.0] - skipped public package release');
  });

  it('moves DF-023 out of the active 4.1.0 blocker list', () => {
    expect(existsRepoPath('docs/design/DF-023-publish-repo-package-and-release-guides-in-dogfood.md')).toBe(true);
    expect(existsRepoPath('docs/BACKLOG/v4.1.0/DF-023-publish-repo-package-and-release-guides-in-dogfood.md')).toBe(false);
  });
});
