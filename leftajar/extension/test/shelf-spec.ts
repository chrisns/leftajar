import type { MinuteUpload } from '@leftajar/contract';
import { mostWords, room, type Shelf } from '../src/shelf.ts';

export const start = Date.parse('2026-12-08T17:00:00Z');
export function minute(n: number, characters = 8): MinuteUpload {
  const at = new Date(start + n * 60_000).toISOString();
  return {
    id: 'm' + n, at, screens: [], otherAppInFront: false,
    windows: [{
      pictured: true, source: { kind: 'window', windowId: 1, area: { left: 0, top: 0, width: 10, height: 10 }, front: true },
      page: { url: 'https://docs.example/', title: 'Castles' }, picture: { id: 'p' + n, takenAt: at, mime: 'image/jpeg', full: 'A'.repeat(characters), small: null },
    }],
  };
}

/** damage: takes a minute's pictures away and leaves it on the list. */
export type Damage = (id: string) => Promise<void>;
/** The same checks for the stand-in used in tests and, inside a real Chromium, for the real database. No test library, so it can run in a page. */
export async function checkShelf(shelf: Shelf, damage: Damage): Promise<string[]> {
  const passed: string[] = [];
  const is = (what: string, found: unknown, wanted: unknown): void => {
    const [a, b] = [JSON.stringify(found), JSON.stringify(wanted)];
    if (a !== b) throw new Error(what + ': found ' + a.slice(0, 300) + ', wanted ' + b.slice(0, 300));
    passed.push(what);
  };
  const next = async (): Promise<string | undefined> => (await shelf.nextMinute('one'))?.id;

  is('starts empty', [await shelf.count('one'), await next() ?? null, await shelf.gaps('one', 5)], [0, null, []]);
  for (const n of [2, 1, 3]) await shelf.addMinute(minute(n), 'one');
  is('gives the oldest first', await next(), 'm1');
  is('gives a minute back whole', await shelf.nextMinute('one'), minute(1));
  await shelf.putBack('m1');
  is('puts a stubborn one behind the rest', await next(), 'm2');
  await shelf.takeBack('m1');
  is('puts it in front again when the try did not count', await next(), 'm1');
  await shelf.takeBack('m1');
  await shelf.putBack('m1');
  is('never counts below none', await next(), 'm2');
  await shelf.removeMinute('m2');
  is('counts what is left', await shelf.count('one'), 2);
  is('shows the newest first', (await shelf.newest('one', 1)).map((m) => m.id), ['m3']);
  await shelf.loseMinute('m3', 'failed');
  is('leaves a gap where a minute was lost', await shelf.gaps('one', 5), [{ id: 'lost-m3', from: '2026-12-08T17:03:00.000Z', to: '2026-12-08T17:04:00.000Z', reason: 'failed' }]);
  await shelf.removeGaps(await shelf.gaps('one', 5));

  const gap = { id: 'g', from: '2026-12-08T17:00:00.000Z', to: '2026-12-08T17:01:00.000Z', reason: 'not-pictured' as const };
  const longer = { ...gap, to: '2026-12-08T17:02:00.000Z' };
  await shelf.addGap(gap, 'one');
  await shelf.addGap(longer, 'one');
  await shelf.removeGaps([gap]);
  is('keeps a gap that grew while it was being sent', await shelf.gaps('one', 5), [longer]);
  await shelf.removeGaps([longer]);

  await shelf.addMinute(minute(0), 'one');
  await damage('m0');
  is('goes past one with nothing behind it', await next(), 'm1');
  is('and leaves a gap for it', [(await shelf.gaps('one', 5)).map((g) => [g.id, g.reason]), await shelf.count('one')], [[['lost-m0', 'failed']], 1]);
  await shelf.removeGaps(await shelf.gaps('one', 5));

  await shelf.addMinute(minute(4), 'two');
  await shelf.addGap(gap, 'two');
  is('keeps two places apart', [await shelf.count('one'), await shelf.count('two'), (await shelf.gaps('one', 5)).length], [1, 1, 0]);
  await shelf.forgetOthers('one');
  is('forgets another place', [await shelf.count('one'), await shelf.count('two'), (await shelf.gaps('two', 5)).length], [1, 0, 0]);

  const week = room.days * 1440;
  await shelf.addMinute(minute(week + 10), 'one');
  const dropped = await shelf.dropOld(start + (week + 10) * 60_000, room.days);
  is('drops what is over a week old, and says so', [dropped, await shelf.count('one'), (await shelf.gaps('one', 5)).map((g) => [g.id, g.reason])], [1, 1, [['lost-m1', 'no-room']]]);

  await shelf.addMinute(minute(week + 11), 'old place');
  await shelf.addGap({ ...gap, id: 'g2' }, 'old place');
  await shelf.refile('old place', 'new place');
  is('moves what waits to a new place', [await shelf.count('old place'), (await shelf.nextMinute('new place'))?.id, (await shelf.gaps('new place', 5)).map((g) => g.id)], [0, 'm' + (week + 11), ['g2']]);
  const now = start + (week + 12) * 60_000;
  is('keeps what is inside the days', [await shelf.dropOld(now, 1), await shelf.count('one'), await shelf.count('new place')], [0, 1, 1]);
  is('drops what is past them for every place', [await shelf.dropOld(now + 86_400_000, 1), await shelf.count('one'), await shelf.count('new place'), (await shelf.gaps('new place', 5)).length], [2, 0, 0, 2]);

  await shelf.forgetOthers('nobody');
  const words = (n: number) => ({ pictureId: 'p' + n, comments: { state: 'shut' as const }, chat: { state: 'unreadable' as const } });
  const held = async (place: string, most = 8): Promise<string[]> => (await shelf.nextWords(place, most)).map((w) => w.pictureId);
  for (const n of [20, 21]) { await shelf.addMinute(minute(n), 'one'); await shelf.addWords('m' + n, [words(n)]); }
  for (const n of [23, 22]) { await shelf.addMinute(minute(n), 'two'); await shelf.addWords('m' + n, [words(n)]); }
  await shelf.addWords('m99', [words(99)]);
  is('holds words back until their minute has gone', await held('one'), []);
  await shelf.loseMinute('m21', 'failed');
  for (const id of ['m20', 'm22', 'm23']) await shelf.removeMinute(id);
  is('gives them whole then, and drops those of a minute that was lost or never waited', await shelf.nextWords('one', 8), [words(20)]);
  is('gives the oldest words first, and no more than asked', [await held('two'), await held('two', 1)], [['p22', 'p23'], ['p22']]);
  await shelf.putWordsBack([words(22)]);
  is('puts stubborn words behind the rest', await held('two'), ['p23', 'p22']);
  await shelf.removeWords([words(23)]);
  is('forgets words that were sent', await held('two'), ['p22']);
  await shelf.refile('two', 'three');
  is('moves words to a new place', [await held('two'), await held('three')], [[], ['p22']]);
  await shelf.forgetOthers('one');
  is('forgets another place\'s words', [await held('one'), await held('three')], [['p20'], []]);
  await shelf.dropOld(start + 30 * 60_000, 1);
  is('keeps words inside the days', await held('one'), ['p20']);
  await shelf.dropOld(start + 2 * 86_400_000, 1);
  is('drops words past them, though their minute has gone', await held('one'), []);
  await shelf.addMinute(minute(30), 'one');
  await shelf.addWords('m30', Array.from({ length: mostWords }, (_, i) => words(1000 + i)));
  await shelf.addMinute(minute(31), 'one');
  await shelf.addWords('m31', [words(31)]);
  for (const id of ['m30', 'm31']) await shelf.removeMinute(id);
  const all = await held('one', 5000);
  is('has room for so many words, and the oldest go', [all.length, all.at(-1)], [mostWords, 'p31']);
  await shelf.forgetOthers('nobody');
  return passed;
}
