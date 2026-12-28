import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { updatePaths } from '@leftajar/contract';
import { isChannel, watchChannel, type Channel, type Ready, type Watch } from './release.ts';

/**
 * The public server. It knows a directory of releases and its own address, and nothing about children, keys or the
 * database: this file and what it imports must stay that way, and a test checks it. A request can name a folder of plain
 * letters and nothing else, and what it gets was read and checked beforehand.
 *
 * /update/update.xml and /update/<file>, or the same with a channel: /update/child-1/update.xml.
 */
export function createUpdates(options: { origin: string; releaseDir: string; onProblem: (message: string) => void }): (request: Request) => Promise<Response> {
  const watches = new Map<Channel, Watch>([[null, watchChannel(options.releaseDir, null, options.onProblem)]]);
  async function newest(channel: Channel): Promise<Ready | null> {
    let watch = watches.get(channel);
    if (!watch) {
      // Only folders that are there, or a stranger could fill the memory and the log with made-up names.
      const info = channel !== null && isChannel(channel) ? await stat(join(options.releaseDir, channel)).catch(() => null) : null;
      if (!info?.isDirectory()) return null;
      watch = watchChannel(options.releaseDir, channel, options.onProblem);
      watches.set(channel, watch);
    }
    return watch();
  }

  return async (request) => {
    // Chrome adds "?x=id..." to what it asks for.
    const { pathname } = new URL(request.url);
    if (pathname === '/health') return new Response('ok');
    const parts = pathname.startsWith(updatePaths.packages) ? pathname.slice(updatePaths.packages.length).split('/') : [];
    const file = parts.pop();
    if (!file || parts.length > 1) return new Response('Not found', { status: 404 });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Use GET', { status: 405, headers: { allow: 'GET, HEAD' } });
    const channel = parts[0] ?? null;
    const ready = await newest(channel);
    // No nosniff on purpose: Chrome's page on hosting a .crx warns against it.
    const headers = (type: string) => ({ 'content-type': type, 'cache-control': 'no-store' });
    if (ready && file === 'update.xml') return new Response(manifest(options.origin, channel, ready), { headers: headers('text/xml; charset=utf-8') });
    const wanted = [ready, ready?.before].find((r) => r?.release.file === file);
    return wanted ? new Response(wanted.crx, { headers: headers('application/x-chrome-extension') }) : new Response('Not found', { status: 404 });
  };
}

/** Every value is a URL origin, a channel or was checked by Release, so none can hold a quote or a bracket. */
const manifest = (origin: string, channel: Channel, { release, crx }: Ready): string => `<?xml version='1.0' encoding='UTF-8'?>
<gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'>
  <app appid='${release.extensionId}'>
    <updatecheck codebase='${origin}${updatePaths.packages}${channel === null ? '' : channel + '/'}${release.file}' version='${release.version}' prodversionmin='${release.minimumChrome}' hash_sha256='${release.sha256}' size='${crx.byteLength}' />
  </app>
</gupdate>
`;
