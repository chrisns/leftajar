import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { vlcParts } from './vlc-parts.ts';
import { helpSites, Version } from '@leftajar/contract';
import * as path from 'node:path/posix';

/**
 * Goes in every manifest. The policy overrides it with override_update_url. If that were ever lost, Chrome would ask
 * this address, which can never exist (RFC 2606), and so stop updating. It would not ask the Web Store or a stranger.
 */
export const manifestUpdateUrl = 'https://leftajar.invalid/update.xml';

export type Manifest = Record<string, unknown> & { version: string; minimum_chrome_version: string };

export function readManifest(files: ReadonlyMap<string, Buffer>): Manifest {
  const file = files.get('manifest.json');
  if (!file) throw new Error('The package has no manifest.json');
  const manifest = JSON.parse(file.toString('utf8')) as Record<string, unknown>;
  const { version, minimum_chrome_version: minimum } = manifest;
  if (!Version.safeParse(version).success) throw new Error('manifest.json has no version Chrome would accept');
  if (!Version.safeParse(minimum).success) throw new Error('manifest.json must say minimum_chrome_version');
  return manifest as Manifest;
}

export function withManifest(files: ReadonlyMap<string, Buffer>, changes: Record<string, unknown>): Map<string, Buffer> {
  return new Map([...files, ['manifest.json', Buffer.from(JSON.stringify({ ...readManifest(files), ...changes }, null, 2) + '\n')]]);
}

export type Private = {
  /** Our server. Neither it nor the domain it is under may appear. */
  baseAddress: string;
  /** Names of people, from a file kept beside the signing key. */
  names: readonly string[];
};

/**
 * All the manifest may ask for. Add to it by hand, with a reason: Chrome gives an extension installed by policy whatever
 * it asks for, and shows nobody. Look at "blocked_permissions" in docs-site/pages/setup-policies.md at the same time.
 */
const agreed = {
  parts: ['manifest_version', 'name', 'description', 'version', 'minimum_chrome_version', 'update_url', 'background', 'action', 'options_ui', 'icons', 'permissions', 'host_permissions', 'storage'],
  // declarativeNetRequest: closes a site to a child by an exact rule while our worker sleeps. It cannot read what is visited.
  permissions: ['alarms', 'declarativeNetRequest', 'idle', 'scripting', 'storage', 'system.display', 'tabs', 'unlimitedStorage', 'webNavigation'],
  host_permissions: ['<all_urls>'],
  /** Whole, so that not one more page, file or moment slips in. */
  exactly: {
    // Counts fun time, says how long is left, and shows why a page has closed. Never in a help site.
    content_scripts: [{ matches: ['http://*/*', 'https://*/*'], js: ['page.js'], run_at: 'document_start', exclude_matches: helpSites.map((domain) => `*://*.${domain}/*`) }],
    // Plays a film saved on the laptop, so that it is counted and shuts at bedtime. ChromeOS offers it in Files.
    file_handlers: [{ action: '/film.html', name: 'Leftajar films', accept: { 'video/mp4': ['.mp4', '.m4v'], 'video/x-matroska': ['.mkv'], 'video/webm': ['.webm'], 'video/quicktime': ['.mov'], 'video/x-msvideo': ['.avi'], 'video/mpeg': ['.mpg', '.mpeg'], 'video/mp2t': ['.ts'], 'video/x-ms-wmv': ['.wmv'], 'video/x-flv': ['.flv'] } }],
    // VLC's engine, for a film that Chrome cannot play, and the wall round it: no chrome.* and no storage. See vlc.html.
    // frame-src: without it that page could send itself to a site, with what it knows in the address.
    sandbox: { pages: ['vlc.html'] },
    content_security_policy: { extension_pages: "script-src 'self'; object-src 'self'; frame-src 'self'", sandbox: "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob:; style-src 'unsafe-inline'" },
    // Its threads need shared memory, which Chrome gives only to a page shut off from other sites.
    cross_origin_embedder_policy: { value: 'require-corp' },
    cross_origin_opener_policy: { value: 'same-origin' },
    // The page a closed site is moved to.
    web_accessible_resources: [{ resources: ['not-open.html'], matches: ['http://*/*', 'https://*/*'] }],
  } as Record<string, unknown>,
};

/**
 * What stops this package going out to the public, or an empty list. Pass it the files read back from the signed
 * package. A name or secret is never repeated in a message, only where it was found.
 */
export function problemsIn(files: ReadonlyMap<string, Buffer>, version: string, hidden: Private): string[] {
  const problems: string[] = [];
  const manifest = readManifest(files);
  if (manifest['manifest_version'] !== 3) problems.push('manifest_version must be 3');
  if (manifest.version !== version) problems.push(`manifest.json says ${manifest.version}, not ${version}`);
  if (manifest['update_url'] !== manifestUpdateUrl) problems.push('update_url in manifest.json is not the agreed one');
  if ('key' in manifest) problems.push('manifest.json must not hold a key: the signature gives the ID');
  for (const part of Object.keys(manifest)) if (part !== 'key' && !agreed.parts.includes(part) && !(part in agreed.exactly && isDeepStrictEqual(manifest[part as keyof typeof manifest], agreed.exactly[part]))) problems.push(`manifest.json has ${part}, which nobody agreed`);
  for (const part of ['permissions', 'host_permissions'] as const) {
    for (const name of [manifest[part] ?? []].flat().map(String)) if (!agreed[part].includes(name)) problems.push(`manifest.json asks for ${name}, which nobody agreed`);
  }
  for (const name of filesNamedBy(manifest)) if (!files.has(name)) problems.push(`manifest.json names ${name}, which is not in the package`);

  const host = new URL(hidden.baseAddress).hostname;
  // The part somebody registered, however far under it the server is. Every name above the server ends in it.
  const registered = /(?:^|\.)(?:ac|co|com|edu|gov|ltd|me|net|org|plc)\.[a-z]{2}$/.test(host) ? -3 : -2; // such as co.uk
  const domain = /^[\d.]+$/.test(host) ? host : host.split('.').slice(registered).join('.');
  const searches: [what: string, pattern: RegExp][] = [
    ['our server address', new RegExp(escaped(host), 'i')],
    ['our domain', new RegExp(`(?<![\\w-])${escaped(domain)}(?![\\w-]|\\.\\w)`, 'i')],
    ['a home network address', /(?<![\d.])(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?![\d.])/],
    ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
    ['a token', /\b(?:gh[pousr]_\w{30,}|github_pat_\w{30,}|AKIA[A-Z0-9]{16}|AIza[\w-]{35}|xox[abprs]-[\w-]{10,}|sk-[\w-]{30,}|eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.)/],
    ['a path on this computer', /\/(?:Users|home)\/[a-z][\w-]*\//],
    ['a call that made Chrome turn the extension off in the VM', /\bmanagement\s*\.\s*(?:uninstallSelf|setEnabled)\b/],
    ['its own version written into the code, which would be wrong after an undo', new RegExp(`(["'\`])${escaped(version)}\\1`)],
    ...hidden.names.map((name, i): [string, RegExp] => [`name ${i + 1} on your list`, new RegExp(`(?<![\\p{L}\\p{N}])${escaped(name)}(?![\\p{L}\\p{N}])`, 'iu')]),
  ];
  if (files.has('vlc.html')) for (const name of Object.keys(vlcParts)) if (!files.has(name)) problems.push(`${name} is missing`);
  for (const [name, data] of files) {
    // Somebody else's, and known to the byte. So there is nothing of ours to look for in it.
    if (name.startsWith('vlc/')) { if (createHash('sha256').update(data).digest('hex') !== vlcParts[name]) problems.push(`${name} is not the VLC file that was agreed`); continue; }
    if (!/\.(?:js|css|html|json|png|svg|woff2|txt)$/.test(name) || /(?:^|\/)\./.test(name)) problems.push(`${name} is not a kind of file that belongs in the package`);
    const text = name === 'manifest.json' ? JSON.stringify({ ...manifest, version: '' }) : data.toString('utf8');
    const looked = [text, spoken(text), name];
    for (const [what, pattern] of searches) if (looked.some((one) => pattern.test(one))) problems.push(`${name} holds ${what}`);
  }
  return problems;
}

const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Text with its escapes read, since in "\nSam" the letter n hides the name. A white space or control one becomes a space. */
const spoken = (text: string): string => text.replace(/\\(?:u\{([\da-fA-F]{1,5})\}|u([\da-fA-F]{4})|x([\da-fA-F]{2})|([bfnrtv0])|[^])/g, (all, ...[long, four, two, control]: (string | undefined)[]) => {
  const code = long ?? four ?? two;
  return code ? String.fromCodePoint(parseInt(code, 16)) : control ? ' ' : all;
});

/** The files without which Chrome refuses the package, or it does nothing. */
function filesNamedBy(manifest: Manifest): string[] {
  const found: unknown[] = [];
  const at = (value: unknown, ...keys: string[]): unknown => keys.reduce<unknown>((v, key) => (v as Record<string, unknown> | undefined)?.[key], value);
  found.push(at(manifest, 'background', 'service_worker'), at(manifest, 'action', 'default_popup'), at(manifest, 'storage', 'managed_schema'));
  found.push(at(manifest, 'options_ui', 'page'), at(manifest, 'side_panel', 'default_path'));
  found.push(...Object.values((at(manifest, 'icons') ?? {}) as object));
  for (const script of (at(manifest, 'content_scripts') ?? []) as { js?: string[]; css?: string[] }[]) found.push(...(script.js ?? []), ...(script.css ?? []));
  if (!found[0]) throw new Error('manifest.json has no background service worker');
  return found.filter((name) => typeof name === 'string').map((name) => path.normalize(name.replace(/^\//, '').replace(/[?#].*$/, '')));
}
