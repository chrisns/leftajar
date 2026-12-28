import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { exampleHousehold, type PolicyDraft } from '@prototype/contract';
import { expect, test } from 'vitest';
import { askForPicture, command, day, heartbeat, jpeg, juniper, later, localDate, origin, picture, rowan, setUp, span, start, tab, timeGrant } from './helpers.ts';

const draftOf = (policy: object): PolicyDraft => {
  const { childId: _c, childName: _n, version: _v, issuedAt: _i, ...draft } = policy as (typeof exampleHousehold.policies)[number];
  return draft;
};
const game = 'https://scratch.mit.edu/projects';
const help = 'https://www.childline.org.uk/get-support';

test('policy: versions rise, old ones are kept, and a stale save is a conflict', async () => {
  const { as, parentToken, dataDir, server } = setUp();
  const alex = as(await parentToken('Alex'));
  const sam = as(await parentToken('Sam'));
  const draft = draftOf(await alex('getPolicy', { childId: juniper }));
  const saved = await alex('savePolicy', { childId: juniper, baseVersion: 1, draft: { ...draft, warnAtMinutes: [3] } });
  expect(saved).toMatchObject({ version: 2, warnAtMinutes: [3], childName: 'Juniper' });
  await expect(sam('savePolicy', { childId: juniper, baseVersion: 1, draft })).rejects.toMatchObject({ code: 'conflict' });
  await expect(sam('getPolicy', { childId: 'nobody' })).rejects.toMatchObject({ code: 'not-found' });
  const db = new DatabaseSync(join(dataDir, 'prototype.sqlite'), { readOnly: true });
  expect(db.prepare('SELECT version, saved_by FROM policies WHERE child_id = ? ORDER BY version').all(juniper)
    .map((r) => ({ ...r }))).toEqual([{ version: 1, saved_by: 'household file' }, { version: 2, saved_by: 'Alex' }]);
  db.close();
  expect(server.auditLog()[0]).toMatchObject({ parent: 'Alex', action: 'policy-saved', child_id: juniper, detail: 'version 2' });
});

test('everything survives a restart, and the household file does not overwrite the parents', async () => {
  const first = setUp();
  const parent = await first.parentToken();
  const { token } = await first.laptop(juniper);
  const draft = draftOf(await first.as(parent)('getPolicy', { childId: juniper }));
  await first.as(parent)('savePolicy', { childId: juniper, baseVersion: 1, draft: { ...draft, warnAtMinutes: [7] } });
  await first.as(parent)('sendCommand', command({ type: 'unlock' }));
  await first.close();
  const second = setUp({ dataDir: first.dataDir });
  const reply = await second.as(token)('sync', heartbeat());
  expect(reply.policy).toMatchObject({ version: 2, warnAtMinutes: [7] });
  expect(reply.commands).toHaveLength(1);
  await second.as(parent)('overview', {});
});

test('activity: sending twice counts once, and parent and child see the same day', async () => {
  const { laptop, as, parentToken } = setUp();
  const { call } = await laptop(juniper);
  const report = {
    spans: [span(game), span('https://docs.google.com/document', { category: 'homework', activeSeconds: 300 })],
    blocked: [{ id: 'b', at: later, localDate, tab: tab('https://chat.example/'), reason: 'blocked' as const }],
  };
  await call('reportActivity', report);
  await call('reportActivity', report);
  const seen = await as(await parentToken())('day', { childId: juniper, localDate });
  expect(seen.seconds).toEqual({ homework: 300, always: 0, leisure: 600 });
  expect(seen.spans).toHaveLength(2);
  expect(seen.blocked).toHaveLength(1);
  expect(await call('myDay', { localDate })).toEqual(seen);
  const other = await laptop(rowan);
  expect((await other.call('myDay', { localDate })).spans).toEqual([]);
});

test('help sites are dropped everywhere, quietly, and leave no trace on the disk', async () => {
  const s = setUp();
  const { call } = await s.laptop(juniper);
  const parent = s.as(await s.parentToken());
  const { commandIds } = await parent('sendCommand', command({ type: 'capture-now' }));
  await call('sync', heartbeat({
    tab: tab(help), acks: [{ commandId: commandIds[0]!, at: later, status: 'refused', detail: 'Was on ' + help }],
  }));
  await call('reportActivity', { spans: [span(help)], blocked: [{ id: 'b', at: later, localDate, tab: tab(help), reason: 'locked' }] });
  await call('uploadScreenshot', picture(help, commandIds[0]!));
  await call('askParent', { id: 'r', createdAt: later, reason: null, kind: 'site', url: help });
  const attempt = parent('sendCommand', command({ type: 'close-tab', tabId: 1, url: help }));
  await expect(attempt).rejects.toMatchObject({ code: 'bad-request' });
  await expect(attempt).rejects.not.toThrow(/childline/);
  expect(await parent('day', { childId: juniper, localDate })).toMatchObject({ spans: [], blocked: [], screenshots: [] });
  expect((await parent('overview', {})).openRequests).toEqual([]);
  expect(s.notices.filter((n) => n.kind === 'request')).toEqual([]);
  expect(readdirSync(join(s.dataDir, 'screenshots'))).toEqual([]);
  await s.close();
  expect(readFileSync(join(s.dataDir, 'prototype.sqlite')).toString('latin1')).not.toContain('get-support');
});

test('making a site confidential removes what was already known about it', async () => {
  const s = setUp();
  const { call, deviceId } = await s.laptop(juniper);
  const parent = s.as(await s.parentToken());
  const site = 'https://worries.example/chat-room';
  await call('sync', heartbeat({ tab: tab(site) }));
  await call('reportActivity', { spans: [span(site), span(game)], blocked: [] });
  await call('uploadScreenshot', picture(site, await askForPicture(parent, deviceId)));
  expect(readdirSync(join(s.dataDir, 'screenshots'))).toHaveLength(1);
  await call('askParent', { id: 'r', createdAt: later, reason: null, kind: 'site', url: site });
  await parent('sendCommand', command({ type: 'close-tab', tabId: 1, url: site }));
  const draft = draftOf(await parent('getPolicy', { childId: juniper }));
  await parent('savePolicy', { childId: juniper, baseVersion: 1, draft: { ...draft, confidential: [...draft.confidential, { domain: 'worries.example', path: null }] } });
  const seen = await parent('day', { childId: juniper, localDate });
  expect(seen.spans.map((x) => x.tab.url)).toEqual([game]);
  expect(seen.screenshots).toEqual([]);
  const overview = await parent('overview', {});
  expect(overview.openRequests).toEqual([]);
  expect(overview.children[0]!.devices[0]!.tab).toBeNull();
  expect(readdirSync(join(s.dataDir, 'screenshots'))).toEqual([]);
  await s.close();
  expect(readFileSync(join(s.dataDir, 'prototype.sqlite')).toString('latin1')).not.toContain('chat-room');
});

test('pictures: stored once, seen by a parent, and the viewing is recorded', async () => {
  const { laptop, as, parentToken, server, dataDir } = setUp();
  const { call, deviceId } = await laptop(juniper);
  const parent = as(await parentToken('Sam'));
  const upload = picture(game, await askForPicture(parent, deviceId));
  await call('uploadScreenshot', upload);
  await call('uploadScreenshot', upload);
  expect(readdirSync(join(dataDir, 'screenshots'))).toHaveLength(1);
  expect((await parent('day', { childId: juniper, localDate })).screenshots.map((p) => p.id)).toEqual([upload.id]);
  expect(await parent('screenshot', { screenshotId: upload.id })).toEqual(upload);
  expect(server.auditLog()[0]).toMatchObject({ parent: 'Sam', action: 'picture-viewed', child_id: juniper, detail: upload.id });
  await expect(parent('screenshot', { screenshotId: 'none' })).rejects.toMatchObject({ code: 'not-found' });
  await expect(call('uploadScreenshot', picture(game, await askForPicture(parent, deviceId), { mime: 'image/webp', base64: jpeg }))).rejects.toMatchObject({ code: 'bad-request' });
  const other = await laptop(juniper);
  await expect(other.call('uploadScreenshot', upload)).rejects.toMatchObject({ code: 'conflict' });
});

test('pictures the policy does not allow are not kept', async () => {
  const { laptop, as, parentToken, dataDir } = setUp();
  const one = await laptop(juniper);
  const two = await laptop(rowan); // Pictures are off for Rowan.
  const parent = as(await parentToken());
  await one.call('uploadScreenshot', picture('https://mail.google.com/mail', await askForPicture(parent, one.deviceId)));
  await one.call('uploadScreenshot', picture(game, null));
  await two.call('uploadScreenshot', picture(game, null));
  expect(readdirSync(join(dataDir, 'screenshots'))).toEqual([]);
  await expect(parent('sendCommand', command({ type: 'capture-now' }, rowan))).rejects.toMatchObject({ code: 'conflict' });
});

test('a picture that says a parent asked must name a request sent to that laptop, and answers it once', async () => {
  const { laptop, as, parentToken, dataDir } = setUp();
  const one = await laptop(juniper);
  const two = await laptop(juniper);
  const parent = as(await parentToken());
  const kept = () => readdirSync(join(dataDir, 'screenshots')).length;
  await one.call('uploadScreenshot', picture(game, 'never-sent'));
  const [other] = (await parent('sendCommand', command({ type: 'capture-now' }, juniper, two.deviceId))).commandIds;
  const [unlock] = (await parent('sendCommand', command({ type: 'unlock' }, juniper, one.deviceId))).commandIds;
  await one.call('uploadScreenshot', picture(game, other!));
  await one.call('uploadScreenshot', picture(game, unlock!));
  expect(kept()).toBe(0);
  await two.call('uploadScreenshot', picture(game, other!));
  await two.call('uploadScreenshot', picture(game, other!));
  expect(kept()).toBe(1);
});

test('nobody else on the computer can read the database or its log, even in a folder made by hand', async () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'leftajar-open-'));
  chmodSync(dataDir, 0o755);
  const before = process.umask(0o022);
  try {
    const { close } = setUp({ dataDir });
    const files = readdirSync(dataDir).filter((name) => name.startsWith('prototype.sqlite'));
    expect(files).toContain('prototype.sqlite-wal');
    expect(files.map((name) => [name, (statSync(join(dataDir, name)).mode & 0o777).toString(8)])).toEqual(files.map((name) => [name, '600']));
    await close();
  } finally { process.umask(before); rmSync(dataDir, { recursive: true }); }
});

test('retention: activity and pictures go after the policy\'s days, file and all', async () => {
  const { laptop, server, clock, dataDir, as, parentToken } = setUp();
  const { call, deviceId } = await laptop(juniper);
  await call('reportActivity', { spans: [span(game), span(game, { localDate: '2036-01-01' })], blocked: [] });
  await call('uploadScreenshot', picture(game, await askForPicture(as(await parentToken()), deviceId)));
  expect((await call('myDay', { localDate })).screenshots).toHaveLength(1);
  await call('askParent', { id: 'r', createdAt: later, reason: null, kind: 'time', minutes: 15 });
  const stray = join(dataDir, 'screenshots', 'stray.part');
  writeFileSync(stray, 'x');
  await server.purge();
  expect(existsSync(stray)).toBe(true); // It could be an upload in progress.
  utimesSync(stray, new Date(0), new Date(0));

  clock.now = start + 7 * day;
  await server.purge();
  expect(existsSync(stray)).toBe(false);
  expect((await call('myDay', { localDate })).spans).toHaveLength(1);
  clock.now += day;
  await server.purge();
  expect(await call('myDay', { localDate })).toMatchObject({ spans: [], screenshots: [] });
  expect((await call('myDay', { localDate: '2036-01-01' })).spans).toEqual([]);
  expect(readdirSync(join(dataDir, 'screenshots'))).toEqual([]);
});

test('requests: approving adds the grants, answers the laptop, and cannot be done twice differently', async () => {
  const s = setUp();
  const { call } = await s.laptop(juniper);
  const parent = s.as(await s.parentToken());
  const ask = { id: 'r1', createdAt: later, reason: 'Nearly done', kind: 'time' as const, minutes: 15 };
  await call('askParent', ask);
  await call('askParent', ask);
  expect(s.notices.filter((n) => n.kind === 'request')).toEqual([{ kind: 'request', childName: 'Juniper', wants: 'time' }]);
  expect((await parent('overview', {})).openRequests).toEqual([expect.objectContaining({ childId: juniper, request: ask })]);

  const yes = { requestId: 'r1', outcome: 'approved' as const, note: null, grants: [timeGrant('g1')], addRule: null };
  const decision = await parent('decide', yes);
  expect(decision.decidedBy).toBe('Alex');
  expect(await parent('decide', yes)).toEqual(decision);
  await expect(parent('decide', { ...yes, outcome: 'declined', grants: [] })).rejects.toMatchObject({ code: 'conflict' });
  const overview = await parent('overview', {});
  expect(overview.openRequests).toEqual([]);
  expect(overview.children[0]).toMatchObject({ policyVersion: 2, leisureAllowanceSeconds: 75 * 60 });
  const reply = await call('sync', heartbeat());
  expect(reply.policy?.grants.map((g) => g.id)).toEqual(['g1']);
  expect(reply.commands.map((c) => c.body)).toEqual([{ type: 'decision', decision }]);
});

test('requests: a permanent rule replaces the one for the same place; a clash changes nothing', async () => {
  const { laptop, as, parentToken } = setUp();
  const { call } = await laptop(juniper);
  const parent = as(await parentToken());
  await call('askParent', { id: 'r', createdAt: later, reason: null, kind: 'site', url: 'https://chat.example/' });
  const rule = (id: string) => ({ id, match: { domain: 'chat.example', path: null }, category: 'leisure' as const });
  const answer = (id: string) => ({ requestId: 'r', outcome: 'approved' as const, note: null, grants: [], addRule: rule(id) });
  await expect(parent('decide', answer('scratch'))).rejects.toMatchObject({ code: 'bad-request' }); // That id is another site's rule.
  expect((await parent('overview', {})).openRequests).toHaveLength(1);
  await parent('decide', answer('new'));
  const { rules, version } = await parent('getPolicy', { childId: juniper });
  expect(version).toBe(2);
  expect(rules.filter((r) => r.match.domain === 'chat.example')).toEqual([rule('new')]);
});

test('requests: declining tells the laptop and leaves the policy alone; twenty may wait', async () => {
  const { laptop, as, parentToken } = setUp();
  const { call } = await laptop(juniper);
  const ask = (id: string) => call('askParent', { id, createdAt: later, reason: null, kind: 'time', minutes: 5 });
  for (let i = 0; i < 20; i++) await ask('r' + i);
  await expect(ask('r20')).rejects.toMatchObject({ code: 'too-many' });
  await as(await parentToken())('decide', { requestId: 'r0', outcome: 'declined', note: 'Tea first', grants: [], addRule: null });
  await ask('r20');
  const reply = await call('sync', heartbeat());
  expect(reply.policy).toBeNull();
  expect(reply.commands).toHaveLength(1);
});

test('commands: grants count once and expire; wrong laptops and stale commands are refused', async () => {
  const { laptop, as, parentToken, clock } = setUp();
  const parent = as(await parentToken());
  await expect(parent('sendCommand', command({ type: 'unlock' }))).rejects.toMatchObject({ code: 'not-found' });
  const grant = command({ type: 'grant', grant: timeGrant('g', 10) });
  expect((await parent('sendCommand', grant)).commandIds).toEqual([]);
  const { deviceId } = await laptop(juniper);
  expect((await parent('sendCommand', grant)).commandIds).toHaveLength(1);
  expect((await parent('getPolicy', { childId: juniper })).grants).toHaveLength(1);
  await expect(parent('sendCommand', command({ type: 'grant', grant: timeGrant('g', 99) }))).rejects.toMatchObject({ code: 'bad-request' });
  await expect(parent('sendCommand', command({ type: 'unlock' }, rowan, deviceId))).rejects.toMatchObject({ code: 'not-found' });
  await expect(parent('sendCommand', { ...grant, expiresAt: '2026-12-08T16:00:00Z' })).rejects.toMatchObject({ code: 'bad-request' });
  clock.now += day;
  const old = await parent('getPolicy', { childId: juniper });
  const saved = await parent('savePolicy', { childId: juniper, baseVersion: old.version, draft: draftOf(old) });
  expect(saved.grants).toEqual([]);
});

test('a broken notifier does not break the request, and is reported', async () => {
  const { laptop, as, parentToken, onInternalError } = setUp({ failNotices: true, allowErrors: true });
  const { call } = await laptop(juniper);
  await call('askParent', { id: 'r', createdAt: later, reason: null, kind: 'time', minutes: 5 });
  expect((await as(await parentToken())('overview', {})).openRequests).toHaveLength(1);
  expect(onInternalError).toHaveBeenCalledTimes(2); // The enrolment and the request.
});

test('oversized bodies are cut off, whether or not they admit their size', async () => {
  const { server, post } = setUp();
  expect((await post('/auth/finish', 'x'.repeat(30_000))).status).toBe(401);
  const big = await server.fetch(new Request(origin + '/api/enrol', { method: 'POST', body: '"' + 'x'.repeat(30_000) + '"' }));
  expect(big.status).toBe(400);
  const honest = await server.fetch(new Request(origin + '/api/enrol', { method: 'POST', body: '{}', headers: { 'content-length': '9999999' } }));
  expect(await honest.json()).toEqual({ error: { code: 'bad-request', message: 'Too large' } });
});
