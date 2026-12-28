import { createClient, siteMatches, type Call, type Overview, type Policy } from '@prototype/contract';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { createActions } from '../../src/parent/actions.ts';
import { createFake } from '../../src/parent/fake.ts';
import { home } from '../../src/parent/home.ts';
import { childNow, pauseEnd } from '../../src/parent/model.ts';
import { sheetView } from '../../src/parent/sheets.ts';
import type { Scope } from '../../src/parent/plan.ts';
import type { State, WeekSheet } from '../../src/parent/state.ts';
import { readTypedSite } from '../../src/parent/sites.ts';
import { essay, game, House, juniper, rowan, unlisted } from '../support/house.ts';
import { homeOrigin } from '../support/laptop.ts';

// What a second reading of the code found, on the real server, worker and engine.

let house: House;
beforeEach(() => { house = new House(); });
afterEach(async () => { await house.close(); });
const now = (): string => new Date(house.now).toISOString();
const childOf = (overview: Overview, childId = juniper) => overview.children.find((c) => c.childId === childId)!;
const seen = async (parent: Call) => childNow(childOf(await parent('overview', {})), await parent('getPolicy', { childId: juniper }), now());
const words = (html: { text: string }): string => html.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
async function pageState(parent: Call, sheet: State['sheet'] = null): Promise<State> {
  const overview = await parent('overview', {});
  const policies = new Map<string, Policy>();
  const days: State['days'] = new Map();
  for (const { childId } of overview.children) {
    policies.set(childId, await parent('getPolicy', { childId }));
    days.set(childId, await parent('day', { childId, localDate: now().slice(0, 10) }));
  }
  return { overview, policies, days, now: now(), outOfTouch: null, answering: null, sheet, notice: null, canSignOut: false };
}

describe('a pause with an end, over one without', () => {
  test('a laptop that was away for all of it comes back open, and is not told that it is paused', async () => {
    const [press, parent] = [await house.actions(), await house.parent()];
    const laptop = await house.laptop();
    const tab = await laptop.visit(essay);
    await press.pause([juniper], null, null);
    await house.news();
    expect(laptop.screen(tab)).toBe('locked');
    laptop.link = 'down';
    await house.pass(5);
    await press.pause([juniper], 30, null);
    await house.pass(40);
    expect((await seen(parent)).pause).toBeNull();
    laptop.chrome.notes.length = 0;
    laptop.link = 'up';
    await house.pass(1);
    expect(laptop.screen(tab)).toBe('open');
    expect(laptop.chrome.notes.join()).toContain('no longer paused');
    expect(laptop.chrome.notes.join()).not.toContain('has paused');
    expect((await seen(parent)).pause).toBeNull();
  });
  test('a laptop back in time is paused for what is left', async () => {
    const press = await house.actions();
    const laptop = await house.laptop();
    const tab = await laptop.visit(essay);
    laptop.link = 'down';
    await press.pause([juniper], 30, null);
    await house.pass(20);
    laptop.link = 'up';
    await house.pass(1);
    expect(laptop.screen(tab)).toBe('locked');
    await house.pass(10);
    expect(laptop.screen(tab)).toBe('open');
  });
  test('one that never arrived in time says nothing when it does', async () => {
    const press = await house.actions();
    const laptop = await house.laptop();
    const tab = await laptop.visit(essay);
    laptop.link = 'down';
    await press.pause([juniper], 30, null);
    await house.pass(40);
    laptop.chrome.notes.length = 0;
    laptop.link = 'up';
    await house.pass(1);
    expect([laptop.screen(tab), laptop.chrome.notes]).toEqual(['open', []]);
  });
});

describe('a press repeated after its reply was lost', () => {
  /** Alex's page. The last command of the first press arrives, and its reply does not. */
  async function alex() {
    const { token } = await (await house.fetch(new Request(homeOrigin + '/auth/finish', { method: 'POST', body: JSON.stringify({ parent: 'Alex', secret: house.secret }) }))).json() as { token: string };
    const line = { losing: '' };
    const call = createClient({ origin: homeOrigin, token, fetch: async (request) => {
      const body = await request.clone().text();
      const answer = await house.fetch(request);
      if (line.losing && body.includes(line.losing)) { line.losing = ''; throw new TypeError('Failed to fetch'); }
      return answer;
    } });
    const page = { policy: await call('getPolicy', { childId: juniper }), until: null as number | null };
    const press = createActions({ call, now, policy: () => page.policy, leftSeconds: () => 3600, pausedUntil: () => page.until });
    const look = async (): Promise<void> => { page.policy = await call('getPolicy', { childId: juniper }); page.until = pauseEnd((await seen(call)).pause); };
    return { call, press, look, line };
  }
  test.each(['given', 'asked for'] as const)('more time %s, with an unpause, leaves the other parent\'s newer pause alone', async (how) => {
    const { call, press, look, line } = await alex();
    const sam = await house.actions('Sam');
    const laptop = await house.laptop();
    const tab = await laptop.visit(essay);
    await sam.pause([juniper], null, null);
    if (how === 'asked for') await laptop.askForTime(15);
    await house.news();
    const id = (await call('overview', {})).openRequests[0]?.request.id;
    const owner = {};
    const go = (): Promise<string> => (how === 'given' ? press.giveTime(owner, juniper, 15, true) : press.approveTime(owner, juniper, id!, 15, null, true));
    await look();
    line.losing = '"unlock"';
    await expect(go()).rejects.toThrow('Failed to fetch');
    await house.news();
    expect(laptop.screen(tab)).toBe('open');
    house.now += 1000;
    await sam.pause([juniper], null, 'Dinner');
    await house.news();
    house.now += 1000;
    await look();
    await go().catch((error: unknown) => { if (how === 'given') throw error; }); // a question already answered says so
    await house.news();
    expect(laptop.screen(tab)).toBe('locked');
    expect(childOf(await call('overview', {})).leisureAllowanceSeconds).toBe(75 * 60);
  });
  test('a pause leaves the other parent\'s newer unpause alone, until it would have ended', async () => {
    const { press, line } = await alex();
    const sam = await house.actions('Sam');
    const laptop = await house.laptop();
    const tab = await laptop.visit(essay);
    const owner = {};
    line.losing = '"lock"';
    await expect(press.pause([juniper], 30, null, owner)).rejects.toThrow('Failed to fetch');
    house.now += 1000;
    await sam.unpause(juniper);
    house.now += 1000;
    await press.pause([juniper], 30, null, owner);
    await house.news();
    expect(laptop.screen(tab)).toBe('open');
    await house.pass(31);
    await press.pause([juniper], 30, null, owner);
    await house.news();
    expect(laptop.screen(tab)).toBe('locked');
  });
  test('the practice page keeps the same promise', async () => {
    const fake = createFake({ startAt: '2026-12-22T16:42:00Z', realNow: () => 0 });
    const call = createClient({ origin: 'http://test.invalid', token: fake.token, fetch: fake.fetch });
    const send = (type: 'lock' | 'unlock', onceId: string) => call('sendCommand', {
      childId: juniper, deviceId: null, expiresAt: '2026-12-23T00:00:00Z', onceId, body: type === 'lock' ? { type, until: null, note: null } : { type } });
    const first = await send('unlock', 'one');
    await send('lock', 'two');
    expect(await send('unlock', 'one')).toEqual(first);
    expect(childOf(await call('overview', {})).devices[0]!.pause).toMatchObject({ until: null });
  });
});

describe('a yes that does not open the site now says so', () => {
  const answer = { url: unlisted, part: false, lasting: 'today' } as const;
  async function ask(at: string) {
    house.now = Date.parse(at);
    const [parent, press] = [await house.parent(), await house.actions()];
    const laptop = await house.laptop(rowan);
    const tab = await laptop.visit(unlisted);
    await laptop.askForSite(unlisted);
    const { id } = (await parent('overview', {})).openRequests[0]!.request;
    return { parent, press, laptop, tab, id };
  }
  test.each([
    ['homework', '2026-12-08T19:40:00Z', / But homework is closed for the rest of today, so it will not open\.$/],
    ['leisure', '2026-12-08T19:40:00Z', / But free time is closed for the rest of today, so it will not open\.$/],
    ['homework', '2026-12-08T06:10:00Z', / It opens at \d\d:\d\d, with homework\.$/],
  ] as const)('%s at %s', async (category, at, expected) => {
    const { press, laptop, tab, id } = await ask(at);
    const said = await press.approveSite({}, rowan, id, { ...answer, category }, null);
    expect(said).toMatch(/^museum\.example is allowed for Rowan today\./);
    expect(said).toMatch(expected);
    await house.news();
    await laptop.go(tab, unlisted);
    expect(laptop.screen(tab)).not.toBe('open');
  });
  test('and one that does, or is for any hour, does not', async () => {
    const { press, laptop, tab, id } = await ask('2026-12-08T17:00:00Z');
    expect(await press.approveSite({}, rowan, id, { ...answer, category: 'homework' }, null)).toBe('museum.example is allowed for Rowan today.');
    await house.news();
    await laptop.go(tab, unlisted);
    expect(laptop.screen(tab)).toBe('open');
    house.now = Date.parse('2026-12-08T19:40:00Z');
    expect(await press.allowSite({}, rowan, { ...answer, category: 'always' })).toBe('museum.example is allowed for Rowan today.');
  });
  test('free time that has run out', async () => {
    const [press, laptop] = [await house.actions(), await house.laptop()];
    await laptop.visit(game);
    await house.pass(61);
    expect(await press.allowSite({}, juniper, { ...answer, category: 'leisure' })).toBe('museum.example is allowed for Juniper today. But there is no free time left today, so give some time as well.');
  });
  test('the card says it before the press', async () => {
    const { parent } = await ask('2026-12-08T19:40:00Z');
    expect(words(home(await pageState(parent)))).toMatch(/Look at the page.{0,40}Homework closed for today\. Free time closed for today\./);
    house.now = Date.parse('2026-12-08T17:00:00Z');
    expect(words(home(await pageState(parent))).split('Homework today')[0]).not.toMatch(/closed for today/);
  });
});

describe('hours changed after "Just today"', () => {
  async function noteFor(scope: Scope, at?: string): Promise<string> {
    if (at) house.now = Date.parse(at);
    const [parent, press] = [await house.parent(), await house.actions()];
    const before = await parent('getPolicy', { childId: juniper });
    await press.setHours(juniper, before, { kind: 'date', localDate: now().slice(0, 10) }, { ...before.plans['school']!, leisureMinutes: 120 });
    const base = await parent('getPolicy', { childId: juniper });
    const sheet: WeekSheet = { kind: 'week', childId: juniper, base, scope, plan: base.plans['school']!, movedDays: [], error: null, busy: false };
    return words(sheetView(await pageState(parent, sheet)));
  }
  test.each<Scope>([{ kind: 'plan', name: 'school' }, { kind: 'weekday', day: 'tue' }])('the sheet says that today keeps its own: $kind', async (scope) => {
    expect(await noteFor(scope)).toContain('Today has its own hours. What you change here applies after that.');
  });
  test('but not on the sheet for today itself', async () => {
    expect(await noteFor({ kind: 'date', localDate: '2026-12-08' })).not.toContain('applies after');
  });
  test('inside a holiday, the holiday comes next', async () => {
    expect(await noteFor({ kind: 'plan', name: 'school' }, '2026-12-22T17:00:00Z')).toMatch(/Today has its own hours\. Then it follows &quot;.+&quot;, until \d+ \w+\. What you change here applies after that\.|Today has its own hours\. Then it follows ".+", until \d+ \w+\. What you change here applies after that\./);
    expect(await noteFor({ kind: 'plan', name: 'holiday' })).toContain('Today has its own hours. What you change here applies after that.');
  });
});

test('a site pasted with an encoded name is the same site', () => {
  const typed = readTypedSite('https://www.youtube.com/%40BadChannel/videos');
  if (!typed.ok || !typed.part) throw new Error('Not read');
  for (const path of ['@BadChannel/videos', '%40BadChannel/videos/1']) expect(siteMatches(typed.part, 'https://www.youtube.com/' + path), path).toBe(true);
});

test('"can see this list too" is true of every day the page can turn to', async () => {
  const [parent, laptop] = [await house.parent(), await house.laptop()];
  await laptop.visit(game);
  await house.pass(3);
  await laptop.visit(essay);
  await house.pass(1);
  const { retentionDays } = await parent('getPolicy', { childId: juniper });
  house.now += (retentionDays - 2) * 86_400_000;
  await house.news();
  const theirs = await parent('day', { childId: juniper, localDate: '2026-12-08' });
  expect(theirs.spans.length).toBeGreaterThan(0);
  expect(await laptop.inside(() => laptop.chrome.ask({ kind: 'my-day', daysAgo: retentionDays - 2 }))).toEqual(theirs);
});
