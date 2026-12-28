import { expect, it, onTestFinished, vi } from 'vitest';
import { homework, Laptop } from './laptop.ts';

// On a whole laptop: homework, then a search for help in the same tab, then homework again.

/** Everything that left the laptop or is held on it. */
const everything = (l: Laptop): string =>
  JSON.stringify([l.server.sent, l.chrome.local.kept, l.chrome.session.kept, [...l.shelf.kept.values()], [...l.shelf.minutes.values()], l.chrome.title]);

it.each([true, false])('leaves no trace of a search for help made after homework (home answers: %s)', async (online) => {
  const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  onTestFinished(() => { warned.mockRestore(); });
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(1);
  l.server.gaps.clear();
  const pictures = l.chrome.captures.length;
  l.online = online;

  Object.assign(tab, { url: 'https://www.google.com/search?q=childline', title: 'childline - Google Search' });
  l.chrome.events.onUpdated.emit(tab.id, { status: 'complete', url: tab.url });
  await l.pass(1);
  expect(l.chrome.captures).toHaveLength(pictures);
  expect(l.shelf.minutes.size).toBe(0);
  expect(everything(l) + JSON.stringify(warned.mock.calls)).not.toMatch(/childline|google\.com\/search/i);

  l.online = true;
  tab.url = homework;
  tab.title = 'A page';
  await l.pass(1);
  expect(l.gaps).toEqual(['not-pictured 1']);
  expect(l.server.minutes.flatMap((m) => m.windows)).toMatchObject([{ page: { url: homework } }, { page: { url: homework } }]);
  expect(everything(l)).not.toMatch(/childline/i);
});
