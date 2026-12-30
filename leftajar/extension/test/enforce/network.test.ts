import { expect, test } from 'vitest';
import { matches, type FakeTab } from './fake-chrome.ts';
import { homework, juniper, Laptop, leaving, cloudgame, told } from './laptop.ts';

const notOpen = (url: string): string => 'chrome-extension://fake/not-open.html#' + url;
const levels = { domain: 'levels.example', path: null, kind: 'play' as const };
const long = 'https://levels.example/sums?level=' + 'abcdefghij'.repeat(200).slice(0, 2000 - 34);
const deep = '/' + 'castles-'.repeat(60).slice(0, 499);
const sites = (...more: typeof juniper.sites) => ({ ...juniper, sites: [...juniper.sites, ...more] });
const forSchool = (l: Laptop, tab: FakeTab) => l.act({ what: 'press', button: 'for-school' }, tab);
const stop = { id: 'stop', by: 'Alex', at: '2026-12-08T17:00:00Z', what: { kind: 'stop-fun', from: '2026-12-08T17:00:00Z', to: '2026-12-08T18:00:00Z' } };

test('one long address for school: that page opens, no other does, and a stop still reaches the list in Chrome', async () => {
  const l = new Laptop({ rules: [sites(levels)] });
  const tab = l.chrome.open(long);
  await l.boot();
  await forSchool(l, tab);
  expect(l.saved.claims).toHaveLength(1);
  expect(l.chrome.routed(cloudgame)).toBe(cloudgame);
  l.chrome.killWorker();
  l.chrome.local.kept['enforce.orders'] = [stop];
  await l.boot();
  expect(l.chrome.routed(cloudgame)).toBe(notOpen(cloudgame));
  expect(l.chrome.routed(homework)).toBe(homework);
  expect([l.chrome.routed(long), told(tab)?.cover ?? null]).toEqual([long, null]);
  for (const url of [long + 'x', long.slice(0, -1), 'https://levels.example/', 'https://evil.example/?u=' + long]) expect(l.chrome.routed(url), url.slice(-40)).toBe(notOpen(url));
  expect(l.saved.trouble ?? null).toBeNull();
});
test('a star or a bar in an address for school opens no other page', async () => {
  const l = new Laptop({ rules: [sites(levels)], used: leaving(0) });
  const starred = 'https://levels.example/*?a=1|2|';
  const tab = l.chrome.open(homework);
  await l.boot();
  l.chrome.slip(tab, starred);
  await forSchool(l, tab);
  expect([l.chrome.routed(starred), l.chrome.routed(starred.replace('https', 'http'))]).toEqual([starred, starred.replace('https', 'http')]);
  for (const url of ['https://levels.example/karts?a=1|2|', 'https://levels.example/karts', 'https://levels.example/*?a=1|2|3']) expect(l.chrome.routed(url), url).toBe(notOpen(url));
});
test('a path too long for Chrome costs only itself, is noted once, and is not asked about again', async () => {
  const l = new Laptop({ rules: [sites({ domain: 'sums.example', path: deep, kind: 'closed' }, { domain: 'reading.example', path: null, kind: 'school' })], used: leaving(0) });
  await l.boot();
  expect([l.chrome.routed('https://reading.example/'), l.chrome.routed(cloudgame)]).toEqual(['https://reading.example/', notOpen(cloudgame)]);
  const marked = l.chrome.marks.find((m) => m.id === 'leftajar-mark')!;
  expect(marked.excludeMatches!.some((p) => matches(p, 'https://reading.example/'))).toBe(true);
  // The check of every tab shuts what the list could not.
  const tab = l.chrome.open('https://sums.example' + deep);
  await l.look();
  expect(told(tab)?.cover?.title).toBe('This site is closed');
  expect(l.saved.trouble).toBe('Chrome could not take 1 of the pages on the list: an address is too long, or has unusual letters.');
  // It is said again after home has cleared it.
  const { asked } = l.chrome;
  l.line = async () => ({ deviceId: 'one', call: (async () => ({ serverTime: new Date(l.time).toISOString(), rulesVersion: 1, orders: [], used: leaving(0), askAnswers: [] })) as never });
  await l.pass(60);
  expect([l.saved.trouble, l.chrome.asked]).toEqual(['Chrome could not take 1 of the pages on the list: an address is too long, or has unusual letters.', asked]);
  l.chrome.closeBrowser();
  expect([l.chrome.routed('https://reading.example/'), l.chrome.routed(cloudgame)]).toEqual(['https://reading.example/', notOpen(cloudgame)]);
});
test('a path with a letter Chrome does not take in a pattern costs only itself', async () => {
  const l = new Laptop({ rules: [sites({ domain: 'sums.example', path: '/café', kind: 'closed' })], used: leaving(0) });
  await l.boot();
  expect([l.chrome.routed(cloudgame), l.chrome.floor.length > 0, l.chrome.marks.length > 0]).toEqual([notOpen(cloudgame), true, true]);
  expect(l.saved.trouble).toContain('could not take 1 of the pages');
});
test('Chrome refuses one of the three lists: the other two are still told, and it is tried again', async () => {
  const l = new Laptop({ rules: [juniper] });
  const dnr = l.chrome.api.declarativeNetRequest;
  const { updateSessionRules } = dnr;
  dnr.updateSessionRules = async () => { throw new Error('No'); };
  await l.boot();
  expect([l.chrome.now.length, l.chrome.floor.length > 0, l.chrome.marks.length > 0]).toEqual([0, true, true]);
  expect(l.saved.trouble).toBe('Chrome would not take the list of sites: No');
  dnr.updateSessionRules = updateSessionRules;
  await l.look();
  expect(l.chrome.routed(cloudgame)).toBe(cloudgame);
});
