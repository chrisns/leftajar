import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createKey, extensionIdOf, readKey, release, withManifest, workspace, type Workspace } from '@leftajar/release';

/**
 * Real releases of the real extension, made by the release tool with a key that is not the production one, in a directory
 * of their own. Nothing in release/ is read or changed, and extension/package.json keeps its version.
 * Each version differs from the last in its number alone. `directory`/releases/<version> is what release/staged would hold.
 */
export function throwawayReleases(options: { directory: string; key: string; versions: string[]; test: () => void }): { extensionId: string; of: (version: string) => string } {
  const { directory, key, versions } = options;
  const home = join(directory, 'home');
  if (existsSync(home)) throw new Error(home + ' is already there. Start with an empty directory.');
  mkdirSync(home, { recursive: true });
  const extensionId = existsSync(key) ? extensionIdOf(readKey(key)) : createKey(key);
  writeFileSync(join(home, 'names.txt'), 'Bartholomew\n');
  writeFileSync(join(home, 'settings.json'), JSON.stringify({
    baseAddress: 'https://updates.example', channels: ['trial', 'child-1'], extensionId, signingKey: key, neverShip: join(home, 'names.txt'),
  }));
  let current = versions[0]!;
  const rehearsal: Workspace = {
    version: () => current, setVersion: (version) => { current = version; }, test: options.test,
    build: () => withManifest(workspace.build(), { version: current }),
  };
  const of = (version: string): string => join(directory, 'releases', version);
  for (const version of versions) {
    release(home, rehearsal, version);
    cpSync(join(home, 'staged'), of(version), { recursive: true });
  }
  return { extensionId, of };
}
