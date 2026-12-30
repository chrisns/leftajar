import { isIP } from 'node:net';

export type Env = Record<string, string | undefined>;
export type Listen = { origin: string; host: string; port: number };

/** Everything is required that has no safe default. A guess here would be a hole later. */
export function need(env: Env, name: string): string {
  const value = env[name];
  if (!value) throw new Error(`Set ${name}`);
  return value;
}

/** Off when not set. A spelling mistake must not pass for either. */
export function readSwitch(env: Env, name: string): boolean {
  const value = env[name] ?? 'off';
  if (value !== 'on' && value !== 'off') throw new Error(`${name} must be on or off`);
  return value === 'on';
}

export function readListen(env: Env, originName: string, usualPort: string): Listen {
  let url: URL;
  try { url = new URL(need(env, originName)); } catch { throw new Error(`Set ${originName} to an address such as https://pictures.example.org`); }
  if (url.hostname.endsWith('.invalid')) throw new Error(`${originName} still holds the example address`);
  if (url.protocol !== 'https:' && !mayUseHttp(env, url)) throw new Error(`${originName} must be https: tokens and pictures would otherwise travel in the clear`);
  const host = env['LEFTAJAR_HOST'] ?? '127.0.0.1';
  if (isIP(host) === 0) throw new Error('LEFTAJAR_HOST must be an IP address');
  const port = Number(env['LEFTAJAR_PORT'] ?? usualPort);
  if (!Number.isInteger(port) || port < 0 || port > 65_535) throw new Error('LEFTAJAR_PORT is not a port');
  return { origin: url.origin, host, port };
}

/** This computer only. Home Assistant sets NODE_ENV=production, which refuses even that. */
function mayUseHttp(env: Env, url: URL): boolean {
  if (url.protocol !== 'http:' || env['NODE_ENV'] === 'production') return false;
  return ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}
