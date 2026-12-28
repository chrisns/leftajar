import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ask, askQuietly, needsAPerson } from './ask.ts';
import { createLockedKey, unlockFrom } from './key.ts';
import { NotStaged, Records, pathOf } from './records.ts';
import { promote, release, restage, undo, type Made, type Person } from './release.ts';
import { updateUrl } from './update-xml.ts';
import { workspace } from './workspace.ts';

const usage = `npm run release -- [patch | minor | major | 0.2.0]   test, build, sign and publish to the first channel
npm run promote -- <channel>                         give a child what the first channel has now
npm run undo -- <version> [channel ...]              publish an older version's code again, under a new number
npm run status                                       what each channel has, and the address for its policy
npm run restage                                      write staged/ again from history.json and kept/, or finish a command that could not
npm run create-key                                   once, ever

release, undo and create-key ask for the passphrase of the signing key, so a person must run them.`;

const home = new URL('..', import.meta.url).pathname;

function say({ release: made, channels, warnings, found, raisedChrome }: Made): void {
  console.log(`\nVersion ${made.version} is ready for: ${channels.join(', ')}`);
  console.log(`Extension ${made.extensionId}\nCopy ${join(home, 'staged')} to the server. Nothing has left this computer.`);
  if (warnings.length > 0) console.log(`\nWARNING: these other channels could not be written again. They stay as they were:\n${warnings.map((w) => '  - ' + w).join('\n')}`);
  if (found.length > 0) console.log(`\nWARNING: this older package holds what would stop a new one. It was out before, so the undo went on. Release a mended version soon:\n${found.map((f) => '  - ' + f).join('\n')}`);
  if (raisedChrome) console.log(`\nCHECK BEFORE YOU COPY IT: this needs Chrome ${raisedChrome.to}. What these channels had needed ${raisedChrome.from}. A laptop on an older Chrome will never get it, and nothing will say so. Look at each laptop's Chrome on the parent page.`);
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

/** Looks at the key now, so that a missing or unlocked one is refused before the tests, and asks for its passphrase last. */
function person(): Person {
  needsAPerson();
  return {
    unlock: unlockFrom(pathOf(new Records(home).settings().signingKey), askQuietly),
    agree: async (what) => (await ask(`\n${what}\nIf you cannot explain a change, stop. Sign it? Type yes: `)).trim().toLowerCase() === 'yes',
  };
}

async function main([command, ...given]: string[]): Promise<void> {
  switch (command) {
    case 'release': return say(await release(home, workspace, person(), given[0] ?? 'patch'));
    case 'promote': if (!given[0]) throw new Error(usage); return say(promote(home, given[0]));
    case 'undo': if (!given[0]) throw new Error(usage); return say(await undo(home, workspace, person(), given[0], given.slice(1)));
    case 'status': return status();
    case 'restage': {
      const { failed } = restage(home);
      status();
      if (failed.length > 0) throw new NotStaged('These could not be written, and the rest were', failed);
      return;
    }
    case 'create-key': {
      const settings = JSON.parse(readFileSync(join(home, 'settings.json'), 'utf8')) as { extensionId: string; signingKey: string };
      if (settings.extensionId !== '') throw new Error('settings.json already has an extension ID. Restore the backup of its key: a new key would be a new extension.');
      needsAPerson();
      const id = await createLockedKey(pathOf(settings.signingKey), askQuietly);
      console.log(`Extension ID ${id}\nPut it in release/settings.json, and in INSTALL.md wherever the old one is.`);
      return;
    }
    default: throw new Error(usage);
  }
}

try { await main(process.argv.slice(2)); } catch (error) {
  console.error((error instanceof NotStaged ? '\nNOT FINISHED: ' : '\nREFUSED: ') + (error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
}
