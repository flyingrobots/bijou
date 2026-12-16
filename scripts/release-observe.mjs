// Host boundary. Only public tracker facts cross into the sealed checkout.
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const repository = 'flyingrobots/bijou';
function git(...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}
function pages(endpoint) {
  const output = execFileSync('gh', ['api', '--hostname', 'github.com', '--paginate', '--slurp',
    'repos/' + repository + '/' + endpoint + '&per_page=100'], { cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  const data = JSON.parse(output);
  if (!Array.isArray(data) || !data.length || !data.every(Array.isArray)) throw new Error('Missing GitHub pages');
  return data.flat();
}

function observe(milestone) {
  const revision = git('rev-parse', 'HEAD');
  if (git('status', '--porcelain', '--untracked-files=normal')) throw new Error('Release requires a clean checkout');
  const remote = execFileSync('gh', ['api', '--hostname', 'github.com',
    'repos/' + repository + '/commits/' + revision, '--jq', '.sha'], { cwd, encoding: 'utf8' }).trim();
  if (remote !== revision) throw new Error('Revision unavailable in Bijou');
  const matches = pages('milestones?state=all').filter(m => m.title === milestone);
  if (matches.length !== 1) throw new Error('Expected one matching Bijou milestone');
  const [target] = matches;
  const number = target.number;
  if (!Number.isSafeInteger(number) || target.url !== 'https://api.github.com/repos/' + repository + '/milestones/' + number) {
    throw new Error('Unexpected milestone identity');
  }
  const items = pages('issues?state=all&milestone=' + number).map(row => {
    if (row.milestone.url !== target.url || row.repository_url !== 'https://api.github.com/repos/' + repository) {
      throw new Error('Unexpected issue repository or milestone');
    }
    return {
      number: row.number, milestone: row.milestone.number, state: row.state,
      kind: row.pull_request ? 'pull-request' : 'issue', labels: row.labels.map(label => label.name).sort(),
    };
  }).sort((a, b) => a.number - b.number);
  return { repository, revision, milestone, number, open: target.open_issues, closed: target.closed_issues, items };
}

function main(args) {
  const hosted = args[0] === '--isolated-ci';
  if (hosted) args.shift();
  const milestone = args.length === 1 && args[0].startsWith('--milestone=')
    ? args[0].slice('--milestone='.length)
    : args.length === 2 && args[0] === '--milestone' ? args[1] : undefined;
  if (args.length && (!milestone || !/^v[0-9][\w.-]*$/.test(milestone))) {
    throw new Error('Expected --milestone vX.Y.Z');
  }
  const observed = Date.now();
  const snapshot = milestone && observe(milestone);
  const payload = snapshot ? Buffer.from(JSON.stringify({ ...snapshot, observed })).toString('base64') : '';
  if (payload.length > 100000) throw new Error('Milestone exceeds the sealed argument budget');
  const env = { ...process.env };
  delete env.GH_TOKEN;
  delete env.GITHUB_TOKEN;
  const result = spawnSync(process.execPath, ['scripts/docker-seal/run.mjs', ...(hosted ? ['--isolated-ci'] : []),
    '--', 'node', 'scripts/docker-seal/dispatch.mjs', '--', 'node', '--import', 'tsx', 'scripts/release-readiness.ts',
    ...args, ...(payload ? [payload] : [])], { cwd, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) return result.status ?? 1;
  if (snapshot && JSON.stringify(observe(milestone)) !== JSON.stringify(snapshot)) {
    throw new Error('Checkout or milestone changed during verification. Run readiness again.');
  }
  return 0;
}
try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  console.error('release:readiness:', error.message);
  process.exitCode = 1;
}
