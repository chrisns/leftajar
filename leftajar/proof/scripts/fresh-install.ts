// US10: a fresh copy installs, checks and builds, with npm ci and then with npm install, under the two lines in .npmrc.
// npm run prove runs it. It works in a copy of its own, and takes what npm has already fetched before asking the registry.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

delete process.env['LEFTAJAR_BUILT']; // nothing is built in the copy
const root = new URL('../../', import.meta.url).pathname;
const copy = mkdtempSync(join(tmpdir(), 'leftajar-fresh-'));

function run(command: string, ...words: string[]): void {
  console.log('--- ' + [command, ...words].join(' '));
  if (spawnSync(command, words, { cwd: copy, stdio: 'inherit' }).status !== 0) throw new Error([command, ...words].join(' ') + ' failed');
}

try {
  // An older npm ignores min-release-age without a word.
  const version = spawnSync('npm', ['--version'], { encoding: 'utf8' }).stdout.trim();
  const [major = 0, minor = 0] = version.split('.').map(Number);
  if (major < 11 || (major === 11 && minor < 10)) throw new Error('npm ' + version + ' is too old. 11.10 or later.');
  // What git holds or would take: nothing installed or built, and never a key or the household's own settings.
  const files = spawnSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: root, encoding: 'utf8' }).stdout.split('\0').filter((file) => file && existsSync(root + file));
  if (files.length === 0) throw new Error('git lists no files here');
  for (const install of ['ci', 'install']) {
    rmSync(copy, { recursive: true, force: true });
    for (const file of files) cpSync(root + file, join(copy, file));
    run('npm', install, '--prefer-offline');
    run('npm', 'run', 'check');
    run('npm', 'run', 'build', '--workspace', '@leftajar/server', '--workspace', '@leftajar/extension');
    // The parent page has no build of its own: the server's image makes it.
    run(process.execPath, 'parent/scripts/build.ts');
  }
  console.log('A fresh copy installs, checks and builds');
} finally {
  rmSync(copy, { recursive: true, force: true });
}
