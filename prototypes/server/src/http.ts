import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream as NodeStream } from 'node:stream/web';
import type { FetchHandler } from '@prototype/contract';

/** Puts a fetch-style handler behind Node's HTTP server. Does not listen. */
export function createHttpServer(options: {
  fetch: FetchHandler; origin: string;
  /** Development: answer only to our own name, so another web page cannot reach us by pointing its name at this computer. */
  checkHost: boolean;
  onInternalError: (error: unknown) => void;
}): Server {
  const expectedHost = new URL(options.origin).host;

  async function answer(incoming: IncomingMessage, outgoing: ServerResponse): Promise<void> {
    if (options.checkHost && incoming.headers.host !== expectedHost) {
      outgoing.writeHead(421).end();
      return;
    }
    const gone = new AbortController();
    outgoing.on('close', () => { if (!outgoing.writableFinished) gone.abort(); });
    const headers = new Headers();
    for (const [name, value] of Object.entries(incoming.headers)) {
      if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
    const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD';
    const init = {
      method: incoming.method, headers, signal: gone.signal,
      ...(hasBody ? { body: Readable.toWeb(incoming), duplex: 'half' } : {}),
    };
    // Joined as text: "//other.example/x" resolved as a link would change the host.
    const response = await options.fetch(new Request(options.origin + (incoming.url ?? '/'), init as unknown as RequestInit));
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (!response.body) { outgoing.end(); return; }
    await pipeline(Readable.fromWeb(response.body as unknown as NodeStream), outgoing).catch((error: NodeJS.ErrnoException) => {
      if (!gone.signal.aborted) throw error; // Someone hanging up is not a fault.
    });
  }

  return createServer((incoming, outgoing) => {
    answer(incoming, outgoing).catch((error: unknown) => {
      options.onInternalError(error);
      if (outgoing.headersSent) outgoing.destroy();
      else outgoing.writeHead(500).end();
    });
  });
}
