import { createNodeContext } from '@flyingrobots/bijou-node';
import { DEMOS_A } from './demo-samples-a.js';
import { DEMOS_B } from './demo-samples-b.js';

const ctx = createNodeContext();
const DEMOS = [...DEMOS_A, ...DEMOS_B];

const args = process.argv.slice(2);
if (args.includes('--list')) {
  console.log(DEMOS.map((d, i) => `${i + 1}. ${d.name}`).join('\n'));
  process.exit(0);
}

const filter = args.find((a) => !a.startsWith('-'))?.toLowerCase();
const selected = filter ? DEMOS.filter((d) => d.name.toLowerCase().includes(filter)) : DEMOS;

let passed = 0;
let failed = 0;

for (const demo of selected) {
  console.log(`\n==================== ${demo.name.toUpperCase()} ====================`);
  try {
    console.log(demo.run(ctx));
    passed++;
  } catch (err) {
    failed++;
    console.error(`[ERROR in ${demo.name}]:`, err instanceof Error ? err.message : err);
  }
}

console.log(`\nSummary: ${passed}/${selected.length} rendered (${failed} failed).`);
if (failed > 0) process.exit(1);
