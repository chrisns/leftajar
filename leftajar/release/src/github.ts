import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Elsewhere } from './release.ts';

/** GitHub builds the same commit itself, and signs with a key that never leaves Google Cloud KMS: .github/workflows/release.yml. Nothing secret is kept there or here. */

const minutes = 60_000;
export type Run = (patience: number, command: string, ...words: string[]) => string;
const runIn = (cwd: string): Run => (patience, command, ...words) => {
  const { status, stdout, stderr, error } = spawnSync(command, words, { cwd, encoding: 'utf8', timeout: patience, maxBuffer: 64_000_000, stdio: ['ignore', 'pipe', 'pipe'] });
  if (error || status !== 0) throw new Error(`${command} ${words.slice(0, 2).join(' ')} failed: ${error?.message ?? (stderr.trim() || stdout.trim())}`);
  return stdout.trim();
};
const commitNow = (run: Run): string => run(minutes, 'git', 'rev-parse', 'HEAD');

/** Whether GitHub has passed every check on this commit, and the code here is that commit but for the version that a release writes. */
export function passedOnGitHub(root: string, run = runIn(root)): boolean {
  const changed = run(minutes, 'git', 'status', '--porcelain', '--untracked-files=no', '--', '.').split('\n').filter((line) => line !== '' && !line.endsWith('extension/package.json'));
  if (changed.length > 0) return false;
  const found = JSON.parse(run(minutes, 'gh', 'api', `repos/{owner}/{repo}/commits/${commitNow(run)}/check-runs?check_name=CI%20passed`)) as { check_runs: { conclusion: string | null; app: { slug: string } }[] };
  return found.check_runs.some(({ conclusion, app }) => conclusion === 'success' && app.slug === 'github-actions');
}

export const proofType = 'https://github.com/chrisns/leftajar/signed-release/v1';
export type Made = { commit: string; version: string; code: string };

/**
 * GitHub's proof of where a package came from, made with Sigstore: a key that lasts minutes, and a public log. Chrome never looks at it, so we do.
 * gh checks that this file was made by release.yml of this repository, on main: the whole name must match, as gh before 2.102 took a longer one too. The words inside say which commit, version and code.
 */
export function checkProof(run: Run, package_: string, wanted: Made, ref = 'refs/heads/main'): void {
  const repository = run(minutes, 'gh', 'repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner');
  const proofs = JSON.parse(run(2 * minutes, process.execPath, join(import.meta.dirname, 'reach.ts'), 'gh', 'attestation', 'verify', package_, '--repo', repository,
    '--cert-identity', `https://github.com/${repository}/.github/workflows/release.yml@${ref}`, '--deny-self-hosted-runners', '--predicate-type', proofType, '--format', 'json')) as { verificationResult: { statement: { predicate: Partial<Made> } } }[];
  const right = proofs.some(({ verificationResult: { statement: { predicate } } }) => (['commit', 'version', 'code'] as const).every((name) => predicate[name] === wanted[name]));
  if (!right) throw new Error(`GitHub's proof for this package is not about ${wanted.version} from ${wanted.commit}`);
}

const sleep = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });

/** Starts a workflow on main, and comes back with its number once it has passed. */
async function onGitHub(run: Run, wait: typeof sleep, workflow: string, inputs: Record<string, string>): Promise<number> {
  const request = randomUUID();
  run(minutes, 'gh', 'workflow', 'run', workflow, '--ref', 'main', ...Object.entries({ ...inputs, request }).flatMap(([name, value]) => ['-f', `${name}=${value}`]));
  for (let i = 0; i < 40; i += 1) {
    await wait(3000);
    const runs = JSON.parse(run(minutes, 'gh', 'run', 'list', '--workflow', workflow, '--limit', '20', '--json', 'databaseId,displayTitle')) as { databaseId: number; displayTitle: string }[];
    const id = runs.find(({ displayTitle }) => displayTitle.includes(request))?.databaseId;
    if (id === undefined) continue;
    console.log(`GitHub has begun: run ${id}`);
    run(15 * minutes, 'gh', 'run', 'watch', String(id), '--exit-status', '--interval', '5');
    return id;
  }
  throw new Error('GitHub never began');
}

/** Asks .github/workflows/store.yml to build this commit again and send it for review, or to let out what was approved. */
export async function storeOnGitHub(root: string, what: 'send' | 'publish' | 'status', version: string, code: string, run = runIn(root), wait = sleep): Promise<void> {
  const id = await onGitHub(run, wait, 'store.yml', { what, commit: commitNow(run), version, code });
  if (what === 'status') console.log(run(minutes, 'gh', 'run', 'view', String(id), '--log').split('\n').find((line) => line.includes('Sent: '))?.replace(/^.*?(?=Sent: )/, '') ?? 'GitHub did not say');
}

export function signedOnGitHub(root: string, extensionId: string, run = runIn(root), wait = sleep): Elsewhere {
  return {
    extensionId,
    commit: () => commitNow(run),
    async signedPackage(version, code, commit) {
      const id = await onGitHub(run, wait, 'release.yml', { commit, version, code });
      const folder = mkdtempSync(join(tmpdir(), 'leftajar-signed-'));
      try {
        run(2 * minutes, 'gh', 'run', 'download', String(id), '--name', 'package', '--dir', folder);
        const file = join(folder, 'leftajar.crx');
        checkProof(run, file, { commit, version, code });
        return readFileSync(file);
      } finally {
        rmSync(folder, { recursive: true });
        // GitHub is to store nothing. It would go by itself after a day, so a failure here stops nothing.
        try {
          for (const artifact of run(minutes, 'gh', 'api', `repos/{owner}/{repo}/actions/runs/${id}/artifacts`, '--jq', '.artifacts[].id').split('\n').filter(Boolean)) run(minutes, 'gh', 'api', '-X', 'DELETE', `repos/{owner}/{repo}/actions/artifacts/${artifact}`);
        } catch { console.error('GitHub still has its copy of the package. It goes by itself within a day.'); }
      }
    },
  };
}
