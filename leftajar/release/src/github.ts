import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Elsewhere } from './release.ts';

/** GitHub builds the same commit itself, and signs with the key in Google Cloud KMS: .github/workflows/release.yml. Nothing secret is kept there or here. */

const minutes = 60_000;
function run(cwd: string, patience: number, command: string, ...words: string[]): string {
  const { status, stdout, stderr, error } = spawnSync(command, words, { cwd, encoding: 'utf8', timeout: patience, maxBuffer: 64_000_000, stdio: ['ignore', 'pipe', 'pipe'] });
  if (error || status !== 0) throw new Error(`${command} ${words.slice(0, 2).join(' ')} failed: ${error?.message ?? (stderr.trim() || stdout.trim())}`);
  return stdout.trim();
}
const commitAt = (root: string): string => run(root, minutes, 'git', 'rev-parse', 'HEAD');

/** Whether GitHub has passed every check on this commit, and the code here is that commit but for the version that a release writes. */
export function passedOnGitHub(root: string): boolean {
  const changed = run(root, minutes, 'git', 'status', '--porcelain', '--untracked-files=no', '--', '.').split('\n').filter((line) => line !== '' && !line.endsWith('extension/package.json'));
  if (changed.length > 0) return false;
  const found = JSON.parse(run(root, minutes, 'gh', 'api', `repos/{owner}/{repo}/commits/${commitAt(root)}/check-runs?check_name=CI%20passed`)) as { check_runs: { conclusion: string | null; app: { slug: string } }[] };
  return found.check_runs.some(({ conclusion, app }) => conclusion === 'success' && app.slug === 'github-actions');
}

export function signedOnGitHub(root: string, extensionId: string, wait = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); })): Elsewhere {
  return {
    extensionId,
    async signedPackage(version, code) {
      const request = randomUUID();
      run(root, minutes, 'gh', 'workflow', 'run', 'release.yml', '--ref', 'main', '-f', `commit=${commitAt(root)}`, '-f', `version=${version}`, '-f', `code=${code}`, '-f', `request=${request}`);
      let id: number | undefined;
      for (let i = 0; id === undefined; i += 1) {
        if (i === 40) throw new Error('GitHub never began to sign');
        await wait(3000);
        const runs = JSON.parse(run(root, minutes, 'gh', 'run', 'list', '--workflow', 'release.yml', '--limit', '20', '--json', 'databaseId,displayTitle')) as { databaseId: number; displayTitle: string }[];
        id = runs.find(({ displayTitle }) => displayTitle.includes(request))?.databaseId;
      }
      console.log(`GitHub is building and signing ${version}: run ${id}`);
      run(root, 15 * minutes, 'gh', 'run', 'watch', String(id), '--exit-status', '--interval', '5');
      const folder = mkdtempSync(join(tmpdir(), 'leftajar-signed-'));
      try {
        run(root, 2 * minutes, 'gh', 'run', 'download', String(id), '--name', 'package', '--dir', folder);
        return readFileSync(join(folder, 'leftajar.crx'));
      } finally { rmSync(folder, { recursive: true }); }
    },
  };
}
