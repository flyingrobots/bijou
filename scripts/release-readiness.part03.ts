import { statSync } from 'node:fs';
import { readDocumentationFile as readFileSync } from './documentation-corpus.js';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readCurrentWorkspaceVersion } from './release-metadata.part02.js';
import { verifyMilestone } from './milestone-evidence.js';
import {
  type ReleaseReadinessDocsSnapshot,
  type ReleaseReadinessIO,
  buildReleaseReadinessPlan,
} from './release-readiness.part01.js';
import {
  buildReleaseReadinessReport,
  defaultRunCommand,
  formatReleaseReadinessReport,
} from './release-readiness.part02.js';

export function runReleaseReadiness(io: ReleaseReadinessIO = {}): number {
  const cwd = resolve(io.cwd ?? process.cwd());
  const stdout = io.stdout ?? ((text: string) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text: string) => process.stderr.write(text));
  const runCommand = io.runCommand ?? defaultRunCommand;
  const plan = buildReleaseReadinessPlan();

  if (io.milestone != null) {
    if (!io.trackerItems) throw new Error('Missing milestone evidence');
    const report = buildReleaseReadinessReport({
      milestone: io.milestone,
      trackerItems: io.trackerItems,
      docs: io.docs ?? readReleaseReadinessDocs(cwd, io.milestone),
      plan,
    });
    stdout(formatReleaseReadinessReport(report));
    if (report.status === 'blocked') {
      stderr(`release-readiness: ${io.milestone} report is blocked\n`);
      return 1;
    }
  }

  for (const step of plan) {
    stdout(`==> ${step.label}\n`);
    const result = runCommand(step, cwd);
    if (result.error) {
      stderr(
        `release-readiness: ${step.label} failed: ${result.error.message}\n`,
      );
      return 1;
    }
    if (result.status !== 0) {
      stderr(
        `release-readiness: ${step.label} exited with status ${String(result.status ?? 'null')}\n`,
      );
      return result.status ?? 1;
    }
  }

  stdout('release-readiness: ok\n');
  return 0;
}
export function parseReleaseReadinessArgs(args: readonly string[]): {
  readonly milestone?: string;
} {
  let milestone: string | undefined;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--milestone') {
      const value = args[index + 1];
      if (value == null || value.startsWith('--')) {
        throw new Error('--milestone requires a value');
      }
      milestone = value;
      index += 1;
      continue;
    }
    if (arg?.startsWith('--milestone=')) {
      milestone = arg.slice('--milestone='.length);
      if (milestone === '') throw new Error('--milestone requires a value');
      continue;
    }
    throw new Error(`unknown release:readiness option: ${String(arg)}`);
  }
  return milestone == null ? {} : { milestone };
}
export function readReleaseReadinessDocs(
  cwd: string,
  milestone: string,
): ReleaseReadinessDocsSnapshot {
  const version = milestone.replace(/^v/, '');
  const releasePacketPath = [
    `docs/releases/${version}/stable-acceptance.md`,
    `docs/releases/${version}/README.md`,
  ].find((path) => statSync(resolve(cwd, path), { throwIfNoEntry: false })?.isFile() === true);
  return Object.freeze({
    changelog: readFileSync(resolve(cwd, 'docs/CHANGELOG.md'), 'utf8'),
    releaseGuide: readFileSync(resolve(cwd, 'docs/release.md'), 'utf8'),
    releasePacketExists: releasePacketPath !== undefined,
    releasePacketPath,
  });
}
export function main(): void {
  try {
    const args = process.argv.slice(2);
    const payload = args.length ? args.pop() : undefined;
    const { milestone } = parseReleaseReadinessArgs(args);
    if (payload !== undefined && !milestone) throw new Error('Missing milestone or observation');
    if (!milestone) {
      process.exitCode = runReleaseReadiness();
      return;
    }
    const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const snapshot: unknown = JSON.parse(Buffer.from(payload ?? '', 'base64').toString('utf8'));
    const docs = readReleaseReadinessDocs(process.cwd(), milestone);
    if (!docs.releasePacketPath) throw new Error('Missing release packet');
    const trackerItems = verifyMilestone(snapshot, milestone, revision, Date.now(), {
      status: execFileSync('git', ['status', '--porcelain', '-z', '--untracked-files=normal'], { encoding: 'utf8' }),
      omitted: execFileSync('git', ['ls-tree', '-rz', '--name-only', 'HEAD', '--', '.claude/'], { encoding: 'utf8' })
        .split('\0').filter(Boolean),
      packet: readFileSync(docs.releasePacketPath, 'utf8'),
      version: readCurrentWorkspaceVersion(process.cwd()),
    });
    console.log('Sealed readiness', milestone, revision, trackerItems.length, 'tracker items');
    process.exitCode = runReleaseReadiness({ milestone, trackerItems, docs });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`release-readiness: ${message}\n`);
    process.exitCode = 1;
  }
}
