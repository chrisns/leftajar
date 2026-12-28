import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readConfig, type Config } from './config.ts';
import { createHttpServer } from './http.ts';
import { Household } from './policies.ts';
import { createServer } from './server.ts';
import { developmentSignIn, type SignInMethod } from './sign-in.ts';

/** No message text: an error from a parser can quote the page it choked on. */
function logError(error: unknown): void {
  const known = error instanceof Error ? error : new Error('unknown');
  const frames = (known.stack ?? '').split('\n').filter((line) => /^\s+at /.test(line)).slice(0, 8).join('\n');
  console.error(`Internal error: ${known.name} ${(known as NodeJS.ErrnoException).code ?? ''}\n${frames}`);
}

function chooseSignIn(config: Config): SignInMethod {
  if (config.mode === 'production') {
    throw new Error('Cannot start in production: passkey sign-in has no verifier yet, so no parent could sign in (see sign-in.ts)');
  }
  const secret = process.env['PROTOTYPE_DEV_SECRET'] ?? randomBytes(32).toString('base64url');
  const signIn = developmentSignIn({ secret, nodeEnv: config.nodeEnv });
  console.warn('*** DEVELOPMENT MODE: anyone with the secret can sign in as either parent. Not for real use. ***');
  if (!process.env['PROTOTYPE_DEV_SECRET']) console.warn('Secret for this run: ' + secret);
  return signIn;
}

const config = readConfig(process.env);
const signIn = chooseSignIn(config);
console.warn('Nobody is notified when a child asks for something: no notifier is connected.');
const server = createServer({
  dataDir: config.dataDir,
  household: Household.parse(JSON.parse(readFileSync(config.householdFile, 'utf8'))),
  signIn, notifier: null, onInternalError: logError,
});
const tidyUp = (): void => { server.purge().catch(logError); };
tidyUp();
const hourly = setInterval(tidyUp, 3_600_000);

const http = createHttpServer({ fetch: server.fetch, origin: config.origin, checkHost: config.mode === 'development', onInternalError: logError });
http.listen(config.port, config.host, () => console.log(`Listening on ${config.host}:${config.port} for ${config.origin}`));

let stopping = false;
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    if (stopping) return;
    stopping = true;
    clearInterval(hourly);
    http.close();
    setTimeout(() => http.closeAllConnections(), 3000).unref(); // Time for held requests to receive their answers.
    server.close().catch((error: unknown) => { logError(error); process.exit(1); });
  });
}
