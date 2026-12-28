import { isIP } from 'node:net';

export type Config = {
  mode: 'development' | 'production';
  dataDir: string;
  householdFile: string;
  /** What browsers and laptops type, with no trailing slash. */
  origin: string;
  host: string;
  port: number;
  nodeEnv: string | undefined;
};

const loopback = ['127.0.0.1', '::1', 'localhost'];

/** Everything is required that has no safe default. A guess here would be a hole later. */
export function readConfig(env: Record<string, string | undefined>): Config {
  const need = (name: string): string => {
    const value = env[name];
    if (!value) throw new Error(`Set ${name}`);
    return value;
  };
  const mode = need('PROTOTYPE_MODE');
  if (mode !== 'development' && mode !== 'production') throw new Error('PROTOTYPE_MODE must be development or production');
  const url = new URL(need('PROTOTYPE_ORIGIN'));
  const host = env['PROTOTYPE_HOST'] ?? '127.0.0.1';
  const port = Number(env['PROTOTYPE_PORT'] ?? '8080');
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PROTOTYPE_PORT is not a port');
  if (host !== 'localhost' && isIP(host) === 0) throw new Error('PROTOTYPE_HOST must be an IP address');

  if (mode === 'development') {
    if (env['NODE_ENV'] === 'production') throw new Error('Development mode refuses to start with NODE_ENV=production');
    if (!loopback.includes(host) || !loopback.includes(url.hostname.replace(/^\[|\]$/g, ''))) {
      throw new Error('Development mode only listens on this computer');
    }
  } else if (url.protocol !== 'https:') {
    throw new Error('Production needs an https PROTOTYPE_ORIGIN: tokens would otherwise travel in the clear');
  }
  return {
    mode, host, port, origin: url.origin, nodeEnv: env['NODE_ENV'],
    dataDir: need('PROTOTYPE_DATA_DIR'), householdFile: need('PROTOTYPE_HOUSEHOLD'),
  };
}
