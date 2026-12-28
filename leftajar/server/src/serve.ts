import { createHttpServer } from './http.ts';
import type { Listen } from './settings.ts';

/** No message text: an error from a parser can quote the page it choked on. SQLite's number and its fixed words for it are safe. */
export function logError(error: unknown): void {
  const known = error instanceof Error ? error : new Error('unknown');
  const frames = (known.stack ?? '').split('\n').filter((line) => /^\s+at /.test(line)).slice(0, 8).join('\n');
  const { code, errcode, errstr } = known as NodeJS.ErrnoException & { errcode?: number; errstr?: string };
  const fault = errcode === undefined ? '' : ` ${errcode} ${errstr}`;
  console.error(`Internal error: ${known.name} ${code ?? ''}${fault}\n${frames}`);
}
/** For our own words, which name no page and no person. */
export const logProblem = (message: string): void => { console.error('Problem: ' + message); };

/** Listens until told to stop, then lets what is under way finish. */
export function serve(what: string, listen: Listen, fetch: (request: Request) => Promise<Response>, whenStopped: () => Promise<void>): void {
  const http = createHttpServer({ fetch, origin: listen.origin, onInternalError: logError });
  http.listen(listen.port, listen.host, () => {
    const address = http.address();
    console.log(`${what} on ${listen.host}:${typeof address === 'object' ? address?.port : listen.port} for ${listen.origin}`);
  });
  let stopping = false;
  for (const signal of ['SIGTERM', 'SIGINT'] as const) {
    process.on(signal, () => {
      if (stopping) return;
      stopping = true;
      http.close();
      setTimeout(() => http.closeAllConnections(), 5000).unref();
      whenStopped().catch((error: unknown) => { logError(error); process.exitCode = 1; });
    });
  }
}
