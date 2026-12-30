import { codesFor, stepAt, toBase32, type CodeSetting } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test } from 'vitest';
import { draftOf, openHome } from './home.ts';
import { cloudgame, homework, Laptop, said, start, told } from './laptop.ts';

// The published test secret, and never a real one.
const secret = toBase32(new TextEncoder().encode('12345678901234567890'));
const codes: CodeSetting = { version: 1, secret, minutes: 60 };
const gone = [{ day: '2026-12-08', funSeconds: 3600, trustSeconds: 0 }];
const minute = 60_000;
/** What 1Password shows at that moment, by the true time. */
const shown = async (at: number, of = secret): Promise<string> => (await codesFor(of, [stepAt(at)]))[0]!;
/** Never right for this secret from here until so many hours on. */
async function wrong(at: number, hours = 2): Promise<string> {
  const near = await codesFor(secret, Array.from({ length: hours * 120 + 100 }, (_, i) => stepAt(at) - 50 + i));
  return ['000000', '111111', '222222'].find((c) => !near.includes(c))!;
}
async function away(more: object = {}) {
  const laptop = new Laptop({ rules: [exampleRules.juniper], used: gone, codes, ...more });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  const type = (typed: string) => laptop.act({ what: 'code', typed }, tab);
  return { laptop, tab, type };
}
const gave = /^The code gave you 1 hr of fun/;
const refused = /That code did not work/;

test('with no way home a code opens the game for an hour, says so, and works once', async () => {
  const { laptop, tab, type } = await away();
  expect(told(tab)?.cover).toMatchObject({ title: "Today's fun time is used up", code: true });
  const code = await shown(laptop.time);
  expect(await type(code.slice(0, 3) + ' ' + code.slice(3))).toBe('The code gave you 1 hr of fun. It is open until 18:00 at home.');
  expect(told(tab)?.cover).toBe(null);
  expect(said(tab)).toContain('The code gave you 1 hr of fun. It is open until 18:00 at home.');
  expect(await type(code)).toBe('Error: That code has been used. Wait for the next one.');
  await laptop.pass(59 * 60);
  expect(told(tab)?.cover).toBe(null);
  await laptop.pass(2 * 60);
  expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
});
test('a code after a stop is open for its own time and no longer', async () => {
  const { laptop, tab, type } = await away({ codes: { ...codes, minutes: 120 } });
  await type(await shown(laptop.time));
  await laptop.pass(20 * 60);
  const pressed = new Date(laptop.time).toISOString();
  laptop.chrome.killWorker();
  const saved = laptop.saved;
  expect(saved.given).toHaveLength(1);
  const again = new Laptop({ rules: [exampleRules.juniper], codes, given: saved.given, used: [{ day: '2026-12-08', funSeconds: 3600 + 1200, trustSeconds: 0 }],
    orders: [{ id: 'stop', by: 'Alex', at: pressed, what: { kind: 'stop-fun', from: pressed, to: '2026-12-09T04:00:00.000Z' } }] });
  again.time = laptop.time + 10 * minute;
  const page = again.chrome.open(cloudgame);
  await again.boot();
  expect(told(page)?.cover).not.toBe(null);
  expect(await again.act({ what: 'code', typed: await shown(again.time) }, page)).toBe('The code gave you 1 hr of fun. It is open until 18:30 at home.');
  expect(told(page)?.cover).toBe(null);
  await again.pass(61 * 60);
  expect(told(page)?.cover).not.toBe(null);
  expect(told(tab)).toBeDefined();
}, 60_000);
test('the secret and the codes reach no page', async () => {
  const { laptop, tab, type } = await away();
  await type(await shown(laptop.time));
  const view = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'view' } }, null as never).catch(() => null);
  const mine = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'my-time' } }, null as never).catch(() => null);
  for (const heard of [tab.page.heard, view, mine]) expect(JSON.stringify(heard)).not.toContain(secret);
});
test('at bedtime too, for homework and games alike', async () => {
  const laptop = new Laptop({ rules: [{ ...exampleRules.juniper, nights: { beforeSchool: { funCloses: '19:00', laptopCloses: '21:00' }, other: { funCloses: '19:00', laptopCloses: '21:00' } } }], codes });
  laptop.time = Date.parse('2026-12-08T22:00:00Z');
  const [game, work] = [laptop.chrome.open(cloudgame), laptop.chrome.open(homework)];
  await laptop.boot();
  expect([told(game)?.cover?.code, told(work)?.cover?.code]).toEqual([true, true]);
  expect(await laptop.act({ what: 'code', typed: await shown(laptop.time) }, work)).toMatch(gave);
  expect([told(game)?.cover, told(work)?.cover]).toEqual([null, null]);
});
test('no box and no code where none are set up', async () => {
  const { laptop, tab, type } = await away({ codes: { version: 2, secret: null, minutes: 60 } });
  expect(told(tab)?.cover?.code).toBeUndefined();
  expect(await type(await shown(laptop.time))).toBe('Error: Codes are not set up on this laptop.');
});

test('a clock a few minutes out is allowed for, and an older code is not', async () => {
  for (const [wrongBy, works] of [[-9 * minute, true], [-30_000, true], [90_000, true], [4 * minute, false], [-12 * minute, false]] as const) {
    const laptop = new Laptop({ rules: [exampleRules.juniper], used: gone, codes });
    laptop.wrongBy = wrongBy;
    const tab = laptop.chrome.open(cloudgame);
    await laptop.boot();
    expect(await laptop.act({ what: 'code', typed: await shown(laptop.time) }, tab), String(wrongBy)).toMatch(works ? gave : refused);
  }
});
test('clock put back, awake or across a restart: a used code stays used, and one seen earlier and never used is refused', async () => {
  for (const restart of [false, true]) {
    const { laptop, type } = await away();
    const [early, used] = [await shown(start), await shown(start + 20 * minute)];
    await laptop.pass(20 * 60);
    expect(await type(used)).toMatch(gave);
    await laptop.pass(10 * 60);
    laptop.wrongBy = -30 * minute; // reads 17:00 again
    if (restart) { laptop.chrome.killWorker(); await laptop.boot(); } else await laptop.look();
    expect(await type(early)).toMatch(refused);
    laptop.wrongBy = -10 * minute;
    await laptop.look();
    expect(await type(used)).toMatch(/^Error/);
    expect(laptop.saved.given).toHaveLength(1);
  }
});
test('clock put forward and back: the used code still does not work, and no older one does', async () => {
  const { laptop, type } = await away();
  const used = await shown(start);
  expect(await type(used)).toMatch(gave);
  for (const wrongBy of [24 * 60 * minute, 0, -24 * 60 * minute, 0]) {
    laptop.wrongBy = wrongBy;
    await laptop.look();
    expect(await type(used), String(wrongBy)).toMatch(/^Error/);
  }
  expect(laptop.saved.given).toHaveLength(1);
});
test('put forward, the time at home stays forward until home is heard, so true codes fail and it says why; then they work', async () => {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draftOf(exampleRules.juniper) });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  const { secret: made } = await alex('setCodes', { deviceId: place.deviceId, change: { what: 'make', minutes: 60 } });
  await laptop.pass(60);
  home.net.online = false;
  laptop.wrongBy = 60 * minute;
  await laptop.look();
  laptop.wrongBy = 0;
  await laptop.look();
  expect(await laptop.act({ what: 'code', typed: await shown(laptop.time, made!) }, tab)).toBe('Error: That code did not work. Try the next one. For a grown-up: the time at home should be 18:01 now.');
  home.net.online = true;
  await laptop.pass(120);
  home.net.online = false;
  expect(await laptop.act({ what: 'code', typed: await shown(laptop.time, made!) }, tab)).toMatch(gave);
});
test('another time zone changes nothing', async () => {
  const before = process.env['TZ'];
  onTestFinished(() => { if (before === undefined) delete process.env['TZ']; else process.env['TZ'] = before; });
  for (const zone of ['Asia/Tokyo', 'America/Los_Angeles']) {
    process.env['TZ'] = zone;
    const { laptop, type } = await away();
    expect(await type(await shown(laptop.time))).toBe('The code gave you 1 hr of fun. It is open until 18:00 at home.');
  }
});

test('wrong codes slow down, and neither a clock put forward nor a restart ends the wait', async () => {
  const { laptop, type } = await away();
  const bad = await wrong(start);
  for (let i = 0; i < 3; i += 1) expect(await type(bad)).toMatch(refused);
  expect(await type(await shown(laptop.time))).toBe('Error: Too many wrong codes. You can try again in 1 min.');
  laptop.wrongBy = 60 * minute;
  await laptop.look();
  expect(await type(bad)).toMatch(/Too many wrong codes/);
  laptop.chrome.killWorker();
  await laptop.boot();
  expect(await type(bad)).toMatch(/Too many wrong codes/);
  laptop.wrongBy = 0;
  await laptop.pass(90);
  expect(await type(bad)).toMatch(refused); // the fourth
  expect(await type(bad)).toMatch(/try again in 2 min/);
  await laptop.pass(150);
  expect(await type(await shown(laptop.time + 60 * minute))).toMatch(gave); // the time at home stayed forward: see above
  expect(laptop.saved.tries).toEqual({ wrong: 0, waitMs: 0 });
});
test('a day and a night of guessing gets fewer than 110 guesses, which is about one chance in 370', async () => {
  const { laptop, type } = await away();
  const bad = await wrong(start, 24);
  let guesses = 0;
  const end = laptop.time + 24 * 60 * minute;
  while (laptop.time < end) {
    // As fast as it lets them, and a try each time before the wait is quite over.
    expect(await type(bad)).toMatch(refused);
    guesses += 1;
    const { waitMs } = laptop.saved.tries;
    if (waitMs === 0) continue;
    laptop.time += waitMs - 1000;
    await laptop.look();
    expect(await type(bad)).toMatch(/Too many wrong codes/);
    laptop.time += 1000;
    await laptop.look();
  }
  expect(guesses).toBeGreaterThan(20);
  expect(guesses).toBeLessThan(110);
});
test('what is not six numbers is not a guess', async () => {
  const { laptop, type } = await away();
  for (const typed of ['', '12345', 'abcdef', '1234567']) expect(await type(typed)).toBe('Error: A code is six numbers.');
  expect(laptop.saved.tries ?? { wrong: 0 }).toMatchObject({ wrong: 0 });
});
test('with no room to write it down a code is not taken, or a restart would let it work again', async () => {
  const { laptop, tab, type } = await away();
  const { set } = laptop.chrome.local;
  laptop.chrome.local.set = async () => { throw new Error('IO error: No space left on device'); };
  expect(await type(await shown(laptop.time))).toMatch(/The laptop is full/);
  expect(told(tab)?.cover).not.toBe(null);
  laptop.chrome.local.set = set;
  expect(await type(await shown(laptop.time))).toMatch(gave);
});

test('two weeks away, a restart each day and a zone that is not home: limits hold, codes work, and all of it goes home', async () => {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draftOf(exampleRules.juniper) });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  const { secret: made } = await alex('setCodes', { deviceId: place.deviceId, change: { what: 'make', minutes: 60 } });
  await laptop.pass(60);
  expect((await alex('control', {})).children[0]!.laptops[0]!.codes).toMatchObject({ onLaptop: true });

  home.net.online = false;
  for (let day = 0; day < 14; day += 1) {
    tab.page.heard.length = 0;
    laptop.chrome.killWorker();
    laptop.time = Date.parse('2026-12-09T17:00:00Z') + day * 24 * 60 * minute;
    for (const alarm of laptop.chrome.alarms.values()) alarm.scheduledTime = laptop.time; // missed alarms fire once
    await laptop.boot();
    expect(told(tab)?.cover, 'day ' + day).toBe(null); // that day's own fun
    if ([0, 7, 13].includes(day)) { // two school days and a holiday, played to the end
      await laptop.pass((day === 13 ? 123 : 63) * 60);
      expect(told(tab)?.cover, 'day ' + day).not.toBe(null);
    }
    expect(await laptop.act({ what: 'code', typed: await shown(laptop.time, made!) }, tab)).toMatch(gave);
    expect(told(tab)?.cover).toBe(null);
  }
  home.net.online = true;
  await laptop.pass(120);
  const mine = (await alex('control', {})).children[0]!;
  expect(mine.laptops[0]!.codes!.used).toHaveLength(7); // as long as pictures are kept
  expect(laptop.saved.given).toEqual([]);
  expect(laptop.saved.orders.filter((o) => o.what.kind === 'code')).toHaveLength(1); // still running, now from home
  expect(told(tab)?.cover).toBe(null);
  // A parent takes it back, and the laptop hears.
  await alex('takeBack', { childId: 'child-1', orderId: laptop.saved.orders[0]!.id });
  await laptop.pass(5 * 60); // with two minutes to save in
  expect(told(tab)?.cover).not.toBe(null);
}, 120_000);
test('a new secret ends the old one, and another child gets neither', async () => {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  let place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draftOf(exampleRules.juniper) });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  const make = async () => (await alex('setCodes', { deviceId: place.deviceId, change: { what: 'make', minutes: 60 } })).secret!;
  const old = await make();
  await laptop.pass(40);
  const next = await make();
  await laptop.pass(40);
  expect(await laptop.act({ what: 'code', typed: await shown(laptop.time, old) }, tab)).toMatch(refused);
  expect(await laptop.act({ what: 'code', typed: await shown(laptop.time, next) }, tab)).toMatch(gave);
  place = await home.join('child-2', place.installId);
  await laptop.pass(60);
  expect(laptop.saved.codes?.secret ?? null).toBe(null);
  expect(laptop.saved.given).toEqual([]);
});
