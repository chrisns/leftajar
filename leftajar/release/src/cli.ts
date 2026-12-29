import type { KeyObject } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ask, askQuietly, needsAPerson } from './ask.ts';
import { createLockedKey, extensionIdOf, unlockFrom } from './key.ts';
import { importToKms } from './kms-import.ts';
import { NotStaged, Records, pathOf, type Settings } from './records.ts';
import { promote, release, restage, undo, type Made, type Person } from './release.ts';
import { updateUrl } from './update-xml.ts';
import { fromOnePassword } from './one-password.ts';
import { codeOf } from './changes.ts';
import { signCrxWith } from './crx.ts';
import { passedOnGitHub, signedOnGitHub } from './github.ts';
import { kmsSigner } from './kms.ts';
import { openCrx } from './verify.ts';
import { root, workspace } from './workspace.ts';
import { zip, type Files } from './zip.ts';
import { keptIn } from './passphrase-cache.ts';

const usage = `npm run release -- [patch | minor | major | 0.2.0]   test, build, sign and publish to the first channel
npm run release -- <the same> --agree <code>         with nobody at the keyboard: sign the changes that a first run showed
npm run promote -- <channel>                         give a child what the first channel has now
npm run undo -- <version> [channel ...]              publish an older version's code again, under a new number
npm run status                                       what each channel has, and the address for its policy
npm run restage                                      write staged/ again from history.json and kept/, or finish a command that could not
npm run create-key                                   once, ever
npm run copy-key-to-kms -- <key> <import job>        once, to sign on GitHub: KMS.md

release, undo and create-key ask for the passphrase of the signing key, so a person must run them. With passphraseFrom in
settings.local.json, release and undo take it from 1Password instead. A release with nobody there stops once, unsigned, to have its
changes read, and gives the code for --agree.`;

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

/** The code of the changes that somebody has read. Taken out of what was given. */
function agreedIn(given: string[]): string | null {
  const at = given.indexOf('--agree');
  if (at < 0) return null;
  const [, code] = given.splice(at, 2);
  if (!/^[0-9a-f]{32}$/.test(code ?? '')) throw new Error('--agree needs the code that the first run gave');
  return code!;
}

function keyHere({ signingKey, passphraseFrom, passphraseCache }: Settings): () => Promise<KeyObject> {
  const path = pathOf(signingKey);
  if (passphraseFrom === undefined) return unlockFrom(path, askQuietly);
  if (passphraseCache === undefined) return unlockFrom(path, fromOnePassword(passphraseFrom), 1);
  console.error(`FOR DEVELOPMENT ONLY: the passphrase is kept in ${passphraseCache}. Before a child has Leftajar, delete it and make a new key and passphrase.`);
  return unlockFrom(path, keptIn(pathOf(passphraseCache), fromOnePassword(passphraseFrom)), 2);
}

/** Looks at the key now, so that a missing or unlocked one is refused before the tests, and gets its passphrase last. */
function person(wanted: string, agreed: string | null, onGitHub = false): Person {
  const settings = new Records(home).settings();
  const { passphraseFrom } = settings;
  if (passphraseFrom === undefined && !onGitHub) needsAPerson();
  const unlock = onGitHub ? () => Promise.resolve(signedOnGitHub(root, settings.extensionId)) : keyHere(settings);
  return {
    unlock,
    agree: async (what, { code, diff }) => {
      if (agreed === null && process.stdin.isTTY === true) return (await ask(`\n${what}\nIf you cannot explain a change, stop. Sign it? Type yes: `)).trim().toLowerCase() === 'yes';
      if (agreed === code) return true;
      const changes = join(home, 'changes.diff');
      writeFileSync(changes, diff());
      // The folders named in it are gone by the time anybody reads this.
      console.log(`\n${what.slice(0, what.lastIndexOf('\nTo read it'))}`);
      throw new Error(`${agreed === null ? 'Nobody has read these changes yet' : 'These are not the changes that code was for'}, so nothing was signed. Read ${changes}. If every change can be explained:\n  npm run release -- ${wanted} --agree ${code}`);
    },
  };
}

function filesAt(version: string): Files {
  const before = workspace.version();
  workspace.setVersion(version);
  try { return workspace.filesToSign(); } finally { workspace.setVersion(before); }
}

async function signHere([version, code, out]: string[]): Promise<void> {
  const { LEFTAJAR_KMS_KEY: key, LEFTAJAR_KMS_TOKEN: token } = process.env;
  if (!version || !code || !out || !key || !token) throw new Error('sign-here needs a version, a code, a file to write, and the KMS key and token in the environment');
  const files = filesAt(version);
  if (codeOf(files) !== code) throw new Error(`This commit builds to ${codeOf(files)}, not to the ${code} that was agreed`);
  const { extensionId } = JSON.parse(readFileSync(join(home, 'settings.json'), 'utf8')) as { extensionId: string };
  const crx = await signCrxWith(zip(files), await kmsSigner(key, token));
  if (openCrx(crx).extensionId !== extensionId) throw new Error('The KMS key does not give the extension ID in settings.json');
  writeFileSync(out, crx);
  console.log(`Signed ${version}, ${code}`);
}

async function main([command, ...given]: string[]): Promise<void> {
  switch (command) {
    case 'release': {
      const agreed = agreedIn(given);
      const wanted = given[0] ?? 'patch';
      const onGitHub = new Records(home).settings().signOn === 'github';
      const test = (): void => { if (onGitHub && passedOnGitHub(root)) console.log('GitHub has passed every test on this commit, so they are not run here.'); else workspace.test(); };
      return say(await release(home, { ...workspace, test }, person(wanted, agreed, onGitHub), wanted));
    }
    case 'promote': if (!given[0]) throw new Error(usage); return say(promote(home, given[0]));
    case 'undo': if (!given[0]) throw new Error(usage); return say(await undo(home, workspace, person('', null), given[0], given.slice(1)));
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
    case 'copy-key-to-kms': {
      const token = process.env['LEFTAJAR_KMS_TOKEN'];
      if (!given[0] || !given[1] || !token) throw new Error('Follow KMS.md: it needs the key and the import job in KMS, and LEFTAJAR_KMS_TOKEN');
      const settings = new Records(home).settings();
      if (settings.passphraseFrom === undefined) needsAPerson();
      const key = await keyHere(settings)();
      if (extensionIdOf(key) !== settings.extensionId) throw new Error('The signing key does not give the extension ID in settings.json');
      const name = await importToKms(key, given[0], given[1], token);
      console.log(`Google has the key, and can sign with it. Now tell GitHub:\n  gh variable set LEFTAJAR_KMS_KEY --body ${name}`);
      return;
    }
    // For .github/workflows/release.yml, which has no history and no names. What it makes is checked again by the release that asked for it.
    case 'code': console.log(codeOf(filesAt(given[0] ?? workspace.version()))); return;
    case 'sign-here': return signHere(given);
    default: throw new Error(usage);
  }
}

try { await main(process.argv.slice(2)); } catch (error) {
  console.error((error instanceof NotStaged ? '\nNOT FINISHED: ' : '\nREFUSED: ') + (error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
}
