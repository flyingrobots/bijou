#!/usr/bin/env node
import { readFileSync } from "node:fs";
import path from "node:path";
import { repoRoot } from "./git.mjs";
import { formatEslintRatchetFailures, runEslintJson, summarizeEslintResults } from "./eslint-results.mjs";

const baselinePath = "scripts/code-dojo/baselines/eslint.json";
const schema = "code-dojo.eslint-baseline.v1";

function readBaseline(root) {
  const parsed = JSON.parse(readFileSync(path.join(root, baselinePath), "utf8"));
  if (parsed.schema !== schema || !Number.isInteger(parsed.total) || !Array.isArray(parsed.rules)) {
    throw new Error(`${baselinePath} is not a ${schema} file`);
  }
  return {
    total: parsed.total,
    errors: parsed.errors,
    warnings: parsed.warnings,
    rules: new Map(parsed.rules.map((rule) => [rule.ruleId, rule.count])),
  };
}

function main() {
  const root = repoRoot();
  const baseline = readBaseline(root);
  const results = runEslintJson(root);
  const summary = summarizeEslintResults(results);
  const failures = formatEslintRatchetFailures(results, baseline, root);

  if (failures.length > 0) {
    process.stderr.write("\nCode Dojo: ESLint ratchet failed\n\n");
    for (const failure of failures) process.stderr.write(`- ${failure}\n`);
    process.stderr.write("\nFix the new lint findings or intentionally update the ESLint baseline.\n");
    process.exit(1);
  }

  process.stdout.write(`Code Dojo: ESLint ok (${summary.total} baselined findings held or reduced)\n`);
}

main();
