import * as z from 'zod';

/** Our item in the Chrome Web Store, by its API v2: https://developer.chrome.com/docs/webstore/using-api. It cannot make an item, only change one. */
export type Item = { publisher: string; item: string };

const Revision = z.object({ state: z.string(), distributionChannels: z.array(z.object({ crxVersion: z.string().optional() })).default([]) });
// Loose, so that `standing` can show whatever else the store says.
const Status = z.looseObject({
  publishedItemRevisionStatus: Revision.optional(), submittedItemRevisionStatus: Revision.optional(),
  lastAsyncUploadState: z.string().optional(), takenDown: z.boolean().default(false), warned: z.boolean().default(false),
});
const Uploaded = z.object({ uploadState: z.string(), crxVersion: z.string().optional() });
const Submitted = z.object({ state: z.string() });

type Tools = { ask?: typeof fetch; wait?: (ms: number) => Promise<void> };

/** token lasts minutes and is never put in an error. */
function talk({ publisher, item }: Item, token: string, ask: typeof fetch) {
  if (!/^[\w-]+$/.test(publisher) || !/^[a-p]{32}$/.test(item)) throw new Error('The store needs a publisher ID, and an item ID of 32 letters');
  const at = `v2/publishers/${publisher}/items/${item}`;
  const call = async (path: string, init: RequestInit): Promise<unknown> => {
    const answer = await ask('https://chromewebstore.googleapis.com/' + path, { ...init, headers: { ...init.headers, authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(120_000) });
    if (answer.ok) return answer.json();
    const { error } = (await answer.json().catch(() => null) ?? {}) as { error?: { message?: string; details?: unknown } };
    throw new Error(`The Chrome Web Store refused (${answer.status}): ${error?.message ?? 'no reason given'}${error?.details ? '\n' + JSON.stringify(error.details) : ''}`);
  };
  return {
    status: async () => {
      const status = Status.parse(await call(`${at}:fetchStatus`, {}));
      if (status.takenDown || status.warned) throw new Error(`The store has ${status.takenDown ? 'taken this down' : 'given a warning about this'}. Read the developer dashboard first.`);
      return status;
    },
    upload: async (zip: Buffer) => Uploaded.parse(await call(`upload/${at}:upload`, { method: 'POST', body: new Uint8Array(zip), headers: { 'content-type': 'application/zip' } })),
    publish: async (publishType: 'STAGED_PUBLISH' | 'DEFAULT_PUBLISH') => Submitted.parse(await call(`${at}:publish`, { method: 'POST', body: JSON.stringify({ publishType, blockOnWarnings: true }), headers: { 'content-type': 'application/json' } })).state,
  };
}

const versionsIn = (revision: z.infer<typeof Revision> | undefined): string[] => (revision?.distributionChannels ?? []).flatMap(({ crxVersion }) => crxVersion ?? []);

/** Uploads a version and asks for its review. Once approved it waits: nobody gets it until letOut. Gives the state that the store says it is in. */
export async function sendForReview(item: Item, zip: Buffer, version: string, token: string, { ask = fetch, wait = (ms) => new Promise((done) => { setTimeout(done, ms); }) }: Tools = {}): Promise<string> {
  const store = talk(item, token, ask);
  const { submittedItemRevisionStatus: before, publishedItemRevisionStatus: out } = await store.status();
  // Seen on 30 December 2026, with the first version in review on the dashboard. So this is no proof that nothing is.
  if (!before && !out) throw new Error('The store says that nothing was sent and nothing is out. It said so during the first review too, so wait until the first version is out.');
  // Google does not say what a second one does to the first, so we never find out by accident.
  if (before && ['PENDING_REVIEW', 'STAGED'].includes(before.state)) throw new Error(`${versionsIn(before).join(', ') || 'Another version'} is ${before.state === 'STAGED' ? 'approved and waiting to go out' : 'still in review'}. Finish or cancel that one first.`);
  let { uploadState, crxVersion } = await store.upload(zip);
  for (let i = 0; uploadState === 'IN_PROGRESS'; i += 1) {
    if (i === 60) throw new Error('The store is still reading the upload after five minutes. Nothing was sent for review.');
    await wait(5000);
    uploadState = (await store.status()).lastAsyncUploadState ?? 'IN_PROGRESS';
  }
  if (uploadState !== 'SUCCEEDED') throw new Error(`The store did not take the upload: ${uploadState}`);
  if (crxVersion !== undefined && crxVersion !== version) throw new Error(`The store read version ${crxVersion}, not ${version}`);
  return store.publish('STAGED_PUBLISH');
}

/** How it stands, in a line, and then all that the store said. Changes nothing. */
export async function standing(item: Item, token: string, { ask = fetch }: Tools = {}): Promise<string> {
  const all = await talk(item, token, ask).status();
  const { submittedItemRevisionStatus: sent, publishedItemRevisionStatus: out } = all;
  const say = (revision: typeof sent): string => (revision ? `${versionsIn(revision).join(', ') || 'a version'} ${revision.state}` : 'nothing');
  return `Sent: ${say(sent)}. Out: ${say(out)}. The store said: ${JSON.stringify(all)}`;
}

/** Lets out the version that the store has approved, and no other. */
export async function letOut(item: Item, version: string, token: string, { ask = fetch }: Tools = {}): Promise<void> {
  const store = talk(item, token, ask);
  const { submittedItemRevisionStatus: ready, publishedItemRevisionStatus: out } = await store.status();
  if (ready?.state !== 'STAGED' || !versionsIn(ready).includes(version)) throw new Error(`${version} is not approved and waiting. The store has: ${ready ? `${versionsIn(ready).join(', ')} ${ready.state}` : 'nothing waiting'}, and ${versionsIn(out).join(', ') || 'nothing'} out.`);
  const state = await store.publish('DEFAULT_PUBLISH');
  // Google says PUBLISHED is "published publicly", and does not say what a private item gets. Ours was PUBLISHED_TO_TESTERS on 1 January 2027.
  if (state === 'PUBLISHED') throw new Error('The store says PUBLISHED, which means to everybody. This must be private: look at Distribution in the developer dashboard now.');
  if (state !== 'PUBLISHED_TO_TESTERS') throw new Error(`The store says ${state}, not PUBLISHED_TO_TESTERS. Read the developer dashboard.`);
}
