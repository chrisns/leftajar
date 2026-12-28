import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test } from 'vitest';
import { draftOf, openHome } from './home.ts';
import { Laptop, cloudgame } from './laptop.ts';

/** The child's own page speaks to the worker, and the worker to the real server. */
async function joined() {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draftOf(exampleRules.juniper) });
  await laptop.boot();
  await laptop.pass(30);
  const send = async (what: object): Promise<{ ok: boolean; value?: unknown; message?: string }> => {
    const reply = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: what } as never);
    if (reply === 'ignored') throw new Error('Nobody answered');
    await laptop.enforcer.settled();
    return reply as { ok: boolean; value?: unknown; message?: string };
  };
  const control = async () => (await alex('control', {})).children[0]!;
  return { laptop, home, alex, place, send, control };
}
const time = (id: string) => ({ id, at: '2026-12-08T17:01:00Z', kind: 'time', minutes: 10, words: 'nearly done' });

test('the page is told what this laptop holds, with minutes not sent yet', async () => {
  const { laptop, home, send } = await joined();
  laptop.chrome.open(cloudgame);
  await laptop.look();
  home.net.online = false;
  await laptop.pass(300);
  expect((await send({ what: 'my-time' })).value).toMatchObject({ day: '2026-12-08', rules: [{ version: 1 }], orders: [], used: { funSeconds: 300 }, asks: [] });
});
test('an ask is safe on the laptop with home away, goes once, and the same one again is no second ask', async () => {
  const { laptop, home, send, control } = await joined();
  home.net.online = false;
  expect((await send({ what: 'keep-ask', ask: time('mine') })).ok).toBe(true);
  expect((await send({ what: 'keep-ask', ask: time('mine') })).ok).toBe(true);
  expect(await send({ what: 'keep-ask', ask: time('another') })).toMatchObject({ ok: false, message: 'You have asked already. It is waiting for an answer.' });
  expect((await send({ what: 'my-time' })).value).toMatchObject({ asks: [{ ask: { id: 'mine' }, sent: false, answer: null }] });
  home.net.online = true;
  await laptop.pass(60);
  expect((await control()).asks.map((a) => a.ask.id)).toEqual(['mine']);
  expect((await send({ what: 'my-time' })).value).toMatchObject({ asks: [{ sent: true }] });
});
test('a help site is never kept as an ask', async () => {
  const { laptop, send } = await joined();
  const ask = { id: 'help', at: '2026-12-08T17:01:00Z', kind: 'site', url: 'https://www.childline.org.uk/', title: '', words: null };
  expect((await send({ what: 'keep-ask', ask })).ok).toBe(false);
  expect(JSON.stringify(laptop.chrome.local.kept)).not.toContain('childline');
});
test('what is said afterwards reaches home and moves no minute', async () => {
  const { laptop, place, send, control } = await joined();
  laptop.chrome.open(cloudgame);
  await laptop.pass(180);
  const before = (await control()).used.funSeconds;
  const claim = { id: 'said', button: 'for-school', from: '2026-12-08T17:01:00Z', to: '2026-12-08T17:03:00Z', pressedAt: '2026-12-08T17:03:20Z', finishedAt: '2026-12-08T17:03:20Z', words: 'volcano', page: null };
  expect((await send({ what: 'keep-claim', claim })).ok).toBe(true);
  expect((await send({ what: 'keep-claim', claim })).ok).toBe(true);
  expect((await place.call('myNotes', { localDate: null })).claims).toMatchObject([{ id: 'said', words: 'volcano' }]);
  expect((await control()).used.funSeconds).toBe(before);
  expect((await send({ what: 'keep-claim', claim: { ...claim, id: 'open', finishedAt: null } })).ok).toBe(false);
});
