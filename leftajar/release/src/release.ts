import { Release, Version, isNewer } from '@leftajar/contract';
import { existsSync, readFileSync } from 'node:fs';
import type { KeyObject } from 'node:crypto';
import { manifestUpdateUrl, problemsIn, readManifest, withManifest, type Private } from './check-package.ts';
import { signCrx } from './crx.ts';
import { codeOf as codeOfFiles, showChanges, type Agree } from './changes.ts';
import { extensionIdOf } from './key.ts';
import { NotStaged, Records, highest, pathOf, type History, type Past, type Settings } from './records.ts';
import { openCrx } from './verify.ts';
import { zip, type Files } from './zip.ts';

/** The rest of the workspace, so that a test can stand in for it. */
export type Workspace = {
  version(): string;
  setVersion(version: string): void;
  /** Throws unless every type check and test passes. */
  test(): void;
  /** Builds the extension at the version set, and returns its files. */
  build(): Files;
};
/**
 * warnings: other channels, which this did not touch, that could not be written again.
 * found: what today's check would refuse in an undo, but was already in the package it brings back.
 * raisedChrome: it needs a newer Chrome than what these channels had before. A laptop on an older one is never given it, and nothing says so.
 */
export type Made = { release: Release; channels: string[]; warnings: string[]; found: string[]; raisedChrome: { from: string; to: string } | null };

/** What only a person can do. Asked last, when everything else has passed. */
/** Signs somewhere else. The key never comes here, so what comes back is checked as if a stranger had sent it. */
export type Elsewhere = { extensionId: string; commit: () => string; signedPackage: (version: string, code: string, commit: string) => Promise<Buffer> };
export type Person = {
  /** Opens the signing key, or says who signs instead. */
  unlock: () => Promise<KeyObject | Elsewhere>;
  /** Shown what changed since the last release. Only a yes goes on. */
  agree: Agree;
};

type Bench = { records: Records; settings: Settings; history: History; names: string[] };

/** Everything that must be in order before anything is touched. */
function open(home: string): Bench {
  const records = new Records(home);
  const settings = records.settings();
  const history = records.history(settings);
  const list = pathOf(settings.neverShip);
  const names = existsSync(list) ? readFileSync(list, 'utf8').split('\n').map((line) => line.trim()).filter((line) => line !== '' && !line.startsWith('#')) : [];
  if (names.length === 0) throw new Error(`Write the names that must never be in the public package in ${list}, one on each line: children, parents, laptops, the family server`);
  return { records, settings, history, names };
}

/** The last number given, whether or not the history still knows it. */
function last({ records, settings, history }: Bench): string | null {
  const [known, noted] = [highest(history), records.lastVersion(settings)];
  return noted !== null && (known === null || isNewer(noted, known)) ? noted : known;
}
/** Without the history we cannot say what any channel has, or make an undo. Only a release with a number given by hand may go on. */
function needsHistory({ records, settings, history }: Bench): void {
  const noted = records.lastVersion(settings);
  if (history.releases.length === 0 && noted !== null) {
    throw new Error(`history.json is missing, but there have been releases, the last of them ${noted}. Restore it. If it is lost for good, begin again with a number of your own above that one: npm run release -- <version>`);
  }
}

/** For commands that go by what each channel has. An old copy would send a child to the wrong code, or down in number. */
function needsNewestHistory(bench: Bench): void {
  needsHistory(bench);
  const [known, noted] = [highest(bench.history), last(bench)];
  if (noted !== known) throw new Error(`history.json is an old copy: it ends at ${known ?? 'nothing'}, but the last release was ${noted}. Put the newest copy back, then ask again.`);
}
/** Which code it carries: the version it was first released as. Those only ever rise, so they say which code is newer. A number given by an undo does not. */
const codeOf = (past: Past): string => past.codeOf ?? past.version;
/** Chrome takes up to 65535. An undo needs a number above the last. */
const mostPatch = 65_000;

/** What must never be in a package. */
export function hiddenIn(home: string): Private {
  const { settings, names } = open(home);
  return { baseAddress: settings.baseAddress, names };
}

/** 'patch', 'minor', 'major' or an exact version. */
export function nextVersion(wanted: string, inSource: string, last: string | null): string {
  if (/^\d/.test(wanted)) {
    const version = Version.parse(wanted);
    if (last !== null && !isNewer(version, last)) throw new Error(`${version} is not newer than ${last}. A laptop would ignore it.`);
    return version;
  }
  const part = ['major', 'minor', 'patch'].indexOf(wanted);
  if (part < 0) throw new Error(`"${wanted}" is not patch, minor, major or a version such as 0.2.0`);
  if (last === null) return Version.parse(inSource); // the first release is what the source already says
  const parts = last.split('.').map(Number);
  return Version.parse([0, 1, 2].map((i) => (i < part ? parts[i] ?? 0 : i === part ? (parts[i] ?? 0) + 1 : 0)).join('.'));
}

/** Test, build, check, ask, sign, check again and publish to the first channel. If any step refuses, nothing has changed. */
export async function release(home: string, workspace: Workspace, person: Person, wanted: string, now = new Date()): Promise<Made> {
  const bench = open(home);
  const before = workspace.version();
  if (!/^\d/.test(wanted)) needsHistory(bench);
  const was = last(bench);
  const version = nextVersion(wanted, before, was);
  if (Number(version.split('.')[2] ?? 0) > mostPatch) throw new Error(`${version} leaves no room for an undo. The third part may be up to ${mostPatch}.`);
  // The owner set it, a release was cut off, or this is an old copy. We cannot tell which, so we never guess a number.
  if (!/^\d/.test(wanted) && was !== null && before !== was) {
    throw new Error(`extension/package.json says ${before}, but the last release was ${was}. ${isNewer(before, was) ? `To release ${before}: npm run release -- ${before}. If you did not mean that number, put ${was} back in the file` : `This may be an old copy of the code. If it is the right one, put ${was} in the file`}, then ask again.`);
  }
  workspace.setVersion(version);
  try {
    workspace.test();
    const files = withManifest(workspace.build(), { update_url: manifestUpdateUrl });
    const built = readManifest(files).version;
    if (built !== version) throw new Error(`The build made version ${built}, not ${version}`);
    mayGoOut(bench, files, version);
    if (!await showChanges(lastPackage(bench), files, person.agree)) throw new Error('You did not say yes, so nothing was signed.');
    return await publish(bench, files, version, null, [bench.settings.channels[0]!], person.unlock, now);
  } catch (error) {
    if (!(error instanceof NotStaged)) workspace.setVersion(before);
    throw error;
  }
}

/** Give a channel exactly the package the first channel has now. Nothing is built again. */
export function promote(home: string, channel: string, now = new Date()): Made {
  const bench = open(home);
  const { records, settings, history } = bench;
  needsNewestHistory(bench);
  const [first, ...others] = settings.channels;
  if (!others.includes(channel)) throw new Error(`"${channel}" is not one of: ${others.join(', ')}`);
  const tried = history.channels[first!];
  if (!tried) throw new Error(`Nothing has been released to ${first} yet`);
  const has = history.channels[channel];
  if (has && !isNewer(tried.version, has.version)) {
    if (records.isStaged(history, channel)) throw new Error(`${channel} already has ${has.version}`);
    return stage(bench, find(history, has.version), [channel]); // the last try recorded it and got no further
  }
  const past = find(history, tried.version);
  if (has && isNewer(codeOf(find(history, has.version)), codeOf(past))) throw new Error(`${first} now has older code than ${channel}, because of an undo. If you mean that, use undo and name the channel: npm run undo -- ${codeOf(past)} ${channel}`);
  trusted(records, past, settings);
  const raisedChrome = raised(history, [channel], past.minimumChrome);
  history.channels[channel] = { version: past.version, at: now.toISOString() };
  records.save(history);
  return { ...stage(bench, past, [channel]), raisedChrome };
}

/**
 * Publish the code of an older version again, under a new number, because Chrome never goes back to a lower one.
 * It goes to every channel that has newer code than that, whatever its number, or only to those named. It never brings a channel forward.
 * Asked again after it was recorded but not staged, it finishes that.
 * The project's tests are not run: they are about today's code, and an undo must not wait for them.
 */
export async function undo(home: string, workspace: Workspace, person: Pick<Person, 'unlock'>, to: string, only: readonly string[] = [], now = new Date()): Promise<Made> {
  const bench = open(home);
  const { records, settings, history } = bench;
  for (const name of only) if (!settings.channels.includes(name)) throw new Error(`"${name}" is not one of: ${settings.channels.join(', ')}`);
  needsNewestHistory(bench);
  const good = find(history, Version.parse(to));
  const code = codeOf(good);
  const codeIn = (channel: string): string => codeOf(find(history, history.channels[channel]!.version));
  const channels = Object.keys(history.channels).filter((name) => (only.length === 0 || only.includes(name)) && isNewer(codeIn(name), code));
  if (channels.length === 0) {
    const unfinished = Object.keys(history.channels).filter((name) => (only.length === 0 || only.includes(name)) && codeIn(name) === code && !records.isStaged(history, name));
    if (unfinished.length === 0) throw new Error(`No channel is running anything newer than the code of ${code}`);
    return stage(bench, find(history, history.channels[unfinished[0]!]!.version), unfinished);
  }
  const before = workspace.version();
  const version = nextVersion('patch', before, last(bench));
  const was = trusted(records, good, settings);
  const files = withManifest(was, { version, update_url: manifestUpdateUrl });
  // It has been out already, and an undo waits for nothing: a name put on the list since then is said, and does not stop it.
  const known = problemsIn(was, good.version, { baseAddress: settings.baseAddress, names: bench.names });
  mayGoOut(bench, files, version, known);
  const raise = isNewer(version, before); // never lowers one the owner set for the next release
  if (raise) workspace.setVersion(version); // first, as in a release: once it is recorded, nothing else may fail
  try {
    return { ...await publish(bench, files, version, code, channels, person.unlock, now, known), found: known };
  } catch (error) {
    if (raise && !(error instanceof NotStaged)) workspace.setVersion(before);
    throw error;
  }
}

/** Write staged/ again from the history, for a fresh copy of the project or a lost folder. One bad channel does not stop the others. */
export function restage(home: string): { history: History; failed: string[] } {
  const bench = open(home);
  needsNewestHistory(bench);
  return { history: bench.history, failed: [...note(bench), ...bench.records.stage(bench.history, Object.keys(bench.history.channels))] };
}

/** Notes the last number, never a lower one. The release is recorded by now, so a failure here must not stop it going out. */
function note(bench: Bench): string[] {
  try {
    const version = last(bench);
    if (version !== null && version !== bench.records.lastVersion(bench.settings)) bench.records.noteLastVersion(bench.settings, version);
    return [];
  } catch (error) { return ['the note of the last number, beside the signing key: ' + (error instanceof Error ? error.message : String(error))]; }
}

/** The channels that changed must be right. The rest are written again too, as they always were, but cannot hold this up. */
function stage(bench: Bench, past: Past, channels: string[]): Made {
  const { records, history } = bench;
  const failed = [...note(bench), ...records.stage(history, channels)];
  const warnings = records.stage(history, Object.keys(history.channels).filter((name) => !channels.includes(name)));
  if (failed.length > 0) throw new NotStaged(`${past.version} is recorded, but this is not finished`, failed);
  return { release: Release.parse(past), channels, warnings, found: [], raisedChrome: null };
}

/** Ask before the channels are changed: it compares with the oldest Chrome that any of them now needs. */
function raised(history: History, channels: readonly string[], to: string): Made['raisedChrome'] {
  const from = channels.flatMap((name) => history.releases.find((r) => r.version === history.channels[name]?.version)?.minimumChrome ?? [])
    .reduce<string | null>((lowest, needs) => (lowest === null || isNewer(lowest, needs) ? needs : lowest), null);
  return from !== null && isNewer(to, from) ? { from, to } : null;
}

/** Asked before signing, so that no passphrase is typed for a bad package, and again of the signed one. */
function mayGoOut({ settings, names }: Bench, files: Files, version: string, known: readonly string[] = []): void {
  const problems = problemsIn(files, version, { baseAddress: settings.baseAddress, names }).filter((p) => !known.includes(p));
  if (problems.length > 0) throw new Error('This package must not go out:\n' + problems.map((p) => `  - ${p}`).join('\n'));
}

async function publish(bench: Bench, files: Files, version: string, codeOf: string | null, channels: string[], unlock: Person['unlock'], now: Date, known: readonly string[] = []): Promise<Made> {
  const { records, settings, history } = bench;
  const key = await unlock();
  const elsewhere = 'signedPackage' in key;
  if ((elsewhere ? key.extensionId : extensionIdOf(key)) !== settings.extensionId) throw new Error('The signing key does not give the extension ID in settings.json. Laptops would see a different extension.');
  // An undo is built there again, from the commit that its code first went out from.
  const commit = !elsewhere ? undefined : codeOf === null ? key.commit() : find(history, codeOf).commit;
  if (elsewhere && commit === undefined) throw new Error(`${codeOf} was not signed on GitHub, so GitHub cannot build it again`);
  const crx = elsewhere ? await key.signedPackage(version, codeOfFiles(files), commit!) : signCrx(zip(files), key);
  const opened = openCrx(crx);
  if (opened.extensionId !== settings.extensionId) throw new Error('The signed package has a different extension ID');
  if (codeOfFiles(opened.files) !== codeOfFiles(files)) throw new Error('The signed package does not hold the files that were built here');
  mayGoOut(bench, opened.files, version, known);

  const made = Release.parse({
    extensionId: opened.extensionId, version, file: `leftajar-${version}.crx`, sha256: opened.sha256,
    minimumChrome: readManifest(opened.files).minimum_chrome_version,
  });
  const at = now.toISOString();
  // A release tests for a quarter of an hour. A promote or an undo made meanwhile must not be written over.
  if (JSON.stringify(records.history(settings)) !== JSON.stringify(history)) throw new Error(`history.json changed while ${version} was being made, by another command such as a promote or an undo. That one stands, and ${version} was not released. Look at npm run status, then ask again.`);
  records.add(made, crx);
  history.baseAddress = settings.baseAddress;
  history.extensionId = settings.extensionId;
  const past: Past = { ...made, at, codeOf, ...(commit === undefined ? {} : { commit }) };
  history.releases.push(past);
  const raisedChrome = raised(history, channels, made.minimumChrome);
  for (const channel of channels) history.channels[channel] = { version, at };
  records.save(history);
  return { ...stage(bench, past, channels), raisedChrome };
}

function find(history: History, version: string): Past {
  const past = history.releases.find((r) => r.version === version);
  if (!past) throw new Error(`There has been no version ${version}. There have been: ${history.releases.map((r) => r.version).join(', ') || 'none'}`);
  return past;
}

/** What the first channel has now, to compare a new one with. One that is lost or damaged is said, and stops nothing. */
function lastPackage({ records, settings, history }: Bench): Files | null | string {
  const has = history.channels[settings.channels[0]!];
  if (!has) return null;
  try { return trusted(records, find(history, has.version), settings); } catch (error) { return error instanceof Error ? error.message : String(error); }
}

/** A kept package may have been damaged or swapped since, so it is checked again before any use. */
function trusted(records: Records, past: Past, settings: Settings): Files {
  const opened = openCrx(records.package(past));
  if (opened.sha256 !== past.sha256 || opened.extensionId !== settings.extensionId) throw new Error(`kept/${past.file} is not the package that was released`);
  return opened.files;
}
