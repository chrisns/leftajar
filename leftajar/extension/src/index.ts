// The service worker. Everything here runs again each time Chrome wakes it, so it only wires the real browser in.
import { createClient, helpWords } from '@leftajar/contract';
import { decide } from '@leftajar/rules';
import { connection, managedSettings, mustStillJoin } from './address.ts';
import { startEnforcing, type Enforcer } from './enforce/worker.ts';
import { shrink } from './shrink.ts';
import { DatabaseShelf } from './shelf-database.ts';
import { startWorker } from './worker.ts';
import { ourFetch, wait, words } from './small.ts';
import { readSaved } from './state.ts';

let enforcer: Enforcer | null = null;
// Pictures and updates first. Whatever goes wrong with the limits, these carry on, and an update is how it is mended.
startWorker({
  fetch: ourFetch, now: () => Date.now(), wait, shelf: new DatabaseShelf(), shrink,
  quiet: async () => enforcer === null || enforcer.quiet(), becomes: async (deviceId) => { await enforcer?.becomes(deviceId); },
  apps: { picture: async () => (await enforcer?.appPicture()) ?? null, playing: () => enforcer?.appPlaying() ?? false },
  toldOfMessages: async () => enforcer !== null && enforcer.toldOfMessages(),
});
try {
  enforcer = startEnforcing({
    decide,
    line: async () => {
      const saved = await readSaved();
      const at = await connection(saved);
      return at && saved.joined ? { deviceId: saved.joined.deviceId, call: createClient({ ...at, fetch: ourFetch }) } : null;
    },
    mustJoin: async () => mustStillJoin(await readSaved()),
    messagesOn: async () => (await readSaved()).copyMessages === true,
    guardAddress: async () => (await managedSettings()).guardAddress,
    helpLine: async () => helpWords((await readSaved()).helpLine),
    serverOffsetMs: async () => (await readSaved()).clockOffsetMs,
  });
} catch (error) { console.warn('The limits did not start: ' + words(error)); }
