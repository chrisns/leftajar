import { expect, test } from 'vitest';
import { builtInSites, closest, whatIsWrongWith } from '@leftajar/contract';
import { decide } from '@leftajar/rules';
import { edited, firstRules, setSite } from '../src/saving.ts';

const first = firstRules('Europe/London', '2026-12-22');
const kindIn = ({ sites, unlisted } = first) => (url: string) => closest([...builtInSites, ...sites], url)?.kind ?? unlisted;

test('Cloudgame and YouTube are fun from the first save, and nothing near them is', () => {
  const want = {
    'https://luna.amazon.co.uk/': 'just-play', 'https://luna.amazon.com/game/x': 'just-play', 'https://www.amazon.co.uk/luna/landing': 'just-play',
    'https://www.amazon.com/luna': 'just-play', 'https://playluna.tv/': 'just-play',
    'https://www.youtube.com/watch?v=1': 'play', 'https://m.youtube.com/': 'play', 'https://www.youtube-nocookie.com/embed/x': 'play',
    'https://www.amazon.co.uk/dp/x': first.unlisted, 'https://docs.google.com/document/d/x/edit': 'school', 'https://accounts.youtube.com/': 'neutral',
  };
  expect(Object.fromEntries(Object.keys(want).map((url) => [url, kindIn()(url)]))).toEqual(want);
  expect(whatIsWrongWith(first)).toBeNull();
});
test('a parent who shuts YouTube shuts all of it', () => {
  const shut = edited(first, [setSite({ domain: 'youtube.com', path: null }, 'closed')]);
  expect(['https://www.youtube.com/watch?v=1', 'https://www.youtube-nocookie.com/embed/x'].map(kindIn(shut))).toEqual(['closed', 'closed']);
});
/** A Monday in term, 15:30 to 04:00, with "For school" pressed and kept running: how many minutes the page is open. */
function minutesOpen(url: string): number {
  const [day, start] = ['2027-01-11', Date.parse('2027-01-11T15:30:00Z')];
  const iso = (minute: number) => new Date(start + minute * 60_000).toISOString();
  const rules = { ...first, childId: 'juniper', version: 1, startsOn: '2026-12-23', savedBy: 'Alex', savedAt: '2026-12-22T16:42:00Z' };
  const used = { day, funSeconds: 0, trustSeconds: 0 };
  const claim = { id: 'c', button: 'for-school' as const, from: iso(0), to: iso(750), pressedAt: iso(0), finishedAt: null, words: null, page: null };
  let open = 0;
  for (let minute = 0; minute < 750; minute += 1) {
    const { shut, uses } = decide({ url, now: iso(minute), rules, orders: [], used, claim });
    if (shut) continue;
    open += 1;
    if (uses === 'fun') used.funSeconds += 60; else if (uses === 'trust') used.trustSeconds += 60;
  }
  return open;
}
test('an untouched first save: "For school" does not keep Cloudgame open all evening', () => {
  const funMinutes = first.days.school.funMinutes;
  expect(minutesOpen('https://luna.amazon.co.uk/x'), 'Cloudgame gets the school day\'s fun and no more').toBe(funMinutes);
  expect(minutesOpen('https://www.youtube.com/watch?v=1'), 'so does YouTube, when the claim was for another page').toBe(funMinutes);
  expect(minutesOpen('https://docs.google.com/document/d/x/edit'), 'homework').toBe(750);
  expect(minutesOpen('https://www.childline.org.uk/'), 'a help site').toBe(750);
});
