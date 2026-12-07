#!/usr/bin/env node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const lintTargets = [
  "bench/**/*.ts",
  "examples/**/*.ts",
  "examples/web-gpu/src/main.tsx",
  "examples/web-gpu/src/chrome/**/*.tsx",
  "examples/web-gpu/src/dom/**/*.tsx",
  "packages/**/*.ts",
  "scripts/**/*.ts",
  "tests/**/*.ts",
  "vitest.config.ts",
];

const CACHE_LOCATION = ".cache/eslint/.eslintcache";

export function eslintCacheArgs(root) {
  mkdirSync(path.join(root, ".cache", "eslint"), { recursive: true });
  return cacheArgs(CACHE_LOCATION);
}

function cacheArgs(location) {
  return ["--cache", "--cache-strategy", "content", "--cache-location", location];
}

/**
 * Pure: plans the runs and touches no file. One ESLint process per target, each with a cache of its own. A single
 * process over every target holds the typed program for the whole tree at
 * once and runs out of V8 heap; a process per target is bounded by the
 * largest target.
 */
export function eslintInvocations(_root, targets = lintTargets) {
  return targets.map((target, index) => ({
    target,
    args: [
      "--format", "json", "--no-warn-ignored",
      ...cacheArgs(`${CACHE_LOCATION}-${String(index)}-${target.replace(/[^a-z0-9]+/gi, "_")}`),
      target,
    ],
  }));
}

/** Every file once, in first-seen order: two targets may match the same file. */
export function mergeEslintResults(groups) {
  const byPath = new Map();
  for (const group of groups) {
    for (const result of group) if (!byPath.has(result.filePath)) byPath.set(result.filePath, result);
  }
  return [...byPath.values()];
}

export function runEslintJson(root, targets = lintTargets) {
  const directory = mkdtempSync(path.join(tmpdir(), "bijou-eslint-"));
  const eslintCommand = localEslintCommand(root);
  mkdirSync(path.join(root, ".cache", "eslint"), { recursive: true });
  try {
    const groups = eslintInvocations(root, targets).map((plan, index) => {
      const outputPath = path.join(directory, `eslint-${String(index)}.json`);
      const result = spawnSync(eslintCommand, ["--output-file", outputPath, ...plan.args], {
        cwd: root,
        encoding: "utf8",
        shell: process.platform === "win32",
      });
      if (result.status !== 0 && result.status !== 1) {
        process.stderr.write(`ESLint failed on ${plan.target}\n`);
        process.stderr.write(result.stderr ?? "");
        process.stderr.write(result.stdout ?? "");
        process.exit(result.status ?? 1);
      }
      return JSON.parse(readFileSync(outputPath, "utf8"));
    });
    return mergeEslintResults(groups);
  } finally {
    rmSync(directory, { force: true, recursive: true });
  }
}

export function localEslintCommand(root) {
  const executable = process.platform === "win32" ? "eslint.cmd" : "eslint";
  const localPath = path.join(root, "node_modules", ".bin", executable);
  return existsSync(localPath) ? localPath : "eslint";
}

export function summarizeEslintResults(results) {
  const rules = new Map();
  let total = 0;
  let errors = 0;
  let warnings = 0;

  for (const result of results) {
    errors += result.errorCount ?? 0;
    warnings += result.warningCount ?? 0;
    for (const message of result.messages ?? []) {
      total += 1;
      const ruleId = message.ruleId ?? "fatal";
      rules.set(ruleId, (rules.get(ruleId) ?? 0) + 1);
    }
  }

  return { total, errors, warnings, rules };
}

/** Per-file diagnostic counts, counted exactly as summarizeEslintResults counts `total`. */
export function summarizeEslintFiles(results, root) {
  const files = [];
  for (const result of results) {
    const count = (result.messages ?? []).length;
    if (count === 0) continue;
    const relative = path.relative(root, result.filePath).split(path.sep).join("/");
    files.push({ path: relative, count });
  }
  return files.sort((a, b) => b.count - a.count || a.path.localeCompare(b.path));
}

const MAX_LOCATIONS_PER_FAILURE = 20;

export function formatEslintRatchetFailures(results, baseline, root) {
  const summary = summarizeEslintResults(results);
  const failures = [];
  if (summary.total > baseline.total) failures.push(`total: ${summary.total} > ${baseline.total}`);
  if (summary.errors > baseline.errors) failures.push(`errors: ${summary.errors} > ${baseline.errors}`);
  if (summary.warnings > baseline.warnings) failures.push(`warnings: ${summary.warnings} > ${baseline.warnings}`);
  const regressedRules = new Set();
  for (const [ruleId, count] of [...summary.rules.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const baselineCount = baseline.rules.get(ruleId) ?? 0;
    if (count > baselineCount) {
      regressedRules.add(ruleId);
      failures.push(`${ruleId}: ${count} > ${baselineCount}`);
    }
  }
  if (failures.length === 0) return [];
  const locations = [];
  for (const result of results) {
    const relative = path.relative(root, result.filePath).split(path.sep).join("/");
    for (const msg of result.messages ?? []) {
      const ruleId = msg.ruleId ?? "fatal";
      if (regressedRules.size > 0 && !regressedRules.has(ruleId)) continue;
      locations.push(`  ${relative}:${msg.line ?? 0}:${msg.column ?? 0} [${ruleId}] ${msg.message ?? ""}`);
    }
  }
  const shown = locations.slice(0, MAX_LOCATIONS_PER_FAILURE);
  if (locations.length > MAX_LOCATIONS_PER_FAILURE) {
    shown.push(`  ... and ${locations.length - MAX_LOCATIONS_PER_FAILURE} more`);
  }
  return [...failures, ...shown];
}
