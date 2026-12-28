import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { exampleHousehold, type PolicyDraft } from '@prototype/contract';
import { expect, test } from 'vitest';
import { askForPicture, command, day, heartbeat, juniper, later, picture, setUp, span } from './helpers.ts';

// Each of these went wrong once.

const draftOf = (policy: object): PolicyDraft => {
  const { childId: _c, childName: _n, version: _v, issuedAt: _i, ...draft } = policy as (typeof exampleHousehold.policies)[number];
  return draft;
};
const game = 'https://scratch.mit.edu/projects';
/** SQLite ends the transaction by itself when the disk is full. This makes one kind of write do the same. */
function fullFor(dataDir: string, write: string): void {
  const db = new DatabaseSync(join(dataDir, 'prototype.sqlite'));
  db.exec(`CREATE TRIGGER full BEFORE ${write} BEGIN SELECT RAISE(ROLLBACK, 'database or disk is full'); END`);
  db.close();
}

test('a full disk does not stop old pictures being deleted, and the real fault is reported', async () => {
  const { laptop, as, parentToken, dataDir, clock, server } = setUp();
  const { call, deviceId } = await laptop(juniper);
  await call('reportActivity', { spans: [span(game)], blocked: [] });
  await call('uploadScreenshot', picture(game, await askForPicture(as(await parentToken()), deviceId)));
  const pictures = () => readdirSync(join(dataDir, 'screenshots'));
  expect(pictures()).toHaveLength(1);
  fullFor(dataDir, 'DELETE ON activity');
  await expect(server.purge()).resolves.toBeUndefined(); // nothing is old yet
  clock.now += 9 * day;
  await expect(server.purge()).rejects.toThrow('database or disk is full');
  expect(pictures()).toEqual([]);
});

test('a full disk does not keep rules already saved from a laptop', async () => {
  const { laptop, as, parentToken, dataDir, onInternalError } = setUp({ allowErrors: true });
  const parent = as(await parentToken());
  const { call } = await laptop(juniper);
  await parent('savePolicy', { childId: juniper, baseVersion: 1, draft: { ...draftOf(await parent('getPolicy', { childId: juniper })), warnAtMinutes: [3] } });
  const { commandIds } = await parent('sendCommand', command({ type: 'lock', until: null, note: null }));
  fullFor(dataDir, 'UPDATE ON devices');
  const reply = await call('sync', heartbeat({ acks: [{ commandId: commandIds[0]!, at: later, status: 'done', detail: null }] }));
  expect(reply.policy?.version).toBe(2);
  expect(reply.commands.map((c) => c.id)).toEqual(commandIds); // not recorded as answered, so it is sent again
  expect(onInternalError.mock.calls.map(([e]) => (e as Error).message)).toEqual(['database or disk is full']);
});

test('pictures wait on the laptop while the server is short of room', async () => {
  let free = 50_000_000;
  const { laptop, as, parentToken, dataDir } = setUp({ freeBytes: async () => free });
  const { call, deviceId } = await laptop(juniper);
  const upload = picture(game, await askForPicture(as(await parentToken()), deviceId));
  await expect(call('uploadScreenshot', upload)).rejects.toMatchObject({ code: 'too-many' }); // which the laptop keeps and tries again
  expect(readdirSync(join(dataDir, 'screenshots'))).toEqual([]);
  free = 5_000_000_000;
  await call('uploadScreenshot', upload);
  expect(readdirSync(join(dataDir, 'screenshots'))).toHaveLength(1);
});

test('making a site confidential removes the answers and one-offs about it that were sent to the laptop', async () => {
  const s = setUp();
  const { call } = await s.laptop(juniper);
  const parent = s.as(await s.parentToken());
  const from = new Date(s.clock.now).toISOString();
  const match = { domain: 'worries.example', path: '/me' };
  const grant = (id: string) => ({ id, issuedAt: from, kind: 'site' as const, match, category: 'always' as const, from, until: later });
  const ask = (id: string) => call('askParent', { id, createdAt: from, reason: null, kind: 'site', url: 'https://worries.example/me' });
  await ask('r1');
  await ask('r2');
  await parent('decide', { requestId: 'r1', outcome: 'approved', note: null, grants: [grant('g1')], addRule: null });
  await parent('decide', { requestId: 'r2', outcome: 'approved', note: null, grants: [], addRule: { id: 'rule', match, category: 'always' } });
  await parent('sendCommand', command({ type: 'grant', grant: grant('g2') }));
  await parent('sendCommand', command({ type: 'message', text: 'Tea' }));
  const now = await parent('getPolicy', { childId: juniper });
  await parent('savePolicy', { childId: juniper, baseVersion: now.version, draft: { ...draftOf(now), confidential: [...now.confidential, { domain: 'worries.example', path: null }] } });
  const db = new DatabaseSync(join(s.dataDir, 'prototype.sqlite'), { readOnly: true });
  const left = (table: string) => db.prepare('SELECT json FROM ' + table).all().map((r) => String(r['json']));
  expect(left('requests')).toEqual([]);
  expect(left('commands')).toEqual([expect.stringContaining('Tea')]);
  db.close();
});

test('two policies with one number are told apart by when they were made', async () => {
  const { laptop, as, parentToken } = setUp();
  const { call, policy } = await laptop(juniper);
  const parent = as(await parentToken());
  const held = async () => (await parent('overview', {})).children[0]!.devices[0]!.policyVersion;
  expect((await call('sync', heartbeat({ policyIssuedAt: policy.issuedAt }))).policy).toBeNull();
  expect(await held()).toBe(1);
  expect((await call('sync', heartbeat({ policyIssuedAt: '2026-12-01T00:00:00Z' }))).policy?.version).toBe(1);
  expect(await held()).toBe(0);
});
