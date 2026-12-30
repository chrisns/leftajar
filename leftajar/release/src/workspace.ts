import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { manifestUpdateUrl, withManifest } from './check-package.ts';
import type { Workspace } from './release.ts';
import type { Files } from './zip.ts';
import { hasPassed } from './tested.ts';

export const root = new URL('../../', import.meta.url).pathname;
const source = join(root, 'extension/package.json');

/** Without these, a pass would mean nothing. */
export const mustBeTested = ['contract', 'extension', 'server', 'parent'];

/**
 * The real workspace. extension/scripts/build.ts does the building, with the version from extension/package.json.
 */
export const workspace: Workspace & { filesToSign(): Files } = {
  version: () => (JSON.parse(readFileSync(source, 'utf8')) as { version: string }).version,

  setVersion(version) {
    writeFileSync(source, withVersion(readFileSync(source, 'utf8'), version));
  },

  test() {
    if (hasPassed(root)) { console.log('This very code has passed every test in the last 12 hours, so they are not run again.'); return; }
    const checked = run('typecheck');
    for (const name of mustBeTested) {
      if (checked.includes(`${name}/tsconfig.json: EMPTY`)) throw new Error(`${name}/ has no code`);
      if (!hasTests(join(root, name))) throw new Error(`${name}/ has no tests`);
    }
    run('test');
    // Password boxes, closed frames, the database and what the pages show exist only in a real browser. This is all that
    // npm run prove has, so it need not be run first. It notes the pass.
    run('whole');
  },

  /** The build with what a release adds to it, for signing on GitHub. */
  filesToSign: () => withManifest(workspace.build(), { update_url: manifestUpdateUrl }),

  build() {
    // A new, empty place each time, so an old build cannot pass for this one.
    const holder = mkdtempSync(join(tmpdir(), 'leftajar-build-'));
    try {
      const out = join(holder, 'extension');
      check(spawnSync(process.execPath, ['scripts/build.ts', '--out', out, '--update-url', manifestUpdateUrl], { cwd: join(root, 'extension'), encoding: 'utf8' }), 'Building the extension');
      return new Map(filesIn(out).map((name) => [name, readFileSync(join(out, name))]));
    } finally { rmSync(holder, { recursive: true }); }
  },
};

/** Changes the version and not one other character. */
export function withVersion(packageJson: string, version: string): string {
  const changed = packageJson.replace(/("version":\s*")[^"]*(")/, (_all, open: string, close: string) => open + version + close);
  if ((JSON.parse(changed) as { version?: string }).version !== version) throw new Error('extension/package.json has no version to change');
  return changed;
}
function run(script: string): string {
  return check(spawnSync('npm', ['run', script], { cwd: root, encoding: 'utf8', maxBuffer: 64_000_000 }), `npm run ${script}`);
}
function check(result: SpawnSyncReturns<string>, what: string): string {
  if (result.error) throw result.error;
  process.stdout.write(result.stdout + result.stderr);
  if (result.status !== 0) throw new Error(`${what} failed`);
  return result.stdout;
}
const filesIn = (directory: string): string[] => readdirSync(directory, { recursive: true, withFileTypes: true })
  .filter((entry) => !entry.isDirectory())
  .map((entry) => join(entry.parentPath, entry.name).slice(directory.length + 1));
const hasTests = (directory: string): boolean => ['src', 'test'].some((folder) => existsSync(join(directory, folder))
  && filesIn(join(directory, folder)).some((name) => name.endsWith('.test.ts')));
