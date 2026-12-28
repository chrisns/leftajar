import { Release, Version, isNewer } from '@leftajar/contract';
import { existsSync, readFileSync } from 'node:fs';
import type { KeyObject } from 'node:crypto';
import { manifestUpdateUrl, problemsIn, readManifest, withManifest } from './check-package.ts';
import { signCrx } from './crx.ts';
import { extensionIdOf, readKey } from './key.ts';
import { Records, highest, pathOf, type History, type Past, type Settings } from './records.ts';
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
export type Made = { release: Release; channels: string[] };

type Bench = { records: Records; settings: Settings; history: History; key: KeyObject; names: string[] };

/** Everything that must be in order before anything is touched. */
function open(home: string): Bench {
  const records = new Records(home);
  const settings = records.settings();
  const history = records.history(settings);
  const key = readKey(pathOf(settings.signingKey));
  if (extensionIdOf(key) !== settings.extensionId) throw new Error('The signing key does not give the extension ID in settings.json. Laptops would see a different extension.');
  const list = pathOf(settings.neverShip);
  const names = existsSync(list) ? readFileSync(list, 'utf8').split('\n').map((line) => line.trim()).filter((line) => line !== '' && !line.startsWith('#')) : [];
  if (names.length === 0) throw new Error(`Write the names that must never be in the public package in ${list}, one on each line: children, parents, laptops, the family server`);
  return { records, settings, history, key, names };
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

/** Test, build, sign, check and publish to the first channel. If any step refuses, nothing has changed. */
export function release(home: string, workspace: Workspace, wanted: string, now = new Date()): Made {
  const bench = open(home);
  const before = workspace.version();
  const version = nextVersion(wanted, before, highest(bench.history));
  workspace.setVersion(version);
  try {
    workspace.test();
    const files = workspace.build();
    const built = readManifest(files).version;
    if (built !== version) throw new Error(`The build made version ${built}, not ${version}`);
    return publish(bench, files, version, null, [bench.settings.channels[0]!], now);
  } catch (error) {
    workspace.setVersion(before);
    throw error;
  }
}

/** Give a channel exactly the package the first channel has now. Nothing is built again. */
export function promote(home: string, channel: string, now = new Date()): Made {
  const { records, settings, history } = open(home);
  const [first, ...others] = settings.channels;
  if (!others.includes(channel)) throw new Error(`"${channel}" is not one of: ${others.join(', ')}`);
  const tried = history.channels[first!];
  if (!tried) throw new Error(`Nothing has been released to ${first} yet`);
  const has = history.channels[channel];
  if (has && !isNewer(tried.version, has.version)) throw new Error(`${channel} already has ${has.version}`);
  const past = find(history, tried.version);
  trusted(records, past, settings);
  history.channels[channel] = { version: past.version, at: now.toISOString() };
  records.save(history);
  records.stage(history);
  return { release: Release.parse(past), channels: [channel] };
}

/**
 * Publish the code of an older version again, under a new number, because Chrome never goes back to a lower one.
 * It goes to every channel that has something newer than that version, or only to those named.
 * The project's tests are not run: they are about today's code, and an undo must not wait for them.
 */
export function undo(home: string, workspace: Workspace, to: string, only: readonly string[] = [], now = new Date()): Made {
  const bench = open(home);
  const { records, settings, history } = bench;
  for (const name of only) if (!settings.channels.includes(name)) throw new Error(`"${name}" is not one of: ${settings.channels.join(', ')}`);
  const good = find(history, Version.parse(to));
  const code = good.codeOf ?? good.version;
  const channels = Object.entries(history.channels)
    .filter(([name, has]) => isNewer(has.version, good.version) && (only.length === 0 || only.includes(name)))
    .filter(([, has]) => { const current = find(history, has.version); return (current.codeOf ?? current.version) !== code; })
    .map(([name]) => name);
  if (channels.length === 0) throw new Error(`No channel is running anything newer than the code of ${code}`);
  const version = nextVersion('patch', workspace.version(), highest(history));
  const files = withManifest(trusted(records, good, settings), { version });
  const made = publish(bench, files, version, code, channels, now);
  workspace.setVersion(version);
  return made;
}

/** Write staged/ again from the history, for a fresh copy of the project or a lost folder. */
export function restage(home: string): History {
  const { records, settings, history } = open(home);
  for (const { version } of Object.values(history.channels)) trusted(records, find(history, version), settings);
  records.stage(history);
  return history;
}

function publish(bench: Bench, files: Files, version: string, codeOf: string | null, channels: string[], now: Date): Made {
  const { records, settings, history, key, names } = bench;
  const crx = signCrx(zip(withManifest(files, { update_url: manifestUpdateUrl })), key);
  const opened = openCrx(crx);
  if (opened.extensionId !== settings.extensionId) throw new Error('The signed package has a different extension ID');
  const problems = problemsIn(opened.files, version, { baseAddress: settings.baseAddress, names });
  if (problems.length > 0) throw new Error('This package must not go out:\n' + problems.map((p) => `  - ${p}`).join('\n'));

  const made = Release.parse({
    extensionId: opened.extensionId, version, file: `leftajar-${version}.crx`, sha256: opened.sha256,
    minimumChrome: readManifest(opened.files).minimum_chrome_version,
  });
  const at = now.toISOString();
  records.add(made, crx);
  history.baseAddress = settings.baseAddress;
  history.extensionId = settings.extensionId;
  history.releases.push({ ...made, at, codeOf });
  for (const channel of channels) history.channels[channel] = { version, at };
  records.save(history);
  records.stage(history);
  return { release: made, channels };
}

function find(history: History, version: string): Past {
  const past = history.releases.find((r) => r.version === version);
  if (!past) throw new Error(`There has been no version ${version}. There have been: ${history.releases.map((r) => r.version).join(', ') || 'none'}`);
  return past;
}

/** A kept package may have been damaged or swapped since, so it is checked again before any use. */
function trusted(records: Records, past: Past, settings: Settings): Files {
  const opened = openCrx(records.package(past));
  if (opened.sha256 !== past.sha256 || opened.extensionId !== settings.extensionId) throw new Error(`kept/${past.file} is not the package that was released`);
  return opened.files;
}
