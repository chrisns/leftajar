import { createHttpServer } from './http.ts';
import type { Listen } from './settings.ts';

/** No message text: an error from a parser can quote the page it choked on. */
export function logError(error: unknown): void {
  const known = error instanceof Error ? error : new Error('unknown');
  const frames = (known.stack ?? '').split('\n').filter((line) => /^\s+at /.test(line)).slice(0, 8).join('\n');
  console.error(`Internal error: ${known.name} ${(known as NodeJS.ErrnoException).code ?? ''}\n${frames}`);
}
/** For our own words, which name no page and no person. */
export const logProblem = (message: string): void => { console.error('Problem: ' + message); };

/** Said at every start. */
const unfinished = 'Warning: this is unfinished trial code. It lacks protections that 0.1 has, against requests from other websites and against guessing passphrases. Do not use it with a real child, and do not put it on the internet.';

/** Listens until told to stop, then lets what is under way finish. */
export function serve(what: string, listen: Listen, fetch: (request: Request) => Promise<Response>, whenStopped: () => Promise<void>): void {
  console.error(unfinished);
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
