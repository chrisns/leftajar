// 0.1's server/src/http.ts, but a request now learns that its caller has gone. "0.2:" marks each change. Goes on merging.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import type { ReadableStream as NodeStream } from 'node:stream/web';

/** Puts a fetch-style handler behind Node's HTTP server. Does not listen. */
export function createHttpServer(options: {
  fetch: (request: Request) => Promise<Response>;
  origin: string;
  onInternalError: (error: unknown) => void;
}): Server {
  async function answer(incoming: IncomingMessage, outgoing: ServerResponse): Promise<void> {
    const gone = new AbortController(); // 0.2
    outgoing.once('close', () => { if (!outgoing.writableFinished) gone.abort(); }); // 0.2
    const request = asRequest(options.origin, incoming, gone.signal);
    if (!request) { outgoing.writeHead(400).end(); return; }
    const response = await options.fetch(request);
    // One set-cookie at most, so nothing is lost by turning the headers into an object.
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    // 0.2: a body we refused unread would sit in the connection, and the next call on it would hang and then fail.
    if (!incoming.complete) { incoming.removeAllListeners('data'); incoming.resume(); }
    // Everything we send is already in memory.
    outgoing.end(incoming.method === 'HEAD' ? undefined : new Uint8Array(await response.arrayBuffer()));
  }
  return createServer((incoming, outgoing) => {
    answer(incoming, outgoing).catch((error: unknown) => {
      options.onInternalError(error);
      if (outgoing.headersSent) outgoing.destroy();
      else outgoing.writeHead(500).end();
    });
  });
}

/** null for something no browser would send. */
function asRequest(origin: string, incoming: IncomingMessage, signal: AbortSignal): Request | null {
  try {
    const headers = new Headers();
    for (const [name, value] of Object.entries(incoming.headers)) {
      if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
    const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD';
    const body = hasBody ? { body: Readable.toWeb(incoming) as unknown as NodeStream, duplex: 'half' } : {};
    // Joined as text: "//other.example/x" resolved as a link would change the host.
    return new Request(origin + (incoming.url ?? '/'), { method: incoming.method, headers, signal, ...body } as unknown as RequestInit);
  } catch {
    return null;
  }
}
