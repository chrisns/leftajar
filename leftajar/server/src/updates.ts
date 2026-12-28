import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { updatePaths } from '@leftajar/contract';
import { isChannel, watchChannel, type Ready, type Watch } from './release.ts';

/**
 * The public server. It knows a directory of releases and its own address, and nothing about children, keys or the
 * database: this file and what it imports must stay that way, and a test checks it. A request can name a folder of plain
 * letters and nothing else, and what it gets was read and checked beforehand.
 *
 * /update/child-1/update.xml and /update/child-1/<file>, where child-1 is a channel. There is nothing outside one.
 */
export function createUpdates(options: { origin: string; releaseDir: string; onProblem: (message: string) => void }): (request: Request) => Promise<Response> {
  const watches = new Map<string, Watch>();
  async function newest(channel: string): Promise<Ready | null> {
    let watch = watches.get(channel);
    if (!watch) {
      // Only folders that are there, or a stranger could fill the memory and the log with made-up names.
      const info = isChannel(channel) ? await stat(join(options.releaseDir, channel)).catch(() => null) : null;
      if (!info?.isDirectory()) return null;
      // Another request may have made it meanwhile. Two would each log the same fault.
      watch = watches.get(channel) ?? watchChannel(options.releaseDir, channel, options.onProblem);
      watches.set(channel, watch);
    }
    return watch();
  }

  return async (request) => {
    // Chrome adds "?x=id..." to what it asks for.
    const { pathname } = new URL(request.url);
    if (pathname === '/health') return new Response('ok');
    const parts = pathname.startsWith(updatePaths.packages) ? pathname.slice(updatePaths.packages.length).split('/') : [];
    const [channel, file] = parts;
    if (!channel || !file || parts.length > 2) return new Response('Not found', { status: 404 });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Use GET', { status: 405, headers: { allow: 'GET, HEAD' } });
    const ready = await newest(channel);
    // No nosniff on purpose: Chrome's page on hosting a .crx warns against it.
    const headers = (type: string) => ({ 'content-type': type, 'cache-control': 'no-store' });
    if (ready && file === 'update.xml') return new Response(manifest(options.origin, channel, ready), { headers: headers('text/xml; charset=utf-8') });
    const wanted = [ready, ready?.before].find((r) => r?.release.file === file);
    if (!wanted) return new Response('Not found', { status: 404 });
    return new Response(inPieces(wanted.crx), { headers: { ...headers('application/x-chrome-extension'), 'content-length': String(wanted.crx.byteLength) } });
  };
}

/**
 * Hands out the one package we hold, a piece at a time. Given the bytes themselves, a Response copies them, and 200 slow
 * downloads took this server past the memory it is allowed.
 */
function inPieces(bytes: Uint8Array): ReadableStream<Uint8Array> {
  let at = 0;
  return new ReadableStream({
    pull(controller) {
      controller.enqueue(bytes.subarray(at, at += 65_536));
      if (at >= bytes.byteLength) controller.close();
    },
  });
}

/** Every value is a URL origin, a channel or was checked by Release, so none can hold a quote or a bracket. */
const manifest = (origin: string, channel: string, { release, crx }: Ready): string => `<?xml version='1.0' encoding='UTF-8'?>
<gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'>
  <app appid='${release.extensionId}'>
    <updatecheck codebase='${origin}${updatePaths.packages}${channel}/${release.file}' version='${release.version}' prodversionmin='${release.minimumChrome}' hash_sha256='${release.sha256}' size='${crx.byteLength}' />
  </app>
</gupdate>
`;
