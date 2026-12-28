import { Instant, Release, Version, isNewer } from '@leftajar/contract';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { updateXml } from './update-xml.ts';

/** settings.json, which a person edits. */
export type Settings = {
  baseAddress: string;
  /** The first gets every release. The others only get what the first has now. */
  channels: string[];
  extensionId: string;
  signingKey: string;
  /** A file of names that must not be in the package. Kept outside the project, as it holds the names. */
  neverShip: string;
};

function readSettings(given: Partial<Record<keyof Settings, unknown>>): Settings {
  const { baseAddress, channels, extensionId, signingKey, neverShip } = given;
  const need = (ok: boolean, what: string): void => { if (!ok) throw new Error('settings.json: ' + what); };
  const url = typeof baseAddress === 'string' ? URL.parse(baseAddress) : null;
  need(url?.protocol === 'https:' && url.origin === baseAddress, 'baseAddress must be like https://name.example, with nothing after it');
  // Anyone who sees an update address sees its channel, so a channel is never a name.
  need(Array.isArray(channels) && channels.length > 1 && new Set(channels).size === channels.length && channels.every((c) => typeof c === 'string' && /^[a-z0-9-]{1,20}$/.test(c)), 'channels must list two or more, such as trial and child-1');
  need(Release.shape.extensionId.safeParse(extensionId).success, 'extensionId is not set. It comes from create-key.');
  need(typeof signingKey === 'string' && typeof neverShip === 'string', 'signingKey and neverShip must be paths');
  return { baseAddress, channels, extensionId, signingKey, neverShip } as Settings;
}

const Past = Release.extend({ at: Instant, /** Set by an undo: the version whose code this is. */ codeOf: Version.nullable() });
export type Past = ReturnType<typeof Past.parse>;
/** history.json, which only the commands write. Losing it loses the rule that a version never falls. */
export type History = {
  baseAddress: string | null;
  extensionId: string | null;
  releases: Past[];
  /** What each channel has now, and since when. */
  channels: Record<string, { version: string; at: string }>;
};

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

  settings(): Settings { return readSettings(JSON.parse(readFileSync(join(this.home, 'settings.json'), 'utf8'))); }

  history(settings: Settings): History {
    const path = join(this.home, 'history.json');
    const kept = existsSync(join(this.home, 'kept')) ? readdirSync(join(this.home, 'kept')) : [];
    if (!existsSync(path)) {
      if (kept.length > 0) throw new Error('history.json is missing, but there have been releases. Restore it.');
      return { baseAddress: null, extensionId: null, releases: [], channels: {} };
    }
    const history = readHistory(path);
    if (history.baseAddress !== null && history.baseAddress !== settings.baseAddress) throw new Error('baseAddress was fixed at the first release and cannot change: every policy points to it');
    if (history.extensionId !== null && history.extensionId !== settings.extensionId) throw new Error('extensionId was fixed at the first release and cannot change');
    return history;
  }

  package(release: Release): Buffer { return readFileSync(join(this.home, 'kept', release.file)); }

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

  /**
   * Makes staged/ match the history. In each channel the package goes first and release.json last, so a server reading
   * at the same moment never sees a version it cannot serve.
   */
  stage(history: History): void {
    for (const [channel, { version }] of Object.entries(history.channels)) {
      const past = history.releases.find((r) => r.version === version);
      if (!past) throw new Error(`history.json gives ${channel} version ${version}, which it does not list`);
      const release = Release.parse(past);
      const folder = join(this.home, 'staged', channel);
      mkdirSync(folder, { recursive: true });
      this.#replace(join(folder, release.file), this.package(release));
      this.#replace(join(folder, 'update.xml'), updateXml(release, history.baseAddress!, channel));
      this.#replace(join(folder, 'release.json'), JSON.stringify(release, null, 2) + '\n');
      for (const file of readdirSync(folder)) {
        const old = /^leftajar-([0-9.]+)\.crx$/.exec(file)?.[1];
        // The one before stays: a laptop may be half way through fetching it.
        const before = history.releases.filter((r) => isNewer(version, r.version)).at(-1)?.version;
        if (old && old !== version && old !== before) rmSync(join(folder, file));
      }
    }
  }
  #replace(path: string, content: string | Buffer): void { writeFileSync(path + '.tmp', content); renameSync(path + '.tmp', path); }
}

export const highest = (history: History): string | null =>
  history.releases.reduce<string | null>((top, r) => (top === null || isNewer(r.version, top) ? r.version : top), null);
