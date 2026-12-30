import { Commit, Instant, Release, Version, isNewer } from '@leftajar/contract';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { isReference } from './one-password.ts';

const project = new URL('../../..', import.meta.url).pathname;

/** What git holds in place of our server's address. */
const standIn = 'https://leftajar.example.com';

/** settings.json, which a person edits. */
export type Settings = {
  baseAddress: string;
  /** The first gets every release. The others only get what the first has now. */
  channels: string[];
  extensionId: string;
  signingKey: string;
  /** A file of names that must not be in the package. Kept outside the project, as it holds the names. */
  neverShip: string;
  /** 'github': a release is built and signed there, with the key in Google Cloud KMS. Without it, signingKey signs here. */
  signOn?: 'github';
  /** Where 1Password has the passphrase of the signing key, as op://vault/item/field or op-environment://<its ID>/NAME. Only from settings.local.json. Without it, a person types it. */
  passphraseFrom?: string;
  /** For development only: a file outside the project that keeps the passphrase, so 1Password is asked once. Only from settings.local.json. */
  passphraseCache?: string;
};

function readSettings(given: Partial<Record<keyof Settings, unknown>>): Settings {
  const { baseAddress, channels, extensionId, signingKey, neverShip, passphraseFrom, passphraseCache, signOn } = given;
  const need = (ok: boolean, what: string): void => { if (!ok) throw new Error('settings.json: ' + what); };
  const url = typeof baseAddress === 'string' ? URL.parse(baseAddress) : null;
  need(url?.protocol === 'https:' && url.origin === baseAddress, 'baseAddress must be like https://name.example, with nothing after it');
  // Anyone who sees an update address sees its channel, so a channel is never a name.
  need(Array.isArray(channels) && channels.length > 1 && new Set(channels).size === channels.length && channels.every((c) => typeof c === 'string' && /^[a-z0-9-]{1,20}$/.test(c)), 'channels must list two or more, such as trial and child-1');
  need(Release.shape.extensionId.safeParse(extensionId).success, 'extensionId is not set. It comes from create-key.');
  need(typeof signingKey === 'string' && typeof neverShip === 'string', 'signingKey and neverShip must be paths');
  need(passphraseFrom === undefined || isReference(passphraseFrom), 'passphraseFrom must be like op://vault/item/password or op-environment://<its ID>/NAME');
  need(signOn === undefined || signOn === 'github', 'signOn can only be github');
  need(passphraseCache === undefined || (passphraseFrom !== undefined && typeof passphraseCache === 'string' && isAbsolute(pathOf(passphraseCache)) && relative(project, pathOf(passphraseCache)).startsWith('..')), 'passphraseCache needs passphraseFrom, and must be a whole path outside this project');
  return { baseAddress, channels, extensionId, signingKey, neverShip, ...(signOn === undefined ? {} : { signOn }), ...(passphraseFrom === undefined ? {} : { passphraseFrom }), ...(passphraseCache === undefined ? {} : { passphraseCache }) } as Settings;
}

const Past = Release.extend({ at: Instant, /** Set by an undo: the version whose code this is. */ codeOf: Version.nullable(), /** The commit GitHub built it from, so that an undo can build it there again. */ commit: Commit.optional() });
export type Past = ReturnType<typeof Past.parse>;
/** history.json, which only the commands write. Losing it loses the rule that a version never falls. */
export type History = {
  baseAddress: string | null;
  extensionId: string | null;
  releases: Past[];
  /** What each channel has now, and since when. */
  channels: Record<string, { version: string; at: string }>;
};

/** The version is recorded, and something after that failed. Nothing is undone: it exists, and is to be finished. */
export class NotStaged extends Error {
  constructor(what: string, failed: readonly string[]) {
    super(`${what}:\n${failed.map((f) => '  - ' + f).join('\n')}\nPut that right, then npm run restage. Until then any channel named here has its old version.`);
    this.name = 'NotStaged';
  }
}

function readHistory(path: string): History {
  const history = JSON.parse(readFileSync(path, 'utf8')) as History;
  history.releases.forEach((past) => Past.parse(past));
  return history;
}

export const pathOf = (setting: string): string => setting.replace(/^~(?=\/)/, homedir());

/** A directory holding settings.json, history.json, kept/ (every package ever signed) and staged/ (what the server serves). */
export class Records {
  readonly home: string;
  constructor(home: string) { this.home = home; }

  settings(): Settings {
    const given = JSON.parse(readFileSync(join(this.home, 'settings.json'), 'utf8')) as Partial<Settings>;
    if (given.passphraseFrom !== undefined || given.passphraseCache !== undefined) throw new Error('settings.json is public. Put passphraseFrom and passphraseCache in settings.local.json');
    // The real address, and where the passphrase is, are kept out of git, in a file beside it.
    const own = join(this.home, 'settings.local.json');
    if (existsSync(own)) {
      const { baseAddress, passphraseFrom, passphraseCache } = JSON.parse(readFileSync(own, 'utf8')) as Partial<Settings>;
      if (baseAddress !== undefined) given.baseAddress = baseAddress;
      if (passphraseFrom !== undefined) given.passphraseFrom = passphraseFrom;
      if (passphraseCache !== undefined) given.passphraseCache = passphraseCache;
    }
    if (given.baseAddress === standIn) throw new Error(`baseAddress is still the stand-in, and it is fixed at the first release. Put the real one in settings.local.json, as in settings.local.example.json`);
    return readSettings(given);
  }

  history(settings: Settings): History {
    const path = join(this.home, 'history.json');
    const kept = existsSync(join(this.home, 'kept')) ? readdirSync(join(this.home, 'kept')) : [];
    if (!existsSync(path)) {
      // A package with no history and no note of a last version is from a first release that was cut off. No laptop was offered it.
      if (kept.length > 0 && !this.lastVersion(settings)) return { baseAddress: null, extensionId: null, releases: [], channels: {} };
      return { baseAddress: null, extensionId: null, releases: [], channels: {} };
    }
    const history = readHistory(path);
    if (history.baseAddress !== null && history.baseAddress !== settings.baseAddress) throw new Error('baseAddress was fixed at the first release, because every policy points to it. To move it on purpose, change it in history.json as well');
    if (history.extensionId !== null && history.extensionId !== settings.extensionId) throw new Error('extensionId was fixed at the first release and cannot change');
    return history;
  }

  /**
   * The last number ever given, noted beside the signing key. That is backed up apart from this directory, so a number is
   * not given twice even if everything here is lost: a laptop that has it would ignore the second one.
   */
  lastVersion(settings: Settings): string | null {
    const path = this.#lastVersionFile(settings);
    return existsSync(path) ? Version.parse(readFileSync(path, 'utf8').trim()) : null;
  }
  noteLastVersion(settings: Settings, version: string): void { this.#replace(this.#lastVersionFile(settings), version + '\n'); }
  #lastVersionFile(settings: Settings): string { return pathOf(settings.signingKey).replace(/\.pem$/, '') + '.last-version'; }

  /** What the history says was released, or an error: a kept package may have been damaged or swapped since. */
  package(release: Release): Buffer {
    const crx = readFileSync(join(this.home, 'kept', release.file));
    if (createHash('sha256').update(crx).digest('hex') !== release.sha256) throw new Error(`kept/${release.file} is not the package that was released`);
    return crx;
  }

  /** The package goes first and never replaces one, then the history. */
  add(release: Release, crx: Buffer): void {
    mkdirSync(join(this.home, 'kept'), { recursive: true });
    const path = join(this.home, 'kept', release.file);
    // A run that stopped before the history was written leaves a package that no laptop has ever been offered.
    writeFileSync(path, crx, { flag: existsSync(path) && !this.#recorded(release.file) ? 'w' : 'wx' });
  }
  #recorded(file: string): boolean {
    const path = join(this.home, 'history.json');
    return existsSync(path) && readHistory(path).releases.some((r) => r.file === file);
  }

  save(history: History): void { this.#replace(join(this.home, 'history.json'), JSON.stringify(history, null, 2) + '\n'); }

  /** Makes staged/ match the history for these channels, each by itself, and says which could not be. */
  stage(history: History, channels: readonly string[]): string[] {
    return channels.flatMap((channel) => {
      try { this.#stageOne(history, channel); return []; } catch (error) { return [channel + ': ' + (error instanceof Error ? error.message : String(error))]; }
    });
  }
  isStaged(history: History, channel: string): boolean {
    const path = join(this.home, 'staged', channel, 'release.json');
    return existsSync(path) && (JSON.parse(readFileSync(path, 'utf8')) as Release).version === history.channels[channel]?.version;
  }
  /**
   * The package goes first and release.json last, so a server reading at the same moment never sees a version it cannot
   * serve. Older packages stay: they are small, and one of them is what this channel had before.
   */
  #stageOne(history: History, channel: string): void {
    const { version } = history.channels[channel]!;
    const past = history.releases.find((r) => r.version === version);
    if (!past) throw new Error(`history.json gives it version ${version}, which it does not list`);
    const release = Release.parse(past);
    const crx = this.package(release);
    const folder = join(this.home, 'staged', channel);
    mkdirSync(folder, { recursive: true });
    this.#replace(join(folder, release.file), crx);
    this.#replace(join(folder, 'release.json'), JSON.stringify(release, null, 2) + '\n');
  }
  #replace(path: string, content: string | Buffer): void { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path + '.tmp', content); renameSync(path + '.tmp', path); }
}

export const highest = (history: History): string | null =>
  history.releases.reduce<string | null>((top, r) => (top === null || isNewer(r.version, top) ? r.version : top), null);
