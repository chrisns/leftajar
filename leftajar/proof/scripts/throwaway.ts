import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createKey, extensionIdOf, readKey, release, withManifest, workspace, type Workspace } from '@leftajar/release';

/**
 * Real releases of the real extension, made by the release tool with a key that is not the production one, in a directory
 * of their own. Nothing in release/ is changed, and extension/package.json keeps its version. The production key is refused by
 * the ID it gives, wherever it lies. Of the production settings, only that public ID is used.
 * Each version differs from the last in its number alone. `directory`/releases/<version> is what release/staged would hold.
 */
export async function throwawayReleases(options: { directory: string; key: string; versions: string[]; test: () => void; productionSettings?: string }): Promise<{ extensionId: string; of: (version: string) => string }> {
  const { directory, key, versions, productionSettings = fileURLToPath(new URL('../../release/settings.json', import.meta.url)) } = options;
  const home = join(directory, 'home');
  if (existsSync(home)) throw new Error(home + ' is already there. Start with an empty directory.');
  const production = JSON.parse(readFileSync(productionSettings, 'utf8')) as { extensionId: string };
  const extensionId = existsSync(key) ? extensionIdOf(readKey(key)) : createKey(key);
  if (extensionId === production.extensionId) throw new Error('That is the production key, or a copy of it. The test machine must never have it.');
  mkdirSync(home, { recursive: true });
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
    await release(home, rehearsal, { unlock: async () => readKey(key), agree: async () => true }, version);
    cpSync(join(home, 'staged'), of(version), { recursive: true });
  }
  return { extensionId, of };
}
