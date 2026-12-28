import { createClient, exampleHousehold, helpSites, PolicyDraft, type Call, type Grant, type Policy } from '@prototype/contract';
import { expect, test } from 'vitest';
import { createFake, type Fake } from '../../src/parent/fake.ts';
import { html } from '../../src/parent/html.ts';
import { childNow, leisureHours, timeGrants, visits } from '../../src/parent/model.ts';
import { draftOf } from '../../src/parent/plan.ts';
import { readTypedSite, withRule } from '../../src/parent/sites.ts';
import { duration, endOfDay, iso, onToday } from '../../src/parent/time.ts';

const juniper = exampleHousehold.policies[0]!;
const rowan = exampleHousehold.policies[1]!;
const teatime = '2026-12-22T16:42:00Z';

test('page titles cannot become markup', () => {
  expect(html`<p title="${'"><img>'}">${'<script>'}</p>`.text).toBe('<p title="&quot;&gt;&lt;img&gt;">&lt;script&gt;</p>');
});
test('durations round down', () => {
  expect([0, 30, 60, 5640, 7200].map(duration)).toEqual(['0 min', 'under 1 min', '1 min', '1 h 34 min', '2 h']);
});
test('local times survive the clocks changing', () => {
  expect(iso(endOfDay('2027-03-28T00:30:00Z', 'Europe/London'))).toBe('2027-03-28T23:00:00.000Z');
  expect(iso(onToday('2027-10-31T12:00:00Z', '00:00', 'Europe/London'))).toBe('2027-10-30T23:00:00.000Z');
  expect(iso(onToday('2027-07-01T12:30:20Z', '16:00', 'Europe/London'))).toBe('2027-07-01T15:00:00.000Z');
});

test('leisure hours: open, before, after, and joined to a grant', () => {
  expect(leisureHours(juniper, teatime)).toEqual({ open: true, until: Date.parse('2026-12-22T20:00:00Z') });
  expect(leisureHours(juniper, '2026-12-22T07:00:00Z')).toEqual({ open: false, opensAt: Date.parse('2026-12-22T09:00:00Z') });
  expect(leisureHours(juniper, '2026-12-22T20:00:00Z')).toEqual({ open: false, opensAt: null });
  const grant: Grant = { id: 'g', issuedAt: teatime, kind: 'hours', from: '2026-12-22T19:50:00Z', until: '2026-12-22T20:30:00Z' };
  expect(leisureHours({ ...juniper, grants: [grant] }, teatime)).toEqual({ open: true, until: Date.parse(grant.until) });
});
test('giving time opens hours only when they would close too soon', () => {
  const kinds = (policy: Policy, now: string, minutes: number): string[] => timeGrants(policy, now, 0, minutes).map((g) => g.kind);
  expect(kinds(rowan, teatime, 15)).toEqual(['time']);
  expect(kinds(rowan, '2026-12-22T17:50:00Z', 15)).toEqual(['hours', 'time']);
  expect(kinds(rowan, '2026-12-22T19:10:00Z', 15)).toEqual(['hours', 'time']);
  const late = timeGrants(rowan, '2026-12-22T23:50:00Z', 0, 60)[0]!;
  expect(late.kind === 'hours' && late.until).toBe('2026-12-23T00:00:00.000Z');
});

test('typed sites', () => {
  expect(readTypedSite('https://www.BBC.co.uk/bitesize/?from=mail#top')).toEqual({
    ok: true, whole: { domain: 'bbc.co.uk', path: null }, part: { domain: 'bbc.co.uk', path: '/bitesize' },
  });
  expect(readTypedSite('mathsgame.example')).toMatchObject({ ok: true, part: null });
  for (const bad of ['', 'maths', 'co.uk', 'sch.uk', 'chrome://settings', '10.0.0.1', 'two words.example']) expect(readTypedSite(bad).ok, bad).toBe(false);
});
test('a rule replaces the one for the same site, so the policy stays valid', () => {
  const next = withRule(draftOf(juniper), { id: 'new', match: { domain: 'bbc.co.uk', path: null }, category: 'homework' });
  expect(PolicyDraft.safeParse(next).success).toBe(true);
  expect(next.rules.filter((r) => r.match.domain === 'bbc.co.uk').map((r) => r.id)).toEqual(['bitesize', 'new']);
});

// ---------- Through the contract's server and client, against the fake ----------

function household(startAt = teatime): { fake: Fake; call: Call; later: (seconds: number) => void } {
  let real = 0;
  const fake = createFake({ startAt, realNow: () => real });
  return { fake, call: createClient({ origin: 'http://test.invalid', token: fake.token, fetch: fake.fetch }), later: (s) => { real += s * 1000; } };
}
async function look(call: Call, childId: string) {
  const overview = await call('overview', {});
  return childNow(overview.children.find((c) => c.childId === childId)!, await call('getPolicy', { childId }), overview.serverTime);
}

test('both children at once, with leisure counting down only while leisure is used', async () => {
  const { call, later } = household();
  expect(await look(call, 'child-juniper')).toMatchObject({ presence: { kind: 'on', category: 'homework' }, left: 60 * 60 });
  expect(await look(call, 'child-rowan')).toMatchObject({ presence: { kind: 'on', category: 'leisure' }, left: 16 * 60 });
  later(300);
  expect((await look(call, 'child-juniper')).left).toBe(60 * 60);
  expect((await look(call, 'child-rowan')).left).toBe(11 * 60);
});
test('time given after hours is usable, and arrives a moment later', async () => {
  const { call, later } = household('2026-12-22T18:30:00Z');
  expect((await look(call, 'child-rowan')).hours.open).toBe(false);
  for (const grant of timeGrants(rowan, '2026-12-22T18:30:00Z', 16 * 60, 15)) {
    const send = { childId: 'child-rowan', deviceId: null, expiresAt: '2026-12-23T00:00:00Z', body: { type: 'grant', grant } } as const;
    await call('sendCommand', send);
    await call('sendCommand', send);
  }
  expect(await look(call, 'child-rowan')).toMatchObject({ hours: { open: true }, behind: ["Rowan's Chromebook"], left: 31 * 60 });
  later(3);
  expect((await look(call, 'child-rowan')).behind).toEqual([]);
});
test('pause stops homework, then ends by itself', async () => {
  const { call, later } = household();
  await call('sendCommand', { childId: 'child-juniper', deviceId: null, expiresAt: '2026-12-22T17:00:00Z', body: { type: 'lock', until: '2026-12-22T17:00:00Z', note: null } });
  expect((await look(call, 'child-juniper')).presence.kind).toBe('on');
  later(3);
  expect((await look(call, 'child-juniper')).presence.kind).toBe('paused');
  later(18 * 60);
  expect((await look(call, 'child-juniper')).presence.kind).toBe('on');
});
test('silence is shown as silence', async () => {
  const { fake, call, later } = household();
  fake.silence('child-rowan', true);
  later(120);
  expect((await look(call, 'child-rowan')).presence).toEqual({ kind: 'silent', since: '2026-12-22T16:42:00.000Z' });
});
test('the day joins up and never mentions a help site', async () => {
  const { call } = household();
  const day = await call('day', { childId: 'child-juniper', localDate: '2026-12-22' });
  const list = visits(day);
  expect(list[0]).toMatchObject({ host: 'docs.google.com', category: 'homework' });
  expect(list.reduce((n, v) => n + v.seconds, 0)).toBe(day.seconds.homework + day.seconds.leisure + day.seconds.always);
  for (const site of helpSites) expect(JSON.stringify(day)).not.toContain(site.domain);
});
test('what the fake cannot do, it refuses', async () => {
  const { call } = household();
  await expect(call('createEnrolmentCode', { childId: 'child-rowan' })).rejects.toMatchObject({ code: 'internal' });
  await expect(call('sendCommand', { childId: 'child-juniper', deviceId: null, expiresAt: '2026-12-22T17:00:00Z', body: { type: 'capture-now' } })).rejects.toMatchObject({ code: 'internal' });
});
