import { createClient } from '@leftajar/contract';
import { expect, it } from 'vitest';
import { drawDay } from '../../parent/src/day.ts';
import { minuteView } from '../../parent/src/viewer.ts';
import { help, homework, Laptop } from './laptop.ts';

// From what Chrome says about its windows, through the worker, to the words and boxes a parent sees.
it('gives the same page word for word whether the half of a split window not in use is a help site or a game', async () => {
  const look = async (unused: string) => {
    const l = await new Laptop().joined();
    const tab = l.chrome.open(homework);
    const half = { splitViewId: tab.id, width: 683, height: 610 };
    Object.assign(l.chrome.behind(tab, unused), half, { index: 1, title: 'The half not in use' });
    Object.assign(tab, half, { index: 0 });
    await l.pass(1);
    const day = await createClient({ origin: 'https://home.example', token: l.saved.joined!.token, fetch: l.server.fetch })('myDay', { localDate: null });
    const minute = day.laptops[0]!.minutes.at(-1)!;
    expect(minute.windows.map((w) => w.pictured)).toEqual([true, false]);
    const one = { ...day, laptops: [{ ...day.laptops[0]!, minutes: [minute], gaps: [] }] };
    // Numbers made afresh each time are taken out. Everything else must match, in what was sent and in what is drawn.
    return [minuteView({ pictureId: null, close: false }, minute).text, drawDay(one, { owner: 'x', showAll: true }).text, ...l.server.sent].join('\n')
      .replace(/[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}/g, 'id');
  };
  const helped = await look(help);
  expect(helped).toBe(await look('https://game.example/play'));
  expect(helped).toContain('A window was split in two. Only the half last clicked was pictured.');
  expect(helped).not.toMatch(/childline\.org|The half not in use/i);
});
