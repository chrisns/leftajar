import { exampleRules } from '@leftajar-next/contract/example';
import { expect, onTestFinished, test } from 'vitest';
import { draftOf, openHome } from './home.ts';
import { hamsters, homework, Laptop, cloudgame, said, told } from './laptop.ts';

const juniper = draftOf(exampleRules.juniper);
async function joined(options: { old?: boolean } = {}) {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time, options);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  const control = async () => (await alex('control', {})).children[0]!;
  return { laptop, home, alex, place, control };
}

test('rules arrive, minutes go home once, and a lost reply costs nothing', async () => {
  const { laptop, home, alex, control } = await joined();
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  expect(laptop.chrome.floor).toEqual([]);
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  await laptop.pass(30);
  expect(laptop.saved.rules[0]?.version).toBe(1);
  expect(told(tab)?.strip?.time).toBe('1 hr of fun left');
  await laptop.pass(300);
  expect((await control()).used.funSeconds).toBeGreaterThan(200);
  home.net.loseNextReply = 'sendCounted';
  await laptop.pass(300);
  const { used } = await control();
  const here = laptop.saved.used.at(-1)!.funSeconds + (laptop.counted['fun'] ?? 0);
  expect(here).toBe(600);
  expect(used.funSeconds).toBeLessThanOrEqual(600);
  expect(used.funSeconds).toBeGreaterThan(530);
});
test('away from home it carries on alone, and tells all when it is back', async () => {
  const { laptop, home, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  home.net.online = false;
  await laptop.pass(61 * 60);
  expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
  home.net.online = true;
  await laptop.pass(90);
  expect((await control()).used.funSeconds).toBeGreaterThan(3590);
  expect(laptop.saved.unsent).toEqual([]);
});
test('a parent gives, stops and takes back; the child is told by name, and each order is answered', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await alex('press', { childId: 'child-1', id: 'give', press: { kind: 'give', minutes: 15 } });
  await alex('press', { childId: 'child-1', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } });
  await laptop.pass(60);
  expect(told(tab)?.cover?.title).toContain('stopped fun');
  expect(said(tab)).toEqual(expect.arrayContaining(['Alex gave you 15 more minutes of fun.', 'Alex has stopped fun until 17:30.']));
  expect((await control()).orders.map((o) => o.laptops[0]?.arrival)).toEqual(['done', 'done']);
  await alex('takeBack', { childId: 'child-1', orderId: 'stop' });
  await laptop.pass(60);
  expect(told(tab)?.cover).toBeNull();
});
test('the child asks, a parent answers, and the page opens', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...juniper, unlisted: 'ask' } });
  await laptop.boot();
  const tab = laptop.chrome.open(hamsters);
  await laptop.look();
  expect(tab.url).toBe('chrome-extension://fake/not-open.html#' + hamsters);
  const view = async (): Promise<unknown> => { const r = await laptop.chrome.send({ kind: 'leftajar-ours', url: hamsters, do: { what: 'view' } }); return r !== 'ignored' && r.value; };
  expect(await view()).toMatchObject({ cover: { title: 'This site needs a yes first', ask: 'site' } });
  const ask = (): Promise<unknown> => laptop.chrome.send({ kind: 'leftajar-ours', url: hamsters + '?secret=1', do: { what: 'ask', for: 'site', words: 'for my hamster' } });
  await ask();
  await laptop.enforcer.settled();
  expect(await ask()).toMatchObject({ ok: false, message: 'You have asked already. It is waiting for an answer.' });
  const heard = (await control()).asks[0]!.ask;
  expect(heard).toMatchObject({ url: hamsters, words: 'for my hamster' });
  await alex('answerAsk', { askId: heard.id, says: 'yes', note: 'Have fun', minutes: null, open: { site: { domain: 'hamsters.example', path: null }, as: 'neutral', until: '2026-12-08T20:00:00Z' } });
  await laptop.pass(60);
  expect(await view()).toMatchObject({ cover: null, asks: [{ answer: 'Alex said yes. Have fun' }] });
  laptop.chrome.go(tab, hamsters);
  expect(tab.url).toBe(hamsters);
});
test('what was said about homework reaches home, and grows there', async () => {
  const { laptop, alex, place } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  await laptop.pass(300);
  const [claim] = (await place.call('myNotes', { localDate: null })).claims;
  expect(claim).toMatchObject({ button: 'for-school', finishedAt: null, deviceId: place.deviceId });
  expect(Date.parse(claim!.to) - Date.parse(claim!.from)).toBeGreaterThan(200_000);
});
test('a server from before 0.2: nothing changes, and it is not pestered', async () => {
  const { laptop, home } = await joined({ old: true });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(500);
  expect([tab.page.heard, laptop.chrome.floor, home.sent.filter((s) => s.name === 'checkIn').length]).toEqual([[], [], 1]);
});
test('rules that cannot be right are refused, said so, and the old ones kept', async () => {
  const { laptop, place } = await joined();
  laptop.chrome.local.kept['enforce.rules'] = [exampleRules.juniper];
  const bad = { ...exampleRules.juniper, version: 5, sites: [{ domain: 'childline.org.uk', path: null, kind: 'closed' }] };
  const said_: unknown[] = [];
  let fetched = 0;
  laptop.line = async () => ({ deviceId: place.deviceId, call: (async (name: string, input: unknown) => {
    if (name === 'myRules') { fetched += 1; return { rules: [bad] }; }
    if (name === 'checkIn') { said_.push(input); return { serverTime: new Date(laptop.time).toISOString(), rulesVersion: 5, orders: [{ id: 'odd', by: null, at: null, what: null }], used: [], askAnswers: [] }; }
    return { used: [] };
  }) as never });
  laptop.chrome.open(homework);
  await laptop.boot();
  await laptop.pass(120);
  expect(laptop.saved.rules[0]?.version).toBe(1);
  expect(fetched).toBe(1);
  expect(said_.at(-1)).toMatchObject({ rulesVersion: 1, rulesRefused: expect.stringContaining('help site') });
  // An order from the future is answered, and spoils nothing.
  expect(said_.flatMap((s) => (s as { done: { id: string; result: string }[] }).done)).toEqual([expect.objectContaining({ id: 'odd', result: 'cannot' })]);
});
test('joining for another child takes everything of the last child with it, out of Chrome too', async () => {
  const { laptop, home, alex, place } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  home.net.online = false;
  await laptop.act({ what: 'ask', for: 'time', words: null }, tab);
  await laptop.pass(61 * 60);
  expect(told(tab)?.cover).not.toBeNull();
  home.net.online = true;
  const next = await home.join('child-2', place.installId);
  home.sent.length = 0;
  laptop.line = async () => next;
  await laptop.pass(30);
  expect(laptop.saved).toMatchObject({ deviceId: next.deviceId, rules: [], unsent: [], notes: [], claims: [], asks: [], orders: [] });
  expect([laptop.chrome.floor, laptop.chrome.now, laptop.chrome.marks]).toEqual([[], [], []]);
  expect(told(tab)?.cover).toBeNull();
  expect(home.sent.filter((s) => s.name !== 'checkIn')).toEqual([]);
});
