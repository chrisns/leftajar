import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test } from 'vitest';
import { State } from '../../src/enforce/state.ts';
import { draftOf, openHome } from './home.ts';
import { homework, juniper, Laptop, leaving, cloudgame, said, told } from './laptop.ts';

const full = async (): Promise<never> => { throw new Error('IO error: No space left on device'); };
const owed = (laptop: Laptop): Record<string, unknown> | undefined => laptop.chrome.session.kept['enforce.unsaved'] as Record<string, unknown> | undefined;

test('no room to save: every page is still judged as before, with the worker stopped each time', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(30) });
  // One on no list. What it is answered is not decided here, only that a full disk does not change it.
  const tabs = [cloudgame, homework, 'https://on-no-list.example/lesson'].map((url) => laptop.chrome.open(url));
  await laptop.boot();
  const answers = async (): Promise<unknown[]> => { const all = []; for (const tab of tabs) all.push(await laptop.act({ what: 'hello' }, tab)); return all; };
  const before = await answers();
  laptop.chrome.local.set = full;
  expect(await answers()).toEqual(before);
  laptop.chrome.killWorker();
  await laptop.boot();
  expect(await answers()).toEqual(before);
});

test('no room to save: fun is still counted while the worker comes and goes, and kept once there is room', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(12) });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  const { set } = laptop.chrome.local;
  laptop.chrome.local.set = full;
  await laptop.pass(11.5 * 60, { kill: true });
  expect(told(tab)?.cover).toBeNull();
  expect(said(tab)).toEqual(['About 10 min of fun left today. Find a place to stop.', 'About 3 min of fun left today. Save now.']);
  await laptop.pass(31, { kill: true });
  expect(told(tab)?.cover?.ask).toBe('time');
  expect(laptop.counted['fun'] ?? 0).toBe(0); // or the disk was not full, and this proves nothing
  laptop.chrome.local.set = set;
  await laptop.pass(30, { kill: true });
  expect(owed(laptop)).toBeUndefined();
  expect(laptop.counted['fun']).toBe(720);
});

test('no room to save: a parent\'s "stop" arrives, and is on the disk once there is room, though nothing about it changed again', async () => {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draftOf(exampleRules.juniper) });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(30);
  const { set } = laptop.chrome.local;
  laptop.chrome.local.set = full;
  await alex('press', { childId: 'child-1', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } });
  await laptop.pass(60, { kill: true });
  expect(told(tab)?.cover?.title).toContain('stopped fun');
  expect((await alex('control', {})).children[0]!.orders.map((o) => o.laptops[0]?.arrival)).toEqual(['done']);
  expect(laptop.saved.orders).toEqual([]);
  expect((await State.load()).data.trouble).toContain('No space left'); // for the "My time" page
  home.net.online = false; // so home cannot bring it again
  laptop.chrome.local.set = set;
  await laptop.pass(30, { kill: true });
  expect(owed(laptop)).toBeUndefined();
  laptop.chrome.closeBrowser();
  expect(laptop.saved.orders.map((o) => o.id)).toEqual(['stop']);
  await laptop.boot();
  expect(laptop.chrome.routed(cloudgame)).toContain('not-open.html');
  home.net.online = true;
  await laptop.pass(150, { kill: true });
  expect(laptop.saved.trouble).toBeNull(); // or "could not be saved" is shown for good
});

test('nowhere at all to save, not even memory: it says so, as before, and nothing new opens', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  laptop.chrome.local.set = full;
  laptop.chrome.session.set = full;
  laptop.time += 1000; // or there would be nothing to save
  expect(await laptop.act({ what: 'hello' }, tab)).toBe('Error: IO error: No space left on device');
});

test('no advice to restart a laptop that may be full: ChromeOS can delete a signed-out account when it starts', async () => {
  const { coverFor } = await import('../../src/enforce/cover-words.ts');
  const { readFileSync } = await import('node:fs');
  const words = [coverFor('fault').body, readFileSync(new URL('../../src/enforce/our-page.ts', import.meta.url), 'utf8')];
  for (const text of words) expect(text).not.toMatch(/off and on|restart/i);
  expect(words[0]).toMatch(/Homework on the list still works.*make room before turning it off/);
});
