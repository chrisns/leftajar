// The built pages and a pretend household on this machine only, headers and all.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Readable } from 'node:stream';
import type { FetchHandler } from '@leftajar/contract';
import type { BuiltPage } from '../scripts/build.ts';

export async function serve(pages: BuiltPage[], api: FetchHandler, port = 0): Promise<{ origin: string; close: () => void }> {
  const server = createServer((incoming, reply) => {
    void (async () => {
      const page = pages.find(({ path }) => incoming.url === path || incoming.url!.startsWith(path + '/') || incoming.url!.startsWith(path + '?'));
      if (page) { reply.writeHead(200, page.headers).end(page.body); return; }
      const post = incoming.method === 'POST';
      const request = new Request('http://' + incoming.headers.host + incoming.url, {
        method: incoming.method!, headers: incoming.headers as Record<string, string>,
        ...(post ? { body: Readable.toWeb(incoming) as ReadableStream<Uint8Array>, duplex: 'half' } : {}),
      } as RequestInit);
      const answer = await api(request);
      reply.writeHead(answer.status, Object.fromEntries(answer.headers)).end(Buffer.from(await answer.arrayBuffer()));
    })().catch((error: unknown) => { console.error(error); reply.writeHead(500).end(); });
  });
  await new Promise<void>((done) => { server.listen(port, '127.0.0.1', done); });
  return { origin: 'http://127.0.0.1:' + (server.address() as AddressInfo).port, close: () => { server.closeAllConnections(); server.close(); } };
}
