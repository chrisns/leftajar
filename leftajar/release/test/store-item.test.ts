import { describe, expect, test } from 'vitest';
import { letOut, sendForReview, standing } from '../src/store-item.ts';

// The store is played by the test, from Google's reference for its API v2. The real one is tried once the item exists: STORE.md.

const item = { publisher: 'made-up', item: 'abcdefghijklmnopabcdefghijklmnop' };
const at = `v2/publishers/made-up/items/${item.item}`;
const revision = (state: string, crxVersion: string) => ({ state, distributionChannels: [{ deployPercentage: 100, crxVersion }] });
const zip = Buffer.from('a package');

const first = { publishedItemRevisionStatus: revision('PUBLISHED_TO_TESTERS', '0.3.0') };

function store({ statuses = [first], upload = { uploadState: 'SUCCEEDED', crxVersion: '0.3.1' }, publish = { state: 'PENDING_REVIEW' }, refuse }: { statuses?: object[]; upload?: object; publish?: object; refuse?: string }) {
  const calls: { path: string; init: RequestInit }[] = [];
  const left = [...statuses];
  const ask: typeof fetch = async (url, init) => {
    const path = String(url).replace('https://chromewebstore.googleapis.com/', '');
    calls.push({ path, init: init! });
    const what = path.split(':')[1]!;
    if (what === refuse) return Response.json({ error: { message: 'Not yours', details: [{ reason: 'WHY' }] } }, { status: 403 });
    return Response.json(what === 'fetchStatus' ? (left.length > 1 ? left.shift() : left[0]) : what === 'upload' ? upload : publish);
  };
  return { calls, did: () => calls.map(({ path }) => path.split(':')[1]), tools: { ask, wait: async () => undefined } };
}
const send = ({ tools }: ReturnType<typeof store>, version = '0.3.1') => sendForReview(item, zip, version, 'do-not-repeat-me', tools);

describe('sending a version to the store', () => {
  test('uploads the package, and asks for a review that lets nothing out by itself', async () => {
    const it = store({});
    expect(await send(it)).toBe('PENDING_REVIEW');
    expect(it.calls.map(({ path, init }) => [init.method ?? 'GET', path])).toEqual([['GET', `${at}:fetchStatus`], ['POST', `upload/${at}:upload`], ['POST', `${at}:publish`]]);
    expect(Buffer.from(it.calls[1]!.init.body as Uint8Array).equals(zip)).toBe(true);
    expect(JSON.parse(String(it.calls[2]!.init.body))).toEqual({ publishType: 'STAGED_PUBLISH', blockOnWarnings: true });
  });
  test('waits for a slow upload, and sends nothing for review if it fails', async () => {
    const slow = { upload: { uploadState: 'IN_PROGRESS' } };
    const good = store({ ...slow, statuses: [first, { lastAsyncUploadState: 'IN_PROGRESS' }, { lastAsyncUploadState: 'SUCCEEDED' }] });
    await send(good);
    expect(good.did()).toEqual(['fetchStatus', 'upload', 'fetchStatus', 'fetchStatus', 'publish']);
    for (const bad of [store({ ...slow, statuses: [first, { lastAsyncUploadState: 'FAILED' }] }), store({ upload: { uploadState: 'FAILED' } }), store({ ...slow, statuses: [first, { lastAsyncUploadState: 'IN_PROGRESS' }] })]) {
      await expect(send(bad)).rejects.toThrow(/did not take the upload|still reading/);
      expect(bad.did()).not.toContain('publish');
    }
  });
  test('uploads nothing while another version is in review or waiting, if the store has a complaint, or if it knows of no version at all', async () => {
    for (const status of [{ submittedItemRevisionStatus: revision('PENDING_REVIEW', '0.3.0') }, { submittedItemRevisionStatus: revision('STAGED', '0.3.0') }, { ...first, takenDown: true }, { ...first, warned: true }, {}]) {
      const it = store({ statuses: [status] });
      await expect(send(it)).rejects.toThrow(/Finish or cancel|developer dashboard|wait until the first/);
      expect(it.did()).toEqual(['fetchStatus']);
    }
  });
  test('stops if the store read another version, and never says the token', async () => {
    const other = store({});
    await expect(send(other, '0.3.2')).rejects.toThrow('version 0.3.1, not 0.3.2');
    expect(other.did()).not.toContain('publish');
    await expect(send(store({ refuse: 'upload' }))).rejects.toThrow(/^(?!.*do-not-repeat-me)[^]*403[^]*Not yours[^]*WHY/);
    await expect(sendForReview({ ...item, item: '../x' }, zip, '0.3.1', 't')).rejects.toThrow('item ID');
  });
});

test('says how it stands, and only looks', async () => {
  const it = store({ statuses: [{ submittedItemRevisionStatus: revision('PENDING_REVIEW', '0.3.0'), something: 'new' }] });
  expect(await standing(item, 't', it.tools)).toMatch(/^Sent: 0\.3\.0 PENDING_REVIEW\. Out: nothing\. .*"something":"new"/);
  expect(it.did()).toEqual(['fetchStatus']);
});

describe('letting out what was approved', () => {
  const out = (it: ReturnType<typeof store>, version = '0.3.1') => letOut(item, version, 't', it.tools);
  test('publishes the version that is waiting', async () => {
    const it = store({ statuses: [{ submittedItemRevisionStatus: revision('STAGED', '0.3.1') }], publish: { state: 'PUBLISHED_TO_TESTERS' } });
    await out(it);
    expect(JSON.parse(String(it.calls[1]!.init.body))).toEqual({ publishType: 'DEFAULT_PUBLISH', blockOnWarnings: true });
  });
  test('says so at once if it went out to everybody', async () => {
    await expect(out(store({ statuses: [{ submittedItemRevisionStatus: revision('STAGED', '0.3.1') }], publish: { state: 'PUBLISHED' } }))).rejects.toThrow('must be private');
  });
  test('refuses another version, one still in review, or an answer that is not "published"', async () => {
    for (const status of [{}, { submittedItemRevisionStatus: revision('STAGED', '0.3.2') }, { submittedItemRevisionStatus: revision('PENDING_REVIEW', '0.3.1') }]) {
      const it = store({ statuses: [status] });
      await expect(out(it)).rejects.toThrow('not approved and waiting');
      expect(it.did()).toEqual(['fetchStatus']);
    }
    await expect(out(store({ statuses: [{ submittedItemRevisionStatus: revision('STAGED', '0.3.1') }] }))).rejects.toThrow('says PENDING_REVIEW');
  });
});
