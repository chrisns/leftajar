import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream as NodeStream } from 'node:stream/web';

/** Puts a fetch-style handler behind Node's HTTP server. Does not listen. */
export function createHttpServer(options: {
  fetch: (request: Request) => Promise<Response>;
  origin: string;
  onInternalError: (error: unknown) => void;
}): Server {
  async function answer(incoming: IncomingMessage, outgoing: ServerResponse): Promise<void> {
    const gone = new AbortController();
    outgoing.once('close', () => { if (!outgoing.writableFinished) gone.abort(); });
    const request = asRequest(options.origin, incoming, gone.signal);
    if (!request) { outgoing.writeHead(400).end(); return; }
    const response = await options.fetch(request);
    // There can be two cookies, and an object would keep only the last.
    outgoing.writeHead(response.status, { ...Object.fromEntries(response.headers), ...(response.headers.has('set-cookie') ? { 'set-cookie': response.headers.getSetCookie() } : {}) });
    // A body we refused unread would sit in the connection, and the next call on it would hang and then fail.
    if (!incoming.complete) { incoming.removeAllListeners('data'); incoming.resume(); }
    // Nothing to say to someone who asked for the headings only, or has already gone.
    if (incoming.method === 'HEAD' || outgoing.destroyed) { await response.body?.cancel(); outgoing.end(); return; }
    // Everything we send is already in memory. What says its own length is shared by every caller, so it goes out only as
    // fast as this one takes it, and is never gathered into a copy.
    if (!response.body || !response.headers.has('content-length')) { outgoing.end(new Uint8Array(await response.arrayBuffer())); return; }
    await pipeline(Readable.fromWeb(response.body as unknown as NodeStream), outgoing).catch((error: NodeJS.ErrnoException) => {
      // A caller who goes away half way is not our fault.
      if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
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
