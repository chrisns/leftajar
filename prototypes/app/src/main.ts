// DEVELOPMENT ONLY. The whole system on this computer: node app/src/main.ts. See the README for what it needs.
import { readFileSync } from 'node:fs';
import { createHttpServer, createServer, developmentSignIn, Household, readConfig } from '@prototype/server';
import { withParentPage } from './home.ts';
import { buildParentPage } from './parent/build.ts';

const config = readConfig(process.env);
if (config.mode === 'production') throw new Error('Cannot start in production: parents have no real way to sign in yet');
const secret = process.env['PROTOTYPE_DEV_SECRET'];
if (!secret) throw new Error('Set PROTOTYPE_DEV_SECRET to at least 32 random characters of your own');

/** Names and places only. The text of an error can quote a page. */
const onInternalError = (error: unknown): void => {
  const { name, stack = '' } = error instanceof Error ? error : new Error('unknown');
  console.error('Internal error: ' + name + '\n' + stack.split('\n').filter((line) => /^\s+at /.test(line)).slice(0, 8).join('\n'));
};
const server = createServer({
  dataDir: config.dataDir, household: Household.parse(JSON.parse(readFileSync(config.householdFile, 'utf8'))),
  signIn: developmentSignIn({ secret, nodeEnv: config.nodeEnv }), notifier: null, onInternalError,
});
console.warn('DEVELOPMENT: anyone with the secret can sign in as either parent. Nobody is notified when a child asks.');
const tidyUp = (): void => { server.purge().catch(onInternalError); };
tidyUp();
const hourly = setInterval(tidyUp, 3_600_000);
const http = createHttpServer({ fetch: withParentPage(server.fetch, await buildParentPage('live')), origin: config.origin, checkHost: true, onInternalError });
http.listen(config.port, config.host, () => { console.log('Parent page and laptops: ' + config.origin); });

let stopping = false;
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    if (stopping) return;
    stopping = true;
    clearInterval(hourly);
    http.close();
    setTimeout(() => { http.closeAllConnections(); }, 3000).unref();
    void server.close();
  });
}
