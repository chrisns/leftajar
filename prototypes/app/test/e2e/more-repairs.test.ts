import { createClient, type Call, type Overview, type Policy } from '@prototype/contract';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { createActions, type Actions } from '../../src/parent/actions.ts';
import { home } from '../../src/parent/home.ts';
import { childNow, timeGrants } from '../../src/parent/model.ts';
import { sheetView } from '../../src/parent/sheets.ts';
import { readTypedSite, siteName, siteNotes } from '../../src/parent/sites.ts';
import type { Sheet, State } from '../../src/parent/state.ts';
import { essay, game, House, juniper, rowan, unlisted } from '../support/house.ts';
import type { Laptop } from '../support/laptop.ts';

// More that went wrong once, on the real server, worker and engine.

let house: House;
beforeEach(() => { house = new House(); });
afterEach(async () => { await house.close(); });
/** A household that differs from the usual one. */
const instead = async (juniperHas: NonNullable<ConstructorParameters<typeof House>[0]>['juniper']): Promise<void> => {
  await house.close();
  house = new House({ juniper: juniperHas! });
};
const now = (): string => new Date(house.now).toISOString();
const rules = (parent: Call, childId = juniper): Promise<Policy> => parent('getPolicy', { childId });
const childOf = (overview: Overview, childId = juniper) => overview.children.find((c) => c.childId === childId)!;
const seen = async (parent: Call) => childNow(childOf(await parent('overview', {})), await rules(parent), now());
/** What the parent page holds, with a sheet open. */
async function pageState(parent: Call, sheet: Sheet | null = null): Promise<State> {
  const overview = await parent('overview', {});
  const each = async <T>(get: (childId: string) => Promise<T>): Promise<Map<string, T>> =>
    new Map(await Promise.all(overview.children.map(async (c): Promise<[string, T]> => [c.childId, await get(c.childId)])));
  return {
    overview, policies: await each((id) => rules(parent, id)), days: await each((childId) => parent('day', { childId, localDate: now().slice(0, 10) })),
    now: now(), outOfTouch: null, answering: null, sheet, notice: null, canSignOut: false,
  };
}
const words = (html: { text: string }): string => html.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const site = (typed: string) => { const read = readTypedSite(typed); if (!read.ok) throw new Error(typed); return read.part ?? read.whole; };
const freeToday = { url: unlisted, part: false, category: 'leisure', lasting: 'today' } as const;
const museum = site('museum.example');
async function addRule(parent: Call, typed: string, category: 'leisure' | 'blocked'): Promise<void> {
  const { childId, childName: _n, version: baseVersion, issuedAt: _i, ...draft } = await rules(parent);
  await parent('savePolicy', { childId, baseVersion, draft: { ...draft, rules: [...draft.rules, { id: 'extra-' + draft.rules.length, match: site(typed), category }] } });
}

describe('making a site homework after a one-off yes to free time', () => {
  test('lasts when a shorter homework yes ends first', async () => {
    const press = await house.actions();
    const laptop = await house.laptop();
    await press.allowSite({}, juniper, freeToday);
    await press.allowSite({}, juniper, { ...freeToday, category: 'homework', lasting: 'hour' });
    await press.addHomeworkSite([juniper], museum);
    await house.news();
    await laptop.visit(unlisted);
    await house.pass(80);
    expect(await laptop.left()).toBe(3600);
  });
  test('and so does part of it', async () => {
    const press = await house.actions();
    const laptop = await house.laptop();
    await press.allowSite({}, juniper, freeToday);
    await press.allowSite({}, juniper, { ...freeToday, category: 'homework', lasting: 'hour' });
    await press.addHomeworkSite([juniper], site('museum.example/volcanoes'));
    await house.news();
    await laptop.visit(unlisted);
    await house.pass(80);
    expect(await laptop.left()).toBe(3600);
  });
  test('leaves its free time parts free time, as the page says', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    await addRule(parent, 'museum.example/games', 'leisure');
    await press.allowSite({}, juniper, freeToday);
    expect(siteNotes(await rules(parent), museum, 'homework', true, now())).toEqual(['museum.example/games stays as it is: free time.']);
    await press.addHomeworkSite([juniper], museum);
    await house.news();
    await laptop.visit('https://museum.example/games/1');
    await house.pass(10);
    expect(await laptop.left()).toBe(3000);
  });
  test('stops its blocked parts again, as the page says', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    const shorts = await laptop.visit('https://www.youtube.com/shorts/1');
    await press.allowSite({}, juniper, { ...freeToday, url: 'https://youtube.com/' });
    await house.news();
    expect(laptop.screen(shorts)).toBe('open');
    expect(siteNotes(await rules(parent), site('youtube.com'), 'homework', true, now())).toContain('youtube.com/shorts goes back to: blocked.');
    await press.addHomeworkSite([juniper], site('youtube.com'));
    await house.news();
    expect(laptop.screen(shorts)).toBe('blocked');
  });
  test('made homework in part, what is inside that part stays as the yes left it, and the page says until when', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    await addRule(parent, 'museum.example/volcanoes/quiz', 'blocked');
    await press.allowSite({}, juniper, freeToday);
    const part = site('museum.example/volcanoes');
    expect(siteNotes(await rules(parent), part, 'homework', true, now()))
      .toEqual(['museum.example/volcanoes/quiz stays free time until 00:00, then blocked: a parent said yes to that today.']);
    await press.addHomeworkSite([juniper], part);
    await house.news();
    const quiz = await laptop.visit('https://museum.example/volcanoes/quiz');
    await house.pass(10);
    expect(laptop.screen(quiz)).toBe('open');
    expect(await laptop.left()).toBe(3000);
    await laptop.go(quiz, unlisted);
    await house.pass(10);
    expect(await laptop.left()).toBe(3000);
  });
  test('answered "from now on" by a button on a question, it takes over the same way', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    await addRule(parent, 'museum.example/games', 'leisure');
    await press.allowSite({}, juniper, freeToday);
    await laptop.askForSite(unlisted);
    const { id } = (await parent('overview', {})).openRequests[0]!.request;
    await press.approveSite({}, juniper, id, { ...freeToday, category: 'homework', lasting: 'always' }, null);
    await house.news();
    const tab = await laptop.visit(unlisted);
    await house.pass(10);
    expect(await laptop.left()).toBe(3600);
    await laptop.go(tab, 'https://museum.example/games/1');
    await house.pass(10);
    expect(await laptop.left()).toBe(3000);
  });
  test.each([['allowed first', true], ['allowed after', false]])('the remove sheet says what it will really be, %s', async (_name, first) => {
    const parent = await house.parent();
    const press = await house.actions();
    const steps = [() => press.allowSite({}, juniper, freeToday), () => press.addHomeworkSite([juniper], museum)];
    for (const step of first ? steps : steps.reverse()) await step();
    const sheet: Sheet = { kind: 'sites', childIds: [juniper], typed: '', part: false, removing: museum, done: null, error: null, busy: false };
    expect(words(sheetView(await pageState(parent, sheet)))).toContain(first
      ? 'Afterwards it will be: needs asking.' : 'Afterwards it will be: free time until 00:00, then needs asking.');
    await press.removeHomeworkSite([juniper], museum);
    const laptop = await house.laptop();
    expect(laptop.screen(await laptop.visit(unlisted))).toBe(first ? 'stopped' : 'open');
  });
});

describe('the other parent changed the same site a moment ago', () => {
  /** Alex's page, which still shows what it last heard. */
  async function stale(): Promise<{ alex: Actions; look: () => Promise<void> }> {
    const call = await house.parent('Alex');
    let held = await rules(call);
    return {
      alex: createActions({ call, now, policy: () => held, leftSeconds: () => 3600, pausedUntil: () => null }),
      look: async () => { held = await rules(call); },
    };
  }
  const forGood = { ...freeToday, lasting: 'always' } as const;
  test('adding homework stops to say so, and a second press goes through', async () => {
    const { alex, look } = await stale();
    await (await house.actions('Sam')).allowSite({}, juniper, forGood);
    const add = (): Promise<string> => alex.addHomeworkSite([juniper], museum);
    await expect(add()).rejects.toThrow('Someone else has just changed museum.example for Juniper. It is now: free time. Press again to replace that.');
    await look();
    expect(await add()).toBe('museum.example now counts as homework for Juniper.');
  });
  test('so do a lasting yes and an answer', async () => {
    const laptop = await house.laptop();
    await laptop.askForSite(unlisted);
    const parent = await house.parent();
    const { id } = (await parent('overview', {})).openRequests[0]!.request;
    const { alex } = await stale();
    await (await house.actions('Sam')).addHomeworkSite([juniper], museum);
    await expect(alex.allowSite({}, juniper, forGood)).rejects.toThrow('Someone else has just changed museum.example');
    await expect(alex.approveSite({}, juniper, id, forGood, null)).rejects.toThrow('Someone else has just changed museum.example');
    expect((await rules(parent)).rules.find((r) => siteName(r.match) === 'museum.example')?.category).toBe('homework');
  });
  test('other changes, the same change, and our own save with its reply lost are no clash', async () => {
    const { alex } = await stale();
    const sam = await house.actions('Sam');
    await sam.giveTime({}, juniper, 15);
    await sam.addHomeworkSite([juniper], site('zoo.example'));
    await alex.addHomeworkSite([juniper], museum);
    const { version } = await rules(await house.parent());
    await alex.addHomeworkSite([juniper], museum);
    expect((await rules(await house.parent())).version).toBe(version);
  });
});

describe('pauses', () => {
  const lock = (parent: Call, minutes: number | null) => parent('sendCommand', {
    childId: juniper, deviceId: null, expiresAt: new Date(house.now + 7 * 86_400_000).toISOString(),
    body: { type: 'lock', until: minutes === null ? null : new Date(house.now + minutes * 60_000).toISOString(), note: null },
  });
  test('one that ended while the laptop slept is over on the page too', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    await laptop.visit(game);
    await press.pause([juniper], 15, null);
    await house.pass(1);
    laptop.link = 'down';
    house.now += 5 * 60_000;
    expect((await seen(parent)).pause).toMatchObject({ doing: 'paused' });
    house.now += 3 * 3_600_000;
    expect(await seen(parent)).toMatchObject({ pause: null, presence: { kind: 'silent' } });
    const page = home(await pageState(parent)).text;
    expect(page).toContain('aria-label="Pause Juniper"');
    expect(page).not.toContain('aria-label="Unpause Juniper"');
  });
  test('one without an end is still in force on a laptop that sleeps', async () => {
    const parent = await house.parent();
    const laptop = await house.laptop();
    await laptop.visit(game);
    await lock(parent, null);
    await house.pass(1);
    laptop.link = 'down';
    house.now += 3 * 3_600_000;
    expect((await seen(parent)).pause).toEqual({ doing: 'paused', until: null });
  });
  test('more time during a pause starts when the pause ends', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    house.now = Date.parse('2026-12-08T19:40:00Z');
    await house.news();
    const play = await laptop.visit(game);
    await laptop.askForTime(15);
    await press.pause([juniper], 30, null);
    await house.pass(1);
    const { id } = (await parent('overview', {})).openRequests[0]!.request;
    expect(words(home(await pageState(parent)))).toContain('Free time stays open until 20:25, past the plan.');
    await press.approveTime({}, juniper, id, 15, null);
    await house.news();
    let open = 0;
    for (let i = 0; i < 60; i += 1) { await house.pass(1); if (laptop.screen(play) === 'open') open += 1; }
    expect(open).toBeGreaterThanOrEqual(14);
    expect(open).toBeLessThanOrEqual(15);
  });
  test('a question answered during a pause without an end can end the pause, and says what happens if it does not', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    house.now = Date.parse('2026-12-08T19:40:00Z');
    await house.news();
    const play = await laptop.visit(game);
    await laptop.askForTime(15);
    await press.pause([juniper], null, null);
    await house.pass(1);
    const { request } = (await parent('overview', {})).openRequests[0]!;
    expect(home(await pageState(parent)).text).not.toContain('data-do="quick-time"'); // too much hangs on it for one tap
    const sheet: Sheet = { kind: 'answer', childId: juniper, request, url: null, saying: 'yes', note: '', minutes: 15, category: 'homework', lasting: 'today', part: false, unpause: true, error: null, busy: false };
    expect(words(sheetView(await pageState(parent, sheet)))).toContain('Juniper is paused. End the pause as well.');
    expect(words(sheetView(await pageState(parent, { ...sheet, unpause: false })))).toContain('The clock runs during the pause, so some of this may be lost.');
    await press.approveTime({}, juniper, request.id, 15, null, true);
    await house.pass(5);
    await laptop.go(play, game);
    expect(laptop.screen(play)).toBe('open');
  });
  test('pressed again after a lost reply, it is not sent twice and lasts no longer', async () => {
    const parent = await house.parent();
    const laptop = await house.laptop();
    const tab = await laptop.visit(essay);
    const policy = await rules(parent);
    let state: 'up' | 'down' | 'replies-lost' = 'replies-lost';
    const line = (async (name: 'overview', input: Record<string, never>, signal?: AbortSignal) => {
      if (state === 'down') throw new TypeError('Failed to fetch');
      const answer = await parent(name, input, signal);
      if (state === 'replies-lost') throw new TypeError('Failed to fetch');
      return answer;
    }) as Call;
    const press = createActions({ call: line, now, policy: () => policy, leftSeconds: () => 3600, pausedUntil: () => null });
    const sheet = {};
    await expect(press.pause([juniper], 30, 'Tea', sheet)).rejects.toThrow('Failed to fetch');
    state = 'up';
    await house.pass(10);
    expect(await press.pause([juniper], 30, 'Tea', sheet)).toBe('Pause sent to Juniper.');
    await house.pass(19);
    expect(laptop.screen(tab)).toBe('locked');
    await house.pass(2);
    expect(laptop.screen(tab)).toBe('open');
    expect(laptop.chrome.notes.filter((n) => n.includes('A parent has paused'))).toHaveLength(1);
    // One that never arrived begins at the second press.
    const later = {};
    state = 'down';
    await expect(press.pause([juniper], 30, null, later)).rejects.toThrow('Failed to fetch');
    state = 'up';
    await house.pass(10);
    await press.pause([juniper], 30, null, later);
    await house.pass(29);
    expect(laptop.screen(tab)).toBe('locked');
  });
  test('the record of a laptop that was wiped does not hide what the real one says', async () => {
    const parent = await house.parent();
    const wiped = await house.laptop(juniper, 'Old');
    await house.pass(1);
    wiped.link = 'down';
    const laptop = await house.laptop(juniper, 'New');
    await laptop.visit(essay);
    await house.pass(1);
    await lock(parent, null);
    await house.pass(5);
    expect(await seen(parent)).toMatchObject({ presence: { kind: 'paused' }, pause: { doing: 'paused' }, behind: [], waitingFor: [{ name: 'Old' }] });
    expect(words(home(await pageState(parent)))).toMatch(/Old, last seen \d min ago, has not had the latest change. It will if it comes back./);
    await (await house.actions()).unpause(juniper);
    await (await house.actions()).addHomeworkSite([juniper], museum);
    await house.pass(5);
    expect(await seen(parent)).toMatchObject({ pause: null, behind: [], waitingFor: [{ name: 'Old' }] });
    house.now += 5 * 86_400_000;
    await house.pass(1);
    expect(await seen(parent)).toMatchObject({ pause: null, behind: [], waitingFor: [], lost: [{ name: 'Old' }] });
    laptop.link = 'down';
    house.now += 3_600_000;
    expect(await seen(parent)).toMatchObject({ pause: null, behind: [] }); // both quiet: the last one heard from is the one to believe
  });
  test('the only laptop, asleep, is still waited for', async () => {
    const parent = await house.parent();
    const laptop = await house.laptop();
    await laptop.visit(essay);
    await house.pass(1);
    laptop.link = 'down';
    house.now += 3_600_000;
    await lock(parent, 30);
    expect(await seen(parent)).toMatchObject({ pause: { doing: 'pausing' }, waitingFor: [] });
  });
});

describe('the clock was wrong and has been put right', () => {
  test('homework is not left redirected to the block page', async () => {
    const laptop = await house.laptop(rowan);
    await laptop.visit(essay);
    laptop.link = 'down';
    laptop.clockErrorMs = 3 * 3_600_000;
    await house.pass(1);
    laptop.clockErrorMs = 0;
    laptop.link = 'up';
    await house.pass(2);
    expect(laptop.screen(await laptop.visit(essay))).toBe('open');
  });
  test('regular pictures carry on', async () => {
    await instead({ screenshots: { mode: 'interval', everyMinutes: 5, neverCapture: [] } });
    const laptop = await house.laptop();
    takesPictures(laptop);
    await laptop.visit(essay);
    await house.pass(10);
    laptop.link = 'down';
    laptop.clockErrorMs = 20 * 86_400_000;
    await house.pass(1);
    laptop.clockErrorMs = 0;
    laptop.link = 'up';
    await house.pass(1);
    const before = laptop.chrome.captures;
    await house.pass(60);
    expect(laptop.chrome.captures - before).toBeGreaterThanOrEqual(11);
    expect(laptop.chrome.captures - before).toBeLessThanOrEqual(13);
  });
});
/** The usual pretend picture is not a real one, and the real server looks. */
function takesPictures(laptop: Laptop): void {
  laptop.chrome.api.tabs.captureVisibleTab = async () => { laptop.chrome.captures += 1; return 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 1]).toString('base64'); };
}

test('a pause does not wait for a backlog of pictures', async () => {
  await instead({ screenshots: { mode: 'interval', everyMinutes: 5, neverCapture: [] } });
  const parent = await house.parent();
  const laptop = await house.laptop();
  takesPictures(laptop);
  const tab = await laptop.visit(essay);
  laptop.link = 'down';
  await house.pass(95);
  const waiting = laptop.saved<unknown[]>('pictures').length;
  expect(waiting).toBeGreaterThanOrEqual(19);
  laptop.link = 'up';
  let uploads = 0;
  let lockedAfter: number | null = null;
  laptop.during = async (route) => {
    if (route !== 'uploadScreenshot') return;
    uploads += 1;
    if (uploads === 1) await parent('sendCommand', { childId: juniper, deviceId: null, expiresAt: new Date(house.now + 3_600_000).toISOString(), body: { type: 'lock', until: null, note: null } });
    house.now += 20_000;
    laptop.inside(() => { laptop.chrome.events.onAlarm.emit({ name: 'tick' }); });
    for (let i = 0; i < 40; i += 1) await new Promise((r) => { setImmediate(r); });
    if (lockedAfter === null && laptop.screen(tab) === 'locked') lockedAfter = uploads;
  };
  await laptop.tick();
  expect(lockedAfter).toBeLessThanOrEqual(3);
  expect(uploads).toBeGreaterThanOrEqual(waiting); // the clock moves on meanwhile, so another may be taken
  expect(laptop.saved('pictures')).toEqual([]);
});

test('a server put back from a backup, then changed, gets its rules to a laptop that has others under the same number', async () => {
  const parent = await house.parent();
  const laptop = await house.laptop();
  const save = async (leisureMinutes: number): Promise<number> => {
    const { childId, childName: _n, version: baseVersion, issuedAt: _i, ...draft } = await rules(parent);
    return (await parent('savePolicy', { childId, baseVersion, draft: { ...draft, plans: { ...draft.plans, school: { ...draft.plans['school']!, leisureMinutes } } } })).version;
  };
  const restore = await house.backUp();
  house.now += 60_000;
  expect(await save(120)).toBe(2);
  await house.news();
  expect(await laptop.left()).toBe(7200);
  laptop.link = 'down';
  await restore();
  house.now += 3_600_000;
  laptop.link = 'up';
  await house.news();
  expect((await seen(parent)).behind).toEqual(['Laptop']); // it has rules this server never made
  expect(await save(0)).toBe(2);
  await house.pass(1);
  expect(await laptop.left()).toBe(0);
  expect(laptop.screen(await laptop.visit(game))).toBe('stopped'); // Chrome's own rules too
  expect((await seen(parent)).behind).toEqual([]);
});

test.each(['declined', 'approved'] as const)('an answer (%s) that comes too late still answers the question', async (outcome) => {
  await instead({ retentionDays: 30 });
  const parent = await house.parent();
  const laptop = await house.laptop();
  await laptop.askForTime(15);
  laptop.link = 'down';
  const { id } = (await parent('overview', {})).openRequests[0]!.request;
  const grants = outcome === 'approved' ? timeGrants(await rules(parent), now(), 3600, 15) : [];
  await parent('decide', { requestId: id, outcome, note: 'Sorry', grants, addRule: null });
  house.now += 8 * 86_400_000;
  laptop.link = 'up';
  await house.pass(2);
  expect((await laptop.view()).asks).toMatchObject([{ decision: { outcome } }]);
  expect(await laptop.left()).toBe(3600);
  expect(laptop.chrome.notes.at(-1)).toBe(`Alex said ${outcome === 'approved' ? 'yes' : 'not this time'}, but this laptop was away too long to hear it. You can ask again. Sorry`);
  await laptop.askForTime(15);
  expect((await parent('overview', {})).openRequests).toHaveLength(1);
});

test('a question whose card cannot be drawn does not take the page with it, and can be refused', async () => {
  const parent = await house.parent();
  await house.laptop();
  const state = await pageState(parent);
  state.overview!.openRequests.push({ childId: juniper, deviceId: 'd', request: { id: 'bad', kind: 'time', createdAt: 'not a date', minutes: 15, reason: null } });
  const page = home(state);
  expect(page.text).toContain('aria-label="Pause Juniper"');
  expect(words(page)).toContain('Juniper has asked something this page cannot show.');
  expect(page.text).toContain('data-do="refuse" data-id="bad"');
});
test('a question said to be from the year 1 is dated when it arrived', async () => {
  const parent = await house.parent();
  const { code } = await parent('createEnrolmentCode', { childId: juniper });
  const { token } = await createClient({ origin: 'https://home.test', token: null, fetch: house.fetch })('enrol', { code, deviceName: 'Forged', extensionVersion: '1' });
  const device = createClient({ origin: 'https://home.test', token, fetch: house.fetch });
  for (const [id, createdAt] of [['old', '0001-01-01T00:00:00Z'], ['new', '9999-01-01T00:00:00Z']] as const) await device('askParent', { id, kind: 'time', createdAt, minutes: 15, reason: null });
  expect((await parent('overview', {})).openRequests.map((r) => r.request.createdAt)).toEqual([now(), now()]);
  expect(words(home(await pageState(parent)))).toContain('15 more minutes just now');
});

test('the harness reports a server that refuses every sync', async () => {
  const other = new House();
  const laptop = await other.laptop();
  laptop.refuse = (route) => (route === 'sync' ? Response.json({ error: { code: 'bad-request', message: 'The message is malformed' } }, { status: 400 }) : null);
  await other.pass(1);
  await expect(other.close()).rejects.toThrow('The server refused: The message is malformed');
});
