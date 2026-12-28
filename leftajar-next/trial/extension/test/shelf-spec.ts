import type { MinuteUpload } from '@leftajar/contract';
import { room, type Shelf } from '../src/shelf.ts';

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

/** The same checks for the stand-in used in tests and, inside a real Chromium, for the real database. No test library, so it can run in a page. */
export async function checkShelf(shelf: Shelf): Promise<string[]> {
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

  await shelf.addMinute(minute(4), 'two');
  await shelf.addGap(gap, 'two');
  is('keeps two places apart', [await shelf.count('one'), await shelf.count('two'), (await shelf.gaps('one', 5)).length], [1, 1, 0]);
  await shelf.forgetOthers('one');
  is('forgets another place', [await shelf.count('one'), await shelf.count('two'), (await shelf.gaps('two', 5)).length], [1, 0, 0]);

  const words = (n: number) => ({ pictureId: 'p' + n, comments: { state: 'shut' as const }, chat: { state: 'unreadable' as const } });
  for (const n of [5, 6]) { await shelf.addMinute(minute(n), 'one'); await shelf.addWords('m' + n, [words(n)], 'one'); }
  await shelf.addWords('m7', [words(7), words(8)], 'two');
  is('holds words back until their minute has gone', await shelf.nextWords('one', 8), []);
  await shelf.removeMinute('m5');
  await shelf.loseMinute('m6', 'failed');
  is('gives them then, and drops those of a lost minute', await shelf.nextWords('one', 8), [words(5)]);
  await shelf.putWordsBack([words(7)]);
  is('puts stubborn words behind the rest', (await shelf.nextWords('two', 8)).map((w) => w.pictureId), ['p8', 'p7']);
  await shelf.removeWords([words(5)]);
  await shelf.forgetOthers('one');
  is('forgets words that were sent, and another place\'s', [await shelf.nextWords('one', 8), await shelf.nextWords('two', 8)], [[], []]);
  await shelf.removeGaps(await shelf.gaps('one', 5));

  const week = (room.days * 1440 + 10) * 60_000;
  is('drops nothing for its age by the laptop\'s own clock', [await shelf.addMinute(minute(room.days * 1440 + 10), 'one'), await shelf.count('one'), await shelf.has('m1'), await shelf.has('m2')], [0, 2, true, false]);
  is('drops what is over a week old once home has said the time, and says so', [await shelf.settle('one', start + week, 0), await shelf.count('one'), (await shelf.gaps('one', 5)).map((g) => [g.id, g.reason])], [1, 1, [['lost-m1', 'no-room']]]);
  await shelf.addGap({ ...gap, id: 'later', from: new Date(start + week + 60_000).toISOString(), to: new Date(start + week + 120_000).toISOString() }, 'one');
  await shelf.settle('one', start + week - 3_600_000, 3_600_000);
  const [moved] = await shelf.newest('one', 1);
  is('moves back what a clock that ran ahead put in the future', [moved!.at, moved!.windows.map((w) => w.pictured && w.picture.takenAt), (await shelf.gaps('one', 5)).find((g) => g.id === 'later')?.from], [new Date(start + week - 3_600_000).toISOString(), [new Date(start + week - 3_600_000).toISOString()], new Date(start + week + 60_000 - 3_600_000).toISOString()]);
  await shelf.removeGaps(await shelf.gaps('one', 5));
  return passed;
}
