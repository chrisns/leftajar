import { appDomain, appSite, appUrl, type AppRule, type Order, type Rules } from '@leftajar/contract';
import { createClient } from '@leftajar/contract';
import { expect, test, vi } from 'vitest';
import { code } from './fake-guard.ts';
import { cloudgame, homework, juniper, Laptop, leaving, start, told } from './laptop.ts';
import type { Data } from '../../src/enforce/state.ts';

const [chess, sums, drawing, shut] = ['com.example.chess', 'com.example.sums', 'com.example.drawing', 'com.example.shut'];
const settings = 'com.android.settings';
const names = [[chess, 'Chess'], [sums, 'Sums'], [drawing, 'Drawing'], [shut, 'Shut'], [settings, 'Settings']].map(([app, name]) => ({ app: app!, name: name! }));
const rule = (app: string, kind: AppRule['kind'], minutes: number | null = null): AppRule => ({ app, name: names.find((n) => n.app === app)!.name, kind, minutes });
const rules = (...more: AppRule[]): Rules => ({ ...juniper, unlistedAfter: 'uses-fun', apps: [rule(chess, 'just-play'), rule(sums, 'school'), rule(shut, 'closed'), ...more].filter((a, i, all) => all.findLastIndex((b) => b.app === a.app) === i) });
const at = (minutes: number): string => new Date(start + minutes * 60_000).toISOString();
const order = (what: Order['what'], id = 'order-1'): Order => ({ id, by: 'Alex', at: at(0), what });
/** Messages go through the browser's own cryptography, which takes real moments. */
const settle = async (laptop: Laptop): Promise<void> => { for (let i = 0; i < 12; i += 1) { await new Promise((r) => { setTimeout(r, 1); }); await laptop.enforcer.settled(); } };
async function withGuard(saved: Partial<Data> = {}, open: string[] = []): Promise<Laptop> {
  const laptop = new Laptop({ rules: [rules()], guardKey: code, ...saved });
  laptop.guard.state = { ...laptop.guard.state, apps: names, open };
  await laptop.boot();
  await settle(laptop);
  return laptop;
}
/** Each minute by itself, as the guard speaks several times in one. */
async function pass(laptop: Laptop, minutes: number): Promise<void> {
  for (let i = 0; i < minutes * 2; i += 1) { await laptop.pass(30); if (laptop.guard.running) laptop.guard.show({}); await settle(laptop); }
}
const covers = (laptop: Laptop): Record<string, string | null> => Object.fromEntries(names.map(({ app, name }) => [name, laptop.guard.cover(app)]));

test('each app is as its parents said, and one on no list is as a site on no list', async () => {
  const laptop = await withGuard();
  expect(covers(laptop)).toEqual({ Chess: null, Sums: null, Drawing: null, Shut: 'Shut is closed', Settings: 'Settings needs a yes first' });
  expect(laptop.guard.cover('com.example.new')).toBe('Not heard');
});
test('fun in an app is the same fun as in Chrome, and a second in both is counted once', async () => {
  const laptop = await withGuard({}, [chess]);
  await pass(laptop, 5);
  expect(laptop.counted).toEqual({ fun: 300 });
  laptop.chrome.open(cloudgame);
  await pass(laptop, 5);
  expect(laptop.counted).toEqual({ fun: 600 });
  expect(laptop.saved.appUse).toEqual([{ day: '2026-12-08', app: chess, seconds: 600 }]);
});
test('homework in an app, one behind that is silent, nobody there, and a sound with nobody there', async () => {
  const laptop = await withGuard({}, [sums]);
  await pass(laptop, 2);
  expect(laptop.counted).toEqual({ school: 120 });
  laptop.guard.show({ open: [] });
  await settle(laptop);
  await pass(laptop, 2);
  expect(laptop.counted).toEqual({ school: 120 });
  laptop.chrome.idle = 'idle';
  laptop.guard.show({ open: [chess] });
  await settle(laptop);
  await pass(laptop, 2);
  expect(laptop.counted).toEqual({ school: 120 });
  laptop.guard.show({ open: [], sounding: chess });
  await settle(laptop);
  await pass(laptop, 2);
  expect(laptop.counted).toEqual({ school: 120, fun: 120 });
});
test('a film with no sound counts with nobody touching anything, and not once the screen is off', async () => {
  const laptop = await withGuard({}, [chess]);
  laptop.chrome.idle = 'idle';
  laptop.guard.show({ using: [chess] });
  await settle(laptop);
  await pass(laptop, 30);
  expect(laptop.counted).toEqual({ fun: 1800 });
  laptop.guard.show({ using: [] });
  await settle(laptop);
  await pass(laptop, 5);
  expect(laptop.counted).toEqual({ fun: 1800 });
});
test('a paused app left open behind homework in Chrome costs no fun, and one that is heard does', async () => {
  const laptop = await withGuard({}, [chess]);
  laptop.guard.show({ using: [chess] });
  laptop.chrome.open(homework);
  await settle(laptop);
  await pass(laptop, 10);
  expect(laptop.counted).toEqual({ school: 600 });
  laptop.guard.show({ sounding: chess });
  await settle(laptop);
  await pass(laptop, 5);
  expect(laptop.counted).toEqual({ school: 600, fun: 300 });
  laptop.guard.show({ sounding: null });
  for (const w of laptop.chrome.windows) w.focused = false;
  await settle(laptop);
  await pass(laptop, 5);
  expect(laptop.counted).toEqual({ school: 600, fun: 600 });
});
test('when fun is used up it is covered to the second with us dead, and homework stays', async () => {
  const laptop = await withGuard({ used: leaving(1) }, [chess]);
  expect(laptop.guard.cover(chess)).toBeNull();
  laptop.chrome.killWorker();
  laptop.time += 59_000;
  expect(laptop.guard.cover(chess)).toBeNull();
  laptop.time += 2000;
  expect([laptop.guard.cover(chess), laptop.guard.cover(sums)]).toEqual(["Today's fun time is used up", null]);
});
test('with us dead and minutes left, fun goes on for no more than a minute and a half', async () => {
  const laptop = await withGuard({}, [chess]);
  laptop.chrome.killWorker();
  laptop.time += 89_000;
  expect(laptop.guard.cover(chess)).toBeNull();
  laptop.time += 2000;
  expect([laptop.guard.cover(chess), laptop.guard.cover(sums)]).toEqual(['Not heard', null]);
});
test('bedtime, and a stop that a parent pressed', async () => {
  const laptop = await withGuard({}, [chess]);
  laptop.time = Date.parse('2026-12-08T19:00:10Z');
  await laptop.pass(0);
  await settle(laptop);
  expect([laptop.guard.cover(chess), laptop.guard.cover(sums)]).toEqual(['Fun is closed now', null]);
  const stopped = await withGuard({ orders: [order({ kind: 'stop-fun', from: at(0), to: at(60) })] }, [chess]);
  expect([stopped.guard.cover(chess), stopped.guard.cover(sums)]).toEqual(['A grown-up has stopped fun for now', null]);
});
test('a laptop that shuts at night shuts homework apps too, by itself', async () => {
  const night = { funCloses: '19:00', laptopCloses: '20:00' };
  const laptop = await withGuard({ rules: [{ ...rules(), nights: { beforeSchool: night, other: night } }] }, [sums]);
  laptop.chrome.killWorker();
  laptop.time = Date.parse('2026-12-08T19:59:00Z');
  expect(laptop.guard.cover(sums)).toBeNull();
  laptop.time = Date.parse('2026-12-08T20:00:01Z');
  expect(laptop.guard.cover(sums)).toBe('The laptop is closed for the night');
});
test('one app can have minutes of its own: warned, shut alone, and opened by a yes', async () => {
  const laptop = await withGuard({ rules: [rules(rule(chess, 'just-play', 15))] }, [chess]);
  await pass(laptop, 6);
  expect(laptop.guard.said.map((s) => s.text)).toEqual(['About 10 min left of this one today. Find a place to stop.']);
  await pass(laptop, 9.5);
  expect([laptop.guard.cover(chess), laptop.guard.cover(drawing)]).toEqual(['That is all for Chess today', null]);
  expect(laptop.counted).toEqual({ fun: 900 });
  const opened = await withGuard({ rules: [rules(rule(chess, 'just-play', 15))], appUse: [{ day: '2026-12-08', app: chess, seconds: 900 }], orders: [order({ kind: 'open-site', site: appSite(chess), as: 'just-play', from: at(0), to: at(60) })] });
  expect(opened.guard.cover(chess)).toBeNull();
});
test('a parent can open Settings for a while', async () => {
  const laptop = await withGuard({ orders: [order({ kind: 'open-site', site: appSite(settings), as: 'neutral', from: at(0), to: at(5) })] });
  expect(laptop.guard.cover(settings)).toBeNull();
  laptop.time = start + 5 * 60_000 + 2000;
  expect(laptop.guard.cover(settings)).not.toBeNull();
});
test('warnings and news reach the child inside an app', async () => {
  const laptop = await withGuard({ used: leaving(11), news: [{ id: 'order-order-1', at: start, text: 'x', said: false }], orders: [order({ kind: 'give', day: '2026-12-08', minutes: 1 })] }, [chess]);
  expect(laptop.guard.said.map((s) => s.text)).toEqual(['Alex gave you 1 more minutes of fun.']);
  expect(laptop.saved.news[0]!.said).toBe(true);
  await pass(laptop, 2.5);
  expect(laptop.guard.said.at(-1)!.text).toContain('of fun left today. Find a place to stop.');
});
test('a question from the cover is kept for home, with the name of the app', async () => {
  const laptop = await withGuard({}, [shut]);
  laptop.guard.ask('site', shut);
  await settle(laptop);
  expect(laptop.saved.asks).toMatchObject([{ ask: { kind: 'site', url: appUrl(shut), title: 'Shut' }, unsent: true }]);
  expect(laptop.guard.said.at(-1)!.text).toContain('Saved for your grown-ups');
  laptop.guard.ask('site', shut);
  await settle(laptop);
  expect(laptop.saved.asks).toHaveLength(1);
  expect(laptop.guard.said.at(-1)!.text).toContain('You have asked already');
});
test('the guard gone: fun in Chrome shuts after three minutes in use, homework never, and it all comes back with it', async () => {
  const laptop = await withGuard();
  const [game, document] = [laptop.chrome.open(cloudgame), laptop.chrome.open(homework, {}, { left: 683, width: 683 })];
  laptop.guard.stop();
  await pass(laptop, 2);
  expect(told(game)!.cover).toBeNull();
  await pass(laptop, 2);
  expect([told(game)!.cover!.title, told(document)?.cover ?? null]).toEqual(['The app guard has stopped', null]);
  laptop.guard.running = true;
  await pass(laptop, 1);
  expect(told(game)!.cover).toBeNull();
});
test('a permission taken away is the same as gone, and a laptop that never had a guard loses nothing', async () => {
  const laptop = await withGuard();
  const game = laptop.chrome.open(cloudgame);
  laptop.guard.show({ covers: false });
  await settle(laptop);
  await pass(laptop, 4);
  expect(told(game)!.cover!.title).toBe('The app guard has stopped');
  const without = new Laptop({ rules: [rules()] });
  const other = without.chrome.open(cloudgame);
  await without.boot();
  await pass(without, 6);
  expect([told(other)!.cover, without.guard.lines]).toEqual([null, 0]);
});
test('something else in the place of the guard is not believed, and learns nothing', async () => {
  const laptop = new Laptop({ rules: [rules()], guardKey: code });
  laptop.guard.key = 'ZZZZZZZZZZZZZZZZ';
  laptop.guard.state = { ...laptop.guard.state, apps: names, open: [chess] };
  await laptop.boot();
  await settle(laptop);
  await pass(laptop, 1);
  expect([laptop.guard.raw, laptop.saved.guardApps ?? [], laptop.counted]).toEqual([[], [], {}]);
});
test('joined with the code on its screen, and only if the guard has the same', async () => {
  const laptop = new Laptop({ rules: [rules()] });
  laptop.guard.state = { ...laptop.guard.state, apps: names };
  await laptop.boot();
  const join = async (typed: string): Promise<unknown> => { const reply = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'guard', code: typed } }); await settle(laptop); return reply; };
  expect(await join('ABCD')).toMatchObject({ ok: false });
  expect(await join('ZZZZ-ZZZZ-ZZZZ-ZZZZ')).toMatchObject({ ok: false });
  expect(laptop.saved.guardKey ?? null).toBeNull();
  expect(await join('abcd-efgh-jklm-npqr')).toMatchObject({ ok: true });
  expect(laptop.saved.guardKey).toBe(code);
  expect(laptop.guard.cover(chess)).toBeNull();
});
test('a parent turns the guard off for good: fun in Chrome opens again, and home is told once', async () => {
  const sent: unknown[] = [];
  const laptop = new Laptop({ rules: [rules()], guardKey: code, deviceId: 'laptop-1', guardAway: 10 * 60_000, guardApps: names });
  laptop.guard.key = 'ZZZZZZZZZZZZZZZZ'; // Android is off, so nothing answers to our code
  laptop.line = async () => ({ deviceId: 'laptop-1', call: createClient({ origin: 'https://home.example', token: 'x'.repeat(40), fetch: async (request: Request) => {
    const name = new URL(request.url).pathname.split('/').at(-1)!;
    if (name === 'sendApps') { sent.push(await request.json()); return Response.json({}); }
    return Response.json(name === 'checkIn' ? { serverTime: new Date(laptop.time).toISOString(), rulesVersion: 1, orders: [], used: [], askAnswers: [] } : { used: [] });
  } }) });
  const game = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await settle(laptop);
  expect(told(game)!.cover).not.toBeNull();
  laptop.guardAddress = 'off';
  await pass(laptop, 2);
  expect([laptop.saved.guardKey, laptop.saved.guardApps, told(game)!.cover]).toEqual([null, [], null]);
  expect(sent.filter((s) => (s as { guard: string }).guard === 'off')).toEqual([{ guard: 'off', version: null, apps: [], used: [] }]);
});
test('with no rules nothing is covered, and with rules nobody can read only fun is not open', async () => {
  const open = await withGuard({ rules: [] });
  expect(covers(open)).toEqual({ Chess: null, Sums: null, Drawing: null, Shut: null, Settings: null });
  const broken = await withGuard({ rules: [{ nonsense: true } as unknown as Rules] });
  expect(broken.guard.cover(chess)).toBe('Leftajar has gone wrong');
});
test('home hears of the apps when they change, and an older home stops nothing', async () => {
  const sent: unknown[] = [];
  const answer = async (request: Request): Promise<Response> => {
    const name = new URL(request.url).pathname.split('/').at(-1)!;
    if (name === 'sendApps') { sent.push(await request.json()); return Response.json({ error: { code: 'not-found', message: 'No such call' } }, { status: 404 }); }
    if (name === 'checkIn') return Response.json({ serverTime: new Date(laptop.time).toISOString(), rulesVersion: 1, orders: [], used: [], askAnswers: [] });
    return Response.json({ used: [] });
  };
  const laptop = new Laptop({ rules: [rules()], guardKey: code, deviceId: 'laptop-1' });
  laptop.guard.state = { ...laptop.guard.state, apps: names };
  laptop.line = async () => ({ deviceId: 'laptop-1', call: createClient({ origin: 'https://home.example', token: 'x'.repeat(40), fetch: answer }) });
  await laptop.boot();
  await settle(laptop);
  await pass(laptop, 3);
  expect(sent.at(-1)).toEqual({ guard: 'on', version: '1', apps: names, used: [] });
  const before = sent.length;
  await pass(laptop, 3);
  expect(sent.length).toBe(before);
  expect(laptop.saved.toAnswer).toEqual([]);
  expect(vi.isMockFunction(fetch)).toBe(false);
});
test('the address of an app is never shown to a child', async () => {
  const laptop = await withGuard({ news: [{ id: 'order-order-1', at: start, text: 'x', said: false }], orders: [order({ kind: 'open-site', site: appSite(drawing), as: 'just-play', from: at(0), to: at(60) })] }, [chess]);
  const all = JSON.stringify([laptop.guard.said, laptop.guard.told]);
  expect(all).toContain('Drawing');
  expect(all).not.toContain(appDomain(drawing));
});
test('VLC is pictured once the child has been told, and no other app ever is', async () => {
  const vlc = 'org.videolan.vlc';
  const laptop = await withGuard({}, [vlc]);
  expect(await laptop.enforcer.appPicture()).toBeNull(); // not turned on in Android
  laptop.guard.show({ pictures: true });
  expect(laptop.guard.said.some((s) => s.text.includes('pictures of VLC'))).toBe(false);
  expect(await laptop.enforcer.appPicture()).toBeNull(); // nobody has been told
  await settle(laptop);
  await pass(laptop, 1);
  expect(laptop.guard.said.filter((s) => s.text.includes('pictures of VLC'))).toHaveLength(1);
  expect(await laptop.enforcer.appPicture()).toMatchObject({ page: { url: appUrl(vlc) } });
  laptop.guard.jpeg = null;
  expect(await laptop.enforcer.appPicture()).toBeNull();
  laptop.guard.show({ open: [chess] });
  await settle(laptop);
  expect(await laptop.enforcer.appPicture()).toBeNull();
});
test('a child watching a film in an app touches nothing, and is told all the same', async () => {
  const laptop = await withGuard({}, ['org.videolan.vlc']);
  laptop.chrome.idle = 'idle';
  laptop.guard.show({ pictures: true });
  await settle(laptop);
  await pass(laptop, 1);
  expect(laptop.guard.said.filter((s) => s.text.includes('pictures of VLC'))).toHaveLength(0);
  laptop.guard.show({ sounding: 'org.videolan.vlc' });
  await settle(laptop);
  await pass(laptop, 1);
  expect(laptop.guard.said.filter((s) => s.text.includes('pictures of VLC'))).toHaveLength(1);
});
test('with no limits saved yet, the child is told that VLC is pictured, and then it is', async () => {
  const vlc = 'org.videolan.vlc';
  const laptop = await withGuard({ rules: [] }, [vlc]);
  laptop.guard.show({ pictures: true });
  await settle(laptop);
  await pass(laptop, 1);
  expect(laptop.guard.said.filter((s) => s.text.includes('pictures of VLC'))).toHaveLength(1);
  expect(await laptop.enforcer.appPicture()).toMatchObject({ page: { url: appUrl(vlc) } });
  expect(laptop.counted).toEqual({});
});
