import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test, vi } from 'vitest';
import { mustStillJoin } from '../../src/address.ts';
import { whoOpenedThis } from '../../src/enforce/look.ts';
import { draftOf, openHome } from './home.ts';
import { hamsters, homework, juniper, Laptop, leaving, cloudgame, rowan, said, told, video } from './laptop.ts';

// What people who tried to break it found. Each failed before it was mended.
const hour = 3_600_000;
const childline = 'https://www.childline.org.uk/';
const bitesize = 'https://www.bbc.co.uk/bitesize/x';
const viaGoogle = (to: string): string => 'https://www.google.com/url?q=' + encodeURIComponent(to) + '&sa=D&source=editors';
const real = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
async function online(set: (l: Laptop) => void = () => undefined, draft: object = draftOf(exampleRules.juniper), options: { old?: boolean } = {}) {
  const l = new Laptop({});
  const home = await openHome(() => l.time, options);
  onTestFinished(() => home.close());
  const alex = await home.parent();
  if (!options.old) await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draft as never });
  const place = await home.join();
  l.line = async () => place;
  set(l);
  await l.boot();
  return { l, home, alex, place, control: async () => (await alex('control', {})).children[0]! };
}

test("four clock jumps away from home do not make today's fun start again", { timeout: 60_000 }, async () => {
  const { l, home } = await online();
  l.chrome.open(cloudgame);
  await l.pass(50 * 60);
  const jump = async (to: number) => { l.wrongBy = to; for (const a of l.chrome.alarms.values()) a.scheduledTime = l.now(); await l.pass(0); };
  for (let d = 1; d <= 4; d += 1) { home.net.online = false; await jump(d * 24 * hour); await l.pass(130); home.net.online = true; await l.pass(60); await jump(0); await l.pass(60); }
  expect(l.saved.used.find((u) => u.day === '2026-12-08')?.funSeconds ?? 0).toBeGreaterThan(49 * 60);
});
test('minutes played with the clock an hour fast, away from home, count today', async () => {
  const { l, home, control } = await online();
  l.chrome.open(cloudgame);
  await l.look();
  home.net.online = false;
  l.wrongBy = hour;
  await l.pass(30 * 60);
  home.net.online = true;
  await l.pass(3 * 60);
  expect((await control()).used.funSeconds).toBeGreaterThan(30 * 60);
});
test.each([['an hour', hour], ['a day', 24 * hour]])('started away from home with the clock put on by %s: an hour of fun counts today, at home and here', { timeout: 60_000 }, async (_, by) => {
  const { l, home, control } = await online();
  l.chrome.open(cloudgame);
  await l.look();
  home.net.online = false;
  l.chrome.killWorker();
  l.wrongBy = by;
  for (const a of l.chrome.alarms.values()) a.scheduledTime = l.now();
  await l.boot();
  await l.pass(60 * 60);
  home.net.online = true;
  await l.pass(60);
  const { day, funSeconds } = (await control()).used;
  expect(day).toBe('2026-12-08');
  expect(funSeconds).toBeGreaterThanOrEqual(59 * 60);
  // An hour and a minute were played, and one minute is charged for the jump. More than that would be counting twice.
  expect(funSeconds).toBeLessThanOrEqual(62 * 60);
  expect(l.saved.unsent).toEqual([]);
  expect(l.saved.used.map((u) => [u.day, u.funSeconds]).filter(([, s]) => s !== 0)).toEqual([[day, funSeconds]]);
});
test('what was said about homework with the clock an hour fast reaches home', async () => {
  const { l, home, alex } = await online();
  const tab = l.chrome.open(hamsters);
  await l.look();
  home.net.online = false;
  l.wrongBy = hour;
  await l.pass(60);
  await l.act({ what: 'press', button: 'for-school' }, tab);
  await l.act({ what: 'words', words: 'hamster project' }, tab);
  await l.pass(10 * 60);
  await l.act({ what: 'finish' }, tab);
  home.net.online = true;
  await l.pass(5 * 60);
  const { claims } = await alex('notes', { childId: 'child-1', localDate: null });
  expect(claims).toMatchObject([{ words: 'hamster project' }]);
  expect(Date.parse(claims[0]!.finishedAt!)).toBeLessThanOrEqual(l.time);
  expect(Date.parse(claims[0]!.to) - Date.parse(claims[0]!.from)).toBeGreaterThan(9 * 60_000);
});
test('an older server never sees more calls for it', async () => {
  const { l, home } = await online(undefined, undefined, { old: true });
  l.chrome.open(cloudgame);
  await l.pass(500);
  expect(home.sent.filter((s) => s.name === 'checkIn')).toHaveLength(1);
});
test('the clock put back while in use, then one failed call: a stop still arrives', { timeout: 40_000 }, async () => {
  const { l, home, alex, control } = await online((one) => { one.hold = 1; });
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.look();
  l.wrongBy = -3 * hour; // from here no alarm fires, as on a real Chromebook
  const ping = async () => { l.time += 20_000; return l.chrome.send({ kind: 'leftajar-page', do: { what: 'here' } }, tab); };
  await ping();
  home.net.online = false;
  await real(2500);
  home.net.online = true;
  await alex('press', { childId: 'child-1', id: 'stop-1', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 60 } });
  for (let i = 0; i < 6; i += 1) { await ping(); await real(700); }
  expect((await control()).orders[0]?.laptops[0]?.arrival).toBe('done');
  l.chrome.killWorker();
  l.line = async () => null;
});
test('one page showing an alert does not hold up the rest while an update waits', { timeout: 30_000 }, async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(1) });
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  const stuck = l.chrome.tab(homework);
  await l.look();
  const { sendMessage } = l.chrome.api.tabs;
  let asked = false;
  l.chrome.api.tabs.sendMessage = async (id, m) => { if (id !== stuck.id) return sendMessage(id, m); asked ||= m.kind === 'leftajar-typed'; return new Promise<never>(() => undefined); };
  const quiet = l.enforcer.quiet();
  await real(50);
  expect(asked).toBe(true);
  l.chrome.show(tab);
  await real(50); // seen in front first, or the time that passes below is counted as homework
  l.time += 120_000;
  l.chrome.events.onAlarm.emit({ name: 'enforce' });
  await real(6000);
  expect(told(tab)?.cover).toBeTruthy();
  expect(await quiet).toBe(false); // it could not say whether it holds words, so it is taken to
});
test('the worker killed while it silences a game: the sound still comes back', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(1) });
  const tab = l.chrome.open(hamsters, { playing: true });
  tab.audible = true;
  await l.boot();
  const { sendMessage } = l.chrome.api.tabs;
  const covering = new Promise<void>((done) => {
    l.chrome.api.tabs.sendMessage = async (id, m) => { if (m.cover) { done(); return new Promise<never>(() => undefined); } return sendMessage(id, m); };
  });
  l.time += 61_000;
  l.chrome.events.onAlarm.emit({ name: 'enforce' });
  await covering;
  l.chrome.killWorker();
  l.chrome.api.tabs.sendMessage = sendMessage;
  l.chrome.local.kept['enforce.used'] = leaving(30);
  await l.boot();
  expect([told(tab)?.cover ?? null, tab.mutedInfo.muted]).toEqual([null, false]);
});
test.each([true, false])('a clock that jumps forward while in use: home is asked before a game is shut (home there: %s)', { timeout: 40_000 }, async (there) => {
  const { l, home } = await online();
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.pass(120);
  l.wrongBy = 3 * hour;
  const { line } = l;
  l.line = async () => { await real(200); return line(); };
  home.net.online = there;
  const order = await l.act({ what: 'here' }, tab) as { cover: object | null };
  expect(order.cover ?? null).toBeNull();
  l.line = line;
  await l.pass(60);
  if (there) expect(told(tab)?.cover ?? null).toBeNull(); else expect(told(tab)?.cover).toBeTruthy();
});
test('a slow clock put right while in use, home away: home time is not left ahead (NR5)', { timeout: 40_000 }, async () => {
  const { l, home } = await online((one) => { one.wrongBy = -3 * hour; });
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.pass(120);
  home.net.online = false;
  l.wrongBy = 0;
  await l.look();
  await l.pass(60);
  expect(told(tab)?.cover ?? null).toBeNull();
});
