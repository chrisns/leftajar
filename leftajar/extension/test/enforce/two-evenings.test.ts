// The two evenings in section 2 of the design, minute by minute, on the real server, rules and laptop code with a clock that the test moves.
// The same clock both days. Only what a parent does differs. Chrome, the pages and the phone are stood in for.
import type { Call } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test } from 'vitest';
import { pictured } from '../../../server/test/control/helpers.ts';
import { draftOf, openHome } from './home.ts';
import { cloudgame, homework, Laptop, told } from './laptop.ts';

const [doodle, races, quiz] = ['https://doodle.example/', 'https://tableracers.example/go', 'https://quiz.example/maths'];
const minute = 60_000;
type Evening = { /** Alex gives the first 20 minutes back. */ gives: boolean; /** Sam taps as well. */ sam?: boolean; /** Half the pictures are lost. */ lost?: boolean; /** Read by nobody and nothing. */ title?: string };

async function evening({ gives, sam = false, lost = false, title = 'Table races' }: Evening) {
  const at = (clock: string): number => Date.parse(`2026-12-08T${clock}:00Z`);
  const laptop = new Laptop({});
  laptop.time = at('15:44');
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), unlistedAfter: 'uses-fun', trustMinutes: 45 } });
  const tab = laptop.chrome.open(homework);
  await laptop.boot();
  let sent = 0;
  /** A minute at a time, with a picture of what is in front, as a real one sends. */
  const until = async (clock: string): Promise<void> => {
    while (laptop.time < at(clock)) {
      const taken = laptop.time;
      await laptop.pass(Math.min(60, (at(clock) - taken) / 1000));
      sent += 1;
      // Our own page is never pictured.
      if ((lost && sent % 2 === 0) || !tab.url.startsWith('https:')) continue;
      await place.call('sendMinute', pictured(taken, tab.url, title));
    }
  };
  const go = async (clock: string, url: string): Promise<void> => { await until(clock); laptop.chrome.go(tab, url); };
  await go('15:45', doodle);
  await go('16:30', homework);
  await go('16:40', races);
  await go('17:00', homework);
  await go('17:05', cloudgame);
  await until('17:35');
  const give = async (by: Call, id: string): Promise<unknown> => await by('answer', { id, childId: 'child-1', deviceId: place.deviceId, from: '2026-12-08T16:40:00Z', to: '2026-12-08T17:00:00Z', says: 'school' });
  if (gives) await give(alex, 'alex');
  if (gives && sam) await give(await home.parent('Sam'), 'sam');
  while (!told(tab)?.cover && laptop.time < at('19:00')) await until(new Date(laptop.time + minute).toISOString().slice(11, 16));
  const shut = new Date(laptop.time).toISOString().slice(11, 16);
  const heard = laptop.saved.news.map((n) => n.text);
  const { used } = (await alex('control', {})).children[0]!;
  // Later a new site for homework, with all the time gone. Our own page stands in its place, and one press opens it and costs nothing.
  await go('18:35', quiz);
  const instead = tab.url !== quiz;
  const ours = async (what: object): Promise<unknown> => { const r = await laptop.chrome.send({ kind: 'leftajar-ours', url: quiz, do: what }); return r === 'ignored' ? r : r.value; };
  const cover = (await ours({ what: 'view' }) as { cover: { still?: boolean; buttons: string[] } | null }).cover;
  await ours({ what: 'press', button: 'for-school' });
  laptop.chrome.go(tab, quiz);
  await until('18:50');
  const after = (await alex('control', {})).children[0]!.used;
  const day = await alex('day', { childId: 'child-1', localDate: '2026-12-08' });
  const pages = day.laptops.flatMap((l) => l.minutes).flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [w.page.title] : []));
  return { pages, shut, heard, used, offered: instead && cover?.still === true && cover.buttons.length === 1, open: tab.url === quiz && told(tab)?.cover === null, cost: after.funSeconds + after.trustSeconds - used.funSeconds - used.trustSeconds, notes: await alex('notes', { childId: 'child-1', localDate: '2026-12-08' }) };
}
/** Three hours, a minute at a time. */
const slow = { timeout: 180_000 };
const near = (clock: string, wanted: string): number => Math.abs(Date.parse(`2026-12-08T${clock}:00Z`) - Date.parse(`2026-12-08T${wanted}:00Z`)) / minute;

test('Tuesday: Alex gives 20 back at 17:35, the game shuts at 18:05, and new homework opens with one press', slow, async () => {
  const day = await evening({ gives: true });
  expect(near(day.shut, '18:05'), day.shut).toBeLessThanOrEqual(1);
  expect(day.heard).toEqual(['Alex gave you 20 minutes back, for today.']);
  expect([day.offered, day.open, day.cost]).toEqual([true, true, 0]);
});
test('Thursday: nobody does anything, the game shuts at 17:45, and nothing anywhere says a no was given', slow, async () => {
  const day = await evening({ gives: false });
  expect(near(day.shut, '17:45'), day.shut).toBeLessThanOrEqual(1);
  expect([day.heard, day.notes.answers, day.notes.corrections]).toEqual([[], [], []]);
  expect([day.offered, day.open, day.cost]).toEqual([true, true, 0]);
});
test('with half the pictures lost, with Sam tapping too, and with other words on the page, every minute is the same', slow, async () => {
  const [plain, ...others] = [await evening({ gives: true }), await evening({ gives: true, lost: true }), await evening({ gives: true, sam: true }), await evening({ gives: true, title: 'Vikings homework, due Friday' })];
  const [whole, half, , named] = [plain!, ...others].map((e) => e.pages);
  expect(whole!.length).toBeGreaterThan(120);
  expect(Math.abs(half!.length - whole!.length / 2)).toBeLessThanOrEqual(2);
  expect(new Set(named)).toEqual(new Set(['Vikings homework, due Friday']));
  for (const other of others) expect([other.shut, other.used, other.heard, other.cost]).toEqual([plain!.shut, plain!.used, plain!.heard, plain!.cost]);
});
