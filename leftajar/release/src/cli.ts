import { createPublicKey, type KeyObject } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ask, askQuietly, needsAPerson } from './ask.ts';
import { createLockedKey, unlockFrom } from './key.ts';
import { NotStaged, Records, pathOf, type Settings } from './records.ts';
import { hiddenIn, promote, release, restage, undo, type Made, type Person } from './release.ts';
import { updateUrl } from './update-xml.ts';
import { fromOnePassword } from './one-password.ts';
import { codeOf, showChanges } from './changes.ts';
import { signCrxWith } from './crx.ts';
import { passedOnGitHub, proofType, signedOnGitHub, storeOnGitHub } from './github.ts';
import { kmsSigner } from './kms.ts';
import { idOfPublicKey, openCrx } from './verify.ts';
import { forStore, withoutAddress } from './store.ts';
import { letOut, sendForReview, standing } from './store-item.ts';
import { root, workspace } from './workspace.ts';
import { unzip, zip, type Files } from './zip.ts';
import { keptIn } from './passphrase-cache.ts';

const usage = `npm run release -- [patch | minor | major | 0.2.0]   test, build, sign and publish to the first channel
npm run release -- <the same> --agree <code>         with nobody at the keyboard: sign the changes that a first run showed
npm run promote -- <channel>                         give a child what the first channel has now
npm run undo -- <version> [channel ...]              publish an older version's code again, under a new number
npm run status                                       what each channel has, and the address for its policy
npm run restage                                      write staged/ again from history.json and kept/, or finish a command that could not
npm run store-package -- <version> <file.zip>        the package to upload to the Chrome Web Store: STORE.md
npm run store-send -- <version> [--agree <code>]     GitHub builds it and sends it to the store for review
npm run store-publish -- <version>                   let out the version that the store has approved
npm run store-status                                 asks the store, by way of GitHub, how it stands
npm run create-key                                   once, ever

With signOn in settings.json, release and undo are signed on GitHub instead: KMS.md. Otherwise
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
function person(wanted: string, agreed: string | null, onGitHub = false, command = 'release'): Person {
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
      throw new Error(`${agreed === null ? 'Nobody has read these changes yet' : 'These are not the changes that code was for'}, so nothing was signed. Read ${changes}. If every change can be explained:\n  npm run ${command} -- ${wanted} --agree ${code}`);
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

/** The last package sent, to compare the next one with. git ignores it. */
const lastSent = join(home, 'store-last.zip');

async function storeSend(given: string[]): Promise<void> {
  const agreed = agreedIn(given);
  const version = given[0];
  if (!version) throw new Error(usage);
  if (!passedOnGitHub(root)) throw new Error('GitHub has not passed every test on this commit, or a file here is changed');
  const files = forStore(filesAt(version), version, hiddenIn(home));
  const before = existsSync(lastSent) ? unzip(readFileSync(lastSent)) : null;
  if (!await showChanges(before, files, person(version, agreed, true, 'store-send').agree)) throw new Error('You did not say yes, so nothing was sent.');
  await storeOnGitHub(root, 'send', version, codeOf(files));
  writeFileSync(lastSent, zip(files));
  console.log(`${version} is with the store for review. Nobody gets it until: npm run store-publish -- ${version}`);
}

/** On GitHub only, for store.yml. */
async function storeHere([what, version, code]: string[]): Promise<void> {
  const { STORE_PUBLISHER: publisher, STORE_ITEM: item, STORE_TOKEN: token } = process.env;
  if (!version || !publisher || !item || !token) throw new Error('store-here needs a version, and the publisher, item and token in the environment');
  if (what === 'publish') { await letOut({ publisher, item }, version, token); console.log(`${version} is out`); return; }
  if (what === 'status') { console.log(await standing({ publisher, item }, token)); return; }
  if (what !== 'send') throw new Error('store-here can send, publish or give the status');
  const files = withoutAddress(filesAt(version));
  if (codeOf(files) !== code) throw new Error(`This commit builds to ${codeOf(files)}, not to the ${code} that was agreed`);
  console.log(`${version}: ${await sendForReview({ publisher, item }, zip(files), version, token)}`);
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
    case 'undo': if (!given[0]) throw new Error(usage); return say(await undo(home, workspace, person('', null, new Records(home).settings().signOn === 'github'), given[0], given.slice(1)));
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
    case 'id-of': if (!given[0]) throw new Error(usage); console.log(idOfPublicKey(createPublicKey(readFileSync(given[0])).export({ type: 'spki', format: 'der' }))); return;
    case 'store-package': {
      const [version, out] = given;
      if (!version || !out) throw new Error(usage);
      writeFileSync(out, zip(forStore(filesAt(version), version, hiddenIn(home))));
      console.log(`${out} holds ${version}. Nothing has left this computer.`);
      return;
    }
    case 'store-send': return storeSend(given);
    case 'store-publish': if (!given[0]) throw new Error(usage); return storeOnGitHub(root, 'publish', given[0], '');
    case 'store-status': return storeOnGitHub(root, 'status', '0.0.0', '');
    case 'store-here': return storeHere(given);
    // For .github/workflows/release.yml, which has no history and no names. What it makes is checked again by the release that asked for it.
    case 'code': console.log(codeOf(filesAt(given[0] ?? workspace.version()))); return;
    case 'proof-type': console.log(proofType); return;
    case 'sign-here': return signHere(given);
    default: throw new Error(usage);
  }
}

try { await main(process.argv.slice(2)); } catch (error) {
  console.error((error instanceof NotStaged ? '\nNOT FINISHED: ' : '\nREFUSED: ') + (error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
}
