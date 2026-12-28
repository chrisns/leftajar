import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createKey } from './key.ts';
import { Records, pathOf } from './records.ts';
import { promote, release, restage, undo, type Made } from './release.ts';
import { updateUrl } from './update-xml.ts';
import { workspace } from './workspace.ts';

const usage = `npm run release -- [patch | minor | major | 0.2.0]   test, build, sign and publish to the first channel
npm run promote -- <channel>                         give a child what the first channel has now
npm run undo -- <version> [channel ...]              publish an older version's code again, under a new number
npm run status                                       what each channel has, and the address for its policy
npm run restage                                      write staged/ again from history.json and kept/
npm run create-key                                   once, ever`;

const home = new URL('..', import.meta.url).pathname;
const contract = new URL('../../contract/', import.meta.url).pathname;

function say({ release: made, channels }: Made): void {
  console.log(`\nVersion ${made.version} is ready for: ${channels.join(', ')}`);
  console.log(`Extension ${made.extensionId}\nCopy ${join(home, 'staged')} to the server. Nothing has left this computer.`);
}

function status(): void {
  const records = new Records(home);
  const settings = records.settings();
  const history = records.history(settings);
  console.log(`Extension ${settings.extensionId}`);
  for (const channel of settings.channels) {
    const has = history.channels[channel];
    const codeOf = history.releases.find((r) => r.version === has?.version)?.codeOf;
    console.log(`${channel}: ${has ? `${has.version}${codeOf ? ` (the code of ${codeOf})` : ''} since ${has.at}` : 'nothing yet'}\n  ${updateUrl(settings.baseAddress, channel)}`);
  }
}

function main([command, ...given]: string[]): void {
  switch (command) {
    case 'release': {
      const made = release(home, workspace, given[0] ?? 'patch');
      say(made);
      if (!existsSync(join(contract, 'test/wire', `${made.release.version}.json`))) {
        console.log(`\nSTILL TO DO: contract/test/wire/${made.release.version}.json, a record of what this version sends. See README.md.`);
      }
      return;
    }
    case 'promote': if (!given[0]) throw new Error(usage); return say(promote(home, given[0]));
    case 'undo': if (!given[0]) throw new Error(usage); return say(undo(home, workspace, given[0], given.slice(1)));
    case 'status': return status();
    case 'restage': restage(home); return status();
    case 'create-key': {
      const settings = JSON.parse(readFileSync(join(home, 'settings.json'), 'utf8')) as { extensionId: string; signingKey: string };
      if (settings.extensionId !== '') throw new Error('settings.json already has an extension ID. Restore the backup of its key: a new key would be a new extension.');
      console.log(createKey(pathOf(settings.signingKey)));
      return;
    }
    default: throw new Error(usage);
  }
}

try { main(process.argv.slice(2)); } catch (error) {
  console.error('\nREFUSED: ' + (error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
}
