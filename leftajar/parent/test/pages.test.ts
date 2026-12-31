import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { callSites, createClient, dayUsed, DayNotes, DayView, mayPicture, type Answer, type DayView as Day, type Rules, type ShownGap } from '@leftajar/contract';
import { dateBar, drawDay, drawKey } from '../src/day.ts';
import { drawPlace, goneQuiet, laptopLine, type Known } from '../src/views.ts';
import type { Tab } from '../src/tabs.ts';
import { rowsOf, siteOf, stopsOf, latestMinute, picturesIn, type Row } from '../src/strips.ts';
import { clock, duration, sayDay, sayWhen } from '../src/times.ts';
import { steps } from '../src/care.ts';
import { drawKept, dueSoon, keeping, putAwayWords } from '../src/kept.ts';
import { desktop, minuteView } from '../src/viewer.ts';
import { orderWords } from '../src/say.ts';
import { gapWords, notice } from '../src/words.ts';
import { html } from '../src/html.ts';
import type { Held } from '../src/fun.ts';
import { drawGives, givesOf } from '../src/give.ts';
import { clockOn, drawTold, lookedLine } from '../src/told.ts';
import { sessionSheet } from '../src/sheets/session.ts';
import type { Host } from '../src/host.ts';
import { now as moment, pretendHousehold as controlled } from './control-household.ts';
import { doodle, evening, game, parts, races, usesFun, type Part } from './evening.ts';
import { gap, laptopToken, minutes, pretendHousehold, timeZone, today } from './household.ts';

const laptop = (m: ReturnType<typeof minutes>, gaps: ShownGap[] = []) => ({ deviceId: 'one', name: 'One', minutes: m, gaps });
const day = (...laptops: Day['laptops']): Day => DayView.parse({ childName: 'Juniper', localDate: today, today, days: [today], timeZone, keptDays: 7, laptops });
const nothing = () => html``;
/** One tab of the parents' page, with nothing in it that a parent can press for time. */
const tabOf = (tab: Tab, overview: Known['overview'], more: Partial<Known> = {}): string => drawPlace({
  overview, now: Date.parse('2026-12-22T16:42:00Z'), timeZone, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set(), problem: null, admin: false,
  control: { asks: nothing, time: nothing, orders: nothing, under: () => nothing, gives: nothing, look: nothing, rules: nothing }, ...more,
}, { tab, childId: null }).text;
const shape = (rows: Row[]): string[] => rows.map((r) => (r.kind === 'break' ? r.stop.gap.reason : r.pictures + ' pictures'));
const reasons = ['not-in-use', 'not-pictured', 'other-app', 'failed', 'no-room', 'no-word'] as const;

test('a long gap ends a strip, a short one stays inside it', () => {
  const rows = rowsOf(stopsOf(laptop([...minutes('10:00', 5, ['doc']), ...minutes('10:06', 4, ['doc']), ...minutes('10:20', 3, ['game'])], [gap('failed', '10:05', 1), gap('not-in-use', '10:10', 10)])));
  expect(shape(rows)).toEqual(['9 pictures', 'not-in-use', '3 pictures']);
  const [first] = rows;
  expect(first?.kind === 'strip' && first.groups.map((g) => g.stops.length)).toEqual([5, 1, 4]);
});
test('one minute gaps in a row become one, and only if the reason is the same', () => {
  const stops = stopsOf(laptop([], [gap('not-pictured', '10:00', 1), gap('not-pictured', '10:01', 6), gap('failed', '10:07', 2)]));
  expect(stops.map((s) => (s.to - s.from) / 60_000)).toEqual([7, 2]);
  expect(shape(rowsOf(stops))).toEqual(['not-pictured', 'failed']);
});
test('time the server said nothing about is not joined up as if it had been watched', () => {
  expect(shape(rowsOf(stopsOf(laptop([...minutes('10:00', 2, ['doc']), ...minutes('11:00', 2, ['doc'])]))))).toEqual(['2 pictures', '2 pictures']);
});
test('no picture is lost between the day and its strips', () => {
  const home = pretendHousehold();
  for (const days of Object.values(home.days)) for (const one of Object.values(days).flat()) {
    const inStrips = rowsOf(stopsOf(one)).flatMap((r) => (r.kind === 'strip' ? r.groups.flatMap((g) => g.stops) : [])).flatMap((s) => (s.kind === 'minute' ? picturesIn(s.minute) : []));
    expect(inStrips.map((p) => p.id)).toEqual(one.minutes.flatMap(picturesIn).map((p) => p.id));
  }
});
test('a minute with nothing pictured is shown as a gap, not hidden and not fatal', () => {
  const [one] = minutes('10:00', 1, ['doc']);
  one!.windows = one!.windows.map(({ source }) => ({ pictured: false, source }));
  expect(shape(rowsOf(stopsOf(laptop([one!, ...minutes('10:01', 2, ['doc'])]))))).toEqual(['2 pictures']);
  expect(stopsOf(laptop([one!])).map((s) => s.kind === 'gap' && s.gap.reason)).toEqual(['not-pictured']);
});
test('one page whose title gains a count of notices is still one group', () => {
  const m = minutes('10:00', 2, ['doc']);
  for (const [i, one] of m.entries()) for (const w of one.windows) if (w.pictured) w.page = { url: 'https://a.example/doc', title: ['Volcanoes', '(2) Volcanoes'][i]! };
  const [row] = rowsOf(stopsOf(laptop(m)));
  expect(row?.kind === 'strip' && row.groups.map((g) => [g.page?.title, g.stops.length])).toEqual([['Volcanoes', 2]]);
});
test('two videos at one address are two groups, and a count of notices is not a new page', () => {
  const m = minutes('10:00', 4, ['film']);
  const titles = ['Volcanoes', '(2) Volcanoes', 'Funny otters', '(3) Funny otters'];
  for (const [i, one] of m.entries()) for (const w of one.windows) if (w.pictured) w.page = { url: 'https://www.youtube.com/watch', title: titles[i]! };
  const [row] = rowsOf(stopsOf(laptop(m)));
  expect(row?.kind === 'strip' && row.groups.map((g) => [g.page?.title, g.stops.length])).toEqual([['Volcanoes', 2], ['Funny otters', 2]]);
});
test('pictures join by address and title, never by likeness', () => {
  const m = minutes('10:00', 3, ['doc']);
  for (const [i, one] of m.entries()) for (const w of one.windows) if (w.pictured) w.page = { url: i === 1 ? 'https://a.example/other' : w.page.url, title: i === 2 ? 'Renamed' : w.page.title };
  const [row] = rowsOf(stopsOf(laptop(m)));
  expect(row?.kind === 'strip' && row.groups.length).toBe(3);
});
/** Ten minutes with a document on show and something else in use: an app outside Chrome, or a window we leave out. */
const behind = (what: 'other-app' | 'not-pictured') => minutes('10:00', 10, ['doc']).map((m) => {
  const windows: typeof m.windows = m.windows.map((w) => ({ ...w, source: { ...w.source, front: false } }));
  if (what === 'other-app') return { ...m, otherAppInFront: true, windows };
  return { ...m, windows: [{ pictured: false as const, source: { ...windows[0]!.source, windowId: 99, front: true } }, ...windows] };
});
test.each(['other-app', 'not-pictured'] as const)('time with something else in front is not time on the page behind it: %s', (what) => {
  const m = behind(what);
  const [row] = rowsOf(stopsOf(laptop(m)));
  expect(row?.kind === 'strip' && row.sites).toEqual([]);
  expect(shape([row!])).toEqual(['10 pictures']); // all still there to open
  const { text } = drawDay(day(laptop(m)), { owner: 'x', showAll: true });
  expect(text).not.toMatch(/\d+ min\b/);
  expect(text.match(/data-do="open"/g)).toHaveLength(10);
  // The same words for every case, so they cannot point at a page we left out.
  expect(text.split('>Something else was in front<')).toHaveLength(11);
  expect(text).toContain('aria-label="10:00, Rivers project - Google Docs. Something else was in front"');
});
test('only the minutes with the page itself in front count towards its site', () => {
  const m = [...minutes('09:50', 10, ['doc']), ...behind('other-app'), ...minutes('10:10', 3, ['game'])];
  const [row] = rowsOf(stopsOf(laptop(m)));
  expect(row?.kind === 'strip' && row.sites).toEqual([{ site: 'docs.google.com', minutes: 10 }, { site: 'blockgames.example', minutes: 3 }]);
  expect(drawDay(day(laptop(minutes('09:50', 10, ['doc']))), { owner: 'x', showAll: true }).text).not.toContain('in front');
});
test('homework and a film side by side: the total says it counts only the one in front', () => {
  const m = minutes('10:00', 6, ['doc']);
  const film = (one: (typeof m)[number]) => ({ ...minutes('10:00', 1, ['game'])[0]!.windows[0]!, source: { ...one.windows[0]!.source, windowId: 99, front: false } });
  const beside = m.map((one, i) => (i < 4 ? { ...one, windows: [...one.windows, film(one)] } : one));
  const drawn = (all: typeof m) => drawDay(day(laptop(all)), { owner: 'x', showAll: true }).text;
  expect(drawn(beside)).toContain('More than one page was on screen for 4 min. The times above count only the one in front.');
  expect(drawn(beside)).toMatch(/docs\.google\.com <small>6 min/);
  expect(drawn(m)).not.toContain('More than one page');
});
test('the latest picture is the latest on any laptop', () => {
  expect(latestMinute(day(laptop(minutes('10:00', 3, ['doc'])), { ...laptop(minutes('09:00', 90, ['game'])), deviceId: 'two' }))?.minute.at).toBe('2026-12-22T10:29:00Z');
  expect(latestMinute(day())).toBeNull();
});

test('gaps have plain words, and an unknown one fails loudly', () => {
  for (const reason of reasons) expect(gapWords(reason).short.length).toBeLessThan(16);
  expect(() => gapWords('help-site' as never)).toThrow();
});
test('a gap does not name fewer causes than there are', () => {
  for (const cause of [/shut/, /signed out/, /not on the home Wi-Fi/, /server at home was off/]) expect(gapWords('no-word').long).toMatch(cause);
  expect(gapWords('not-pictured').long).toMatch(/still opening/);
});
test('the words are true of what a Chromebook really does', () => {
  // The launcher, the view of all open windows and an empty desk are ChromeOS's own. None of them is an app the child chose to hide in.
  for (const cause of [/launcher/, /view of all open windows/, /empty desk/, /Android app/]) expect(gapWords('other-app').long).toMatch(cause);
  // Seen on ChromeOS: Files and Settings come to us as Chrome windows, so with one in front this is not what is said.
  expect(gapWords('other-app').long).not.toMatch(/Files|Settings/);
  expect(gapWords('no-room').long).toMatch(/too long|no room/);
  expect(gapWords('not-pictured').long).toMatch(/video calls/);
  // The words cannot say one thing while the rule does another.
  for (const site of callSites) expect(mayPicture(`https://${site}/`, []), site).toBe(false);
  const told = notice(7, false, true).join(' ');
  expect(told).toMatch(/most searches naming a help service/i); // Not all: what is typed inside a chat cannot be told.
  expect(told).toMatch(/other searches/i);
});
test('a page left out looks the same wherever it is, and nothing hints which kind it was', () => {
  const drawn = (length: number): string => drawDay(day(laptop(minutes('10:00', 1, ['doc']), [gap('not-pictured', '10:01', length)])), { owner: 'x', showAll: true }).text;
  for (const text of [drawn(1), drawn(20)]) { expect(text).toContain('Not pictured'); expect(text).not.toMatch(/help|bank|password|sign-in/i); }
});
test('no jargon and no long dashes', () => {
  const home = pretendHousehold();
  const text = [drawKey().text, drawDay(day(...home.days.rowan![today]!), { owner: 'x', showAll: true }).text, ...reasons.flatMap((r) => Object.values(gapWords(r)))].join(' ').replace(/<[^>]*>/g, ' ');
  expect(text).not.toMatch(/screenshot|heartbeat|device|queue|upload|capture|monitor|session|extension/i);
  expect([...text].filter((c) => [0x2013, 0x2014].includes(c.codePointAt(0)!))).toEqual([]);
});
test('a laptop that is behind says how long Chrome can take, and one that is not says nothing of it', () => {
  const { overview } = pretendHousehold();
  const version = (running: string, newestVersion: string | null): string | undefined => {
    const [child] = overview.children;
    const children = [{ ...child!, laptops: [{ ...child!.laptops[0]!, version: running }] }];
    return /<dt>Version<\/dt><dd>(.*?)<\/dd>/.exec(tabOf('laptops', { ...overview, newestVersion, children }))?.[1];
  };
  // True before a parent has promoted the version to this child as well: the page is told only the newest that anyone has.
  expect(version('0.1.0', '0.1.1')).toBe('0.1.0, not the newest (0.1.1). Once this laptop is offered it, Chrome can take about 5 hours to fetch it. Signing out and in can be quicker.');
  expect(version('0.1.1', '0.1.1')).toBe('0.1.1, the newest');
  expect(version('0.1.2', '0.1.1')).toBe('0.1.2, which is not the one we give out');
  expect(version('0.1.0', null)).toBe('0.1.0');
});
test('a title is only ever words', () => {
  const [one] = minutes('10:00', 1, ['doc']);
  for (const w of one!.windows) if (w.pictured) w.page.title = '"><script>alert(1)</script>';
  const { text } = drawDay(day(laptop([one!])), { owner: 'x', showAll: true });
  expect(text).not.toContain('<script');
  expect(text).toContain('&lt;script&gt;');
});
test('strips held back are counted', () => {
  const many = laptop(Array.from({ length: 9 }, (_, i) => minutes(`${10 + i}:00`, 2, ['doc'])).flat());
  expect(drawDay(day(many), { owner: 'x', showAll: false }).text).toContain('Show 5 earlier strips');
  expect(drawDay(day(many), { owner: 'x', showAll: true }).text).not.toContain('earlier');
});
test('the day buttons skip empty days, and today is asked for as today', () => {
  const past: Day = { ...day(), localDate: '2026-12-19', days: ['2026-12-19', '2026-12-15'] };
  const { text } = dateBar([past], past);
  expect([...text.matchAll(/data-date="([^"]*)"/g)].map((m) => m[1])).toEqual(['2026-12-15', '']);
  expect(text).toContain('Saturday 19 December');
});

test("times are the household's, summer and winter", () => {
  expect(clock('2026-12-22T16:02:00Z', timeZone)).toBe('16:02');
  expect(clock('2027-06-07T23:02:00Z', timeZone)).toBe('00:02');
  // A computer on UK time gets those right with the zone ignored. No machine can be in both of these.
  const now = Date.parse('2026-12-22T16:42:00Z');
  expect(['Pacific/Auckland', 'America/Los_Angeles'].map((zone) => sayWhen('2026-12-22T09:05:00Z', now, zone))).toEqual(['Yesterday at 22:05', 'at 01:05']);
  expect([sayDay(today, today), sayDay('2026-12-21', today), sayDay('2026-12-19', today)]).toEqual(['Today', 'Yesterday', 'Saturday 19 December']);
  expect([1, 60, 90, 485].map((m) => duration(m * 60_000))).toEqual(['1 min', '1 h', '1 h 30 min', '8 h 5 min']);
});
test('failing pictures lead to the guide of the same name as INSTALL.md says, and that one leads on to a bad version', () => {
  const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
  const title = /^[^>]*>([^<]+)<\/a>/.exec(tabOf('laptops', { ...pretendHousehold().overview, children: pretendHousehold().overview.children.map((c) => ({ ...c, laptops: c.laptops.map((l) => ({ ...l, picturesFailing: true })) })) }).split(`<a href="${goneQuiet}"`)[1]!)?.[1];
  const install = read('../../INSTALL.md');
  expect(title).toBe(/"Pictures are having trouble", see "([^"]+)"/.exec(install)?.[1]);
  const page = install.split(/^## /m).find((part) => part.startsWith(title + '\n'));
  expect(page).toContain('"A bad version"');
  expect(install).toContain('\n## A bad version\n');
});
test('how long since a laptop was heard from', () => {
  const now = Date.parse('2026-12-22T16:42:00Z');
  const said = ['2026-12-22T16:41:00Z', '2026-12-22T16:43:00Z', '2026-12-22T16:30:00Z', '2026-12-22T09:05:00Z', '2026-12-21T20:15:00Z', '2026-12-18T20:15:00Z'].map((t) => sayWhen(t, now, timeZone));
  expect(said).toEqual(['just now', 'just now', '12 min ago', 'at 09:05', 'Yesterday at 20:15', 'Friday 18 December at 20:15']);
  // Home gone, or its answer old: "just now" would be said without knowing.
  expect(sayWhen('2026-12-22T16:41:00Z', now, timeZone, false)).toBe('at 16:41');
});
test("a laptop's version is measured against its own child's, not the newest that any child has", () => {
  const { overview } = pretendHousehold(); // Juniper's laptop has 0.1.0 and Rowan's 0.0.9.
  const said = (newest: string, ...own: (string | null | undefined)[]) => {
    const children = overview.children.map((c, i) => ({ ...c, newestVersion: own[i] }));
    const text = tabOf('laptops', { ...overview, newestVersion: newest, children });
    return [...text.matchAll(/<dt>Version<\/dt><dd>([^<]*)</g)].map((m) => m[1]);
  };
  const [upToDate, behind] = said('0.1.1', '0.1.0', '0.1.1');
  expect(upToDate).toBe('0.1.0, the newest');
  expect(behind).toMatch(/^0\.0\.9, .*0\.1\.1/);
  // Nothing released for that child: no claim either way.
  expect(said('0.1.1', null, null)).toEqual(['0.1.0', '0.0.9']);
  // A server from before each child had their own.
  expect(said('0.1.0', undefined, undefined)[0]).toBe('0.1.0, the newest');
});
test('a site is named without www or a path', () => { expect([siteOf('https://www.bbc.example/a/b'), siteOf('about:blank')]).toEqual(['bbc.example', '']); });

test('windows are placed by where they were, across two screens, with the one in use on top', () => {
  const [one] = minutes('10:00', 1, ['doc']);
  const [w] = one!.windows;
  const at = (left: number, width: number, front: boolean) => ({ pictured: false as const, source: { ...w!.source, front, area: { left, top: 0, width, height: 500 } } });
  const { text } = desktop({ ...one!, screens: [{ left: -1000, top: 0, width: 1000, height: 500 }, { left: 0, top: 0, width: 1000, height: 500 }], windows: [at(0, 500, true), at(-1000, 1000, false)] });
  expect([...text.matchAll(/class="window unseen"[^>]*left:([\d.]+)%;top:0.00%;width:([\d.]+)%/g)].map((m) => [m[1], m[2]])).toEqual([['0.00', '50.00'], ['50.00', '25.00']]);
  expect(desktop({ ...one!, screens: [], windows: [{ ...at(0, 0, true) }] }).text).not.toMatch(/NaN|Infinity/);
});

/** One minute with these windows: [number, pictured]. The two halves of a split window share a number. The first is in use. */
function minuteOf(...windows: [number, boolean][]): Day['laptops'][number]['minutes'][number] {
  const [one] = minutes('10:00', 1, ['doc']);
  const [w] = one!.windows;
  if (!w?.pictured) throw new Error('nothing pictured');
  return { ...one!, windows: windows.map(([windowId, pictured], i) => {
    const source = { ...w.source, windowId, front: i === 0 };
    return pictured ? { ...w, source, picture: { ...w.picture, id: w.picture.id + '-' + i } } : { pictured: false, source };
  }) };
}
const viewed = (m: ReturnType<typeof minuteOf>): string => minuteView({ pictureId: null, close: false }, m).text;
const inStrip = (m: ReturnType<typeof minuteOf>): string => /<time>.*?<\/time>/s.exec(drawDay(day(laptop([m])), { owner: 'x', showAll: true }).text)![0].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const split = 'A window was split in two. Only the half last clicked was pictured.';
test('the half of a split window that was not pictured is said to be half, not another window', () => {
  const m = minuteOf([1, true], [1, false]);
  expect(viewed(m)).toContain(split);
  expect(viewed(m)).not.toContain('other window');
  expect(inStrip(m)).toBe('10:00 half seen');
});
test('a window left out beside a pictured one is still another window', () => {
  const m = minuteOf([1, true], [2, false]);
  expect(viewed(m)).toContain('1 other window: not pictured.');
  expect(viewed(m)).not.toContain('split');
  expect(inStrip(m)).toBe('10:00 2 windows');
});
test('a split window with both halves left out counts once, as an unsplit one does', () => {
  const both = minuteOf([1, true], [2, false], [2, false]);
  expect(viewed(both)).toContain('1 other window: not pictured.');
  expect(viewed(both)).not.toContain('split');
  expect(inStrip(both)).toBe('10:00 2 windows');
});
test('a split window beside another says both things', () => {
  const m = minuteOf([1, true], [1, false], [2, true], [3, false]);
  expect(viewed(m)).toContain(split);
  expect(viewed(m)).toContain('1 other window: not pictured.');
  expect(inStrip(m)).toBe('10:00 3 windows, half seen');
});
test('windows all pictured say nothing about halves', () => {
  const m = minuteOf([1, true], [2, true]);
  expect(viewed(m)).not.toMatch(/split|other window/);
  expect(inStrip(m)).toBe('10:00 2 windows');
  expect(inStrip(minuteOf([1, true]))).toBe('10:00');
});

test('a small window listed inside the one in use is drawn above it, or it would not have been listed', () => {
  const [one] = minutes('10:00', 1, ['doc']);
  const [w] = one!.windows;
  if (!w?.pictured) throw new Error('nothing pictured');
  const at = (windowId: number, front: boolean, area: [number, number, number, number], pictured = false): Day['laptops'][number]['minutes'][number]['windows'][number] => {
    const [left, top, width, height] = area;
    const source = { ...w.source, windowId, front, area: { left, top, width, height } };
    return pictured ? { ...w, source, picture: { ...w.picture, id: 'p-' + windowId } } : { pictured: false, source };
  };
  /** Lefts and widths, lowest first. */
  const drawn = (...windows: ReturnType<typeof at>[]): string[] => [...desktop({ ...one!, screens: [{ left: 0, top: 0, width: 1000, height: 500 }], windows }).text.matchAll(/class="window[^>]*left:([\d.]+)%;top:[\d.]+%;width:([\d.]+)%/g)].map((m) => Number(m[1]) + ' ' + Number(m[2]));
  const big = at(1, true, [0, 0, 1000, 500], true);
  for (const pictured of [true, false]) expect(drawn(big, at(2, false, [600, 200, 300, 200], pictured))).toEqual(['0 100', '60 30']);
  // Sticking out at the side, it was behind.
  expect(drawn(at(1, true, [0, 0, 700, 500], true), at(2, false, [600, 200, 300, 200], true))).toEqual(['60 30', '0 70']);
  // Across the middle of a split window it is inside neither half, but inside the window.
  expect(drawn(at(1, true, [0, 0, 500, 500], true), at(1, false, [500, 0, 500, 500]), at(2, false, [350, 100, 300, 200], true))).toEqual(['50 50', '0 50', '35 30']);
});
test('what pictures never show is said to parent and child alike, with no hint of what a grey box is', () => {
  const text = drawKey().text.replace(/<[^>]*>/g, ' ');
  for (const missed of [/video floating in a small box/, /side panel/, /menu/, /notification/, /sound/, /floated above a bigger one/, /split in two/, /another desk/, /several desks in use, a page can be missed/, /At most eight windows/]) expect(text).toMatch(missed);
});

test('the pretend server keeps to the contract, and a child gets only their own day', async () => {
  const home = pretendHousehold();
  const call = createClient({ origin: 'http://test.invalid', token: laptopToken, fetch: home.fetch });
  expect((await call('myDay', { localDate: null })).childName).toBe('Juniper');
  await expect(call('overview', {})).rejects.toMatchObject({ code: 'forbidden' });
});
test('a full laptop: make room before a restart. A nearly full server says so, and only then', () => {
  const { overview } = pretendHousehold();
  const drawn = (more: object = {}): string => tabOf('now', { ...overview, ...more });
  expect(drawn() + tabOf('laptops', overview)).not.toMatch(/trouble|nearly full/);
  overview.children[0]!.laptops[0]!.picturesFailing = true;
  expect(drawn()).toMatch(/Pictures are having trouble\. <a href="\/leftajar\/laptops" data-go>See Laptops/);
  const text = tabOf('laptops', overview);
  // ChromeOS can delete a signed-out account when a full laptop starts, so the order of these matters.
  expect(text).toMatch(/Before you restart the laptop.*make room first.*Then restart it\./s);
  expect(text).not.toContain('Try restarting');
  expect(drawn({ homeNearlyFull: true })).toContain('The disk that keeps the pictures is nearly full.');
  expect(drawn({ homeNearlyFull: false })).not.toContain('nearly full.');
});
test('a laptop says when it first joined, unless the server is too old to say', () => {
  const { overview } = pretendHousehold();
  const drawn = (joinedAt: string | undefined): string => laptopLine({ ...overview.children[0]!.laptops[0]!, joinedAt }, null, Date.parse('2026-12-22T16:42:00Z'), timeZone).text;
  expect(drawn('2026-12-21T07:41:00Z')).toContain('<dt>First joined</dt><dd>Yesterday at 07:41</dd>');
  expect(drawn(undefined)).not.toContain('First joined');
});
const kept = { keepId: 'k1', by: 'Alex', extendedBy: null, letGoBy: null, keptAt: '2026-12-20T18:00:00Z', note: 'Unkind <b>words</b>', from: '2026-12-08T16:50:00Z', to: '2026-12-08T17:05:00Z', pictures: 16, reviewOn: '2026-12-26', goesOn: '2027-01-02' };
test('what is kept is told to the child in full: who, when, why if they said, and until when, with no button to end it', () => {
  const held: Day = { ...day(), kept: [kept] };
  const [theirs, ours] = [false, true].map((forParent) => String((drawKept(held, forParent) || { text: '' }).text).replace(/\s+/g, ' '));
  for (const text of [theirs!, ours!]) {
    for (const said of ['Tuesday 8 December, 16:50 to 17:05', '16 pictures', 'Alex kept them on Sunday 20 December', 'Unkind &lt;b&gt;words', 'Saturday 26 December', 'deleted on Saturday 2 January', 'data-date="2026-12-08"']) expect(text).toContain(said);
  }
  expect(theirs).not.toMatch(/let-go|longer"|second copy/);
  expect(ours).toMatch(/let-go.*There is no second copy/);
  expect(String((drawKept({ ...held, kept: [{ ...kept, note: null }] }, true) || { text: '' }).text)).not.toMatch(/note says|null/);
  expect(drawKept(day(), true)).toBe(false); // and with an older server, which says nothing of it
  expect([dueSoon(held).length, dueSoon({ ...held, today: '2026-12-23' }).length]).toEqual([0, 1]);
});
test('a picture is called kept inside the stretch only, both ends in', () => {
  const held: Day = { ...day(), kept: [kept] };
  expect(['16:49:59', '16:50:00', '17:05:00', '17:05:01'].map((time) => keeping(held, `2026-12-08T${time}Z`)?.keepId)).toEqual([undefined, 'k1', 'k1', undefined]);
});
test('a parent is told when to look again, and that something is locked away, whichever day is on show', () => {
  const { overview } = pretendHousehold();
  const text = tabOf('now', { ...overview, lockedAway: [{ childId: 'juniper', at: '2026-12-21T18:00:00Z', by: 'Sam', pictures: 1, addresses: ['https://pictures.example/a'] }], notPictured: [{ childId: 'juniper', address: 'https://pictures.example/a' }] }, { todays: new Map([['juniper', { ...day(), kept: [{ ...kept, reviewOn: '2026-12-23' }] }]]) });
  expect(text).toContain("1 picture from Juniper's laptop, locked away by Sam on Monday 21 December. The address: pictures.example/a. If nobody has rung the police");
  expect(text).toContain('No pictures of pictures.example/a are being kept for Juniper');
  expect(text).toContain("Juniper's kept pictures: look again by Wednesday 23 December");
});
test('locking away: close, do not copy or send, ring 999 or 101, and nothing that shames or frightens the child', () => {
  const text = steps('1 picture locked away').text;
  for (const said of [/Close this\./, /Do not copy it, photograph it or send it/, /999 if a child is in danger now, otherwise 101/, /not in trouble/]) expect(text).toMatch(said);
  expect(putAwayWords).toBe('Some pictures are put away. A grown-up will talk to you.');
  expect(putAwayWords).not.toMatch(/police|naked|sexual|rude|bad|trouble|lock/i);
});
test("the child's pictures have neither button", () => {
  const [m] = minutes('10:00', 1, ['doc']);
  expect(minuteView({ pictureId: null, close: false }, m!).text).not.toMatch(/Keep this|Lock this away/);
});

test('a laptop says which Chrome it runs, once it has told us', () => {
  const { overview } = pretendHousehold();
  const now = Date.parse('2026-12-22T16:42:00Z');
  const drawn = (more: object): string => laptopLine({ ...overview.children[0]!.laptops[0]!, chrome: undefined, ...more }, overview.newestVersion, now, timeZone).text;
  expect(drawn({ chrome: { version: '160', firstSeen: '2026-12-21T07:41:00Z' } })).toContain('<dt>Chrome</dt><dd>160, first seen Yesterday at 07:41</dd>');
  expect(drawn({})).not.toContain('<dt>Chrome</dt>');
});

/** What is said of Juniper's marked stretch, on both pages and in the sheet, with nothing drawn by a browser. */
function saidOf(home: ReturnType<typeof controlled>): { parent: string; child: string; sheet: string } {
  const kid = home.kids['juniper']!;
  const notes = DayNotes.parse({ localDate: today, claims: kid.claims, answers: kid.answers, corrections: kid.corrections, suggestions: kid.suggestions, counted: home.counted('juniper'),
    messages: [], marks: [], flags: [], toLookAt: [], notShown: [], reading: { on: false, notReadYet: 0, couldNotRead: 0 }, words: { marked: [], topics: [] } });
  const span = { deviceId: 'juniper-laptop', from: `${today}T16:08:00Z`, to: `${today}T16:16:00Z` };
  const host = { child: () => ({ name: 'Juniper', control: home.control('juniper') }), me: () => 'Alex', now: () => moment, timeZone: () => timeZone } as unknown as Host;
  const sheet = sessionSheet(host, { childId: 'juniper', deviceId: span.deviceId, from: Date.parse(span.from), to: Date.parse(span.to), day: () => null, notes: () => notes, look: () => undefined });
  return { parent: drawTold(notes, span, 'Juniper', timeZone, false).text, child: drawTold(notes, span, 'You', timeZone, false).text, sheet: sheet.body().text };
}
test('what a computer makes of a stretch is on neither page, and what was said and counted still is', () => {
  const home = controlled();
  expect(home.kids['juniper']!.suggestions.map((s) => s.says)).toEqual(['school']);
  const said = saidOf(home);
  for (const text of Object.values(said)) {
    expect(text).not.toMatch(/may be|may have|guess|cannot tell|match "volcano"/i);
    expect(text).toContain('volcano poster');
    expect(text).toContain('Counted: ');
  }
});

/** A Tuesday at home: 60 of fun, 45 free, fun shuts at 19:00. `used` is what home would answer at that moment. */
function tuesday(clock: string, played: Part[] = parts, day = '2026-12-08') {
  const { day: { laptops }, notes: known } = evening(played);
  const rules: Rules = { ...usesFun, childId: 'juniper', version: 1, startsOn: '2026-12-01', savedBy: 'Alex', savedAt: '2026-12-01T17:00:00Z',
    days: { ...usesFun.days, school: { ...usesFun.days.school, funMinutes: 60 } }, nights: { ...usesFun.nights, beforeSchool: { ...usesFun.nights.beforeSchool, funCloses: '19:00' } } };
  const notes = DayNotes.parse({ localDate: '2026-12-08', claims: [], ...known, corrections: [], suggestions: [], messages: [], marks: [], flags: [], toLookAt: [], notShown: [],
    reading: { on: false, notReadYet: 0, couldNotRead: 0 }, words: { marked: [], topics: [] } });
  const held = (): Held => ({ day, rules: [rules], orders: [], used: dayUsed(day, notes.counted, rules, notes) });
  const view = { ...pretendHousehold().days.juniper!, localDate: '2026-12-08', today: day, timeZone, laptops } as DayView;
  const gives = () => givesOf({ day: view, notes, held: held(), by: 'Alex', at: `${day}T${clock}:00Z` });
  return { view, notes, rules, held, gives, page: () => (drawGives(gives(), { day: view, owner: 'juniper', today: day }) || html``).text };
}
const buttons = (page: string): string[] => [...page.matchAll(/<button[^>]*data-do="give-back"[^>]*>(.*?)<\/button>/gs)].map(([, words]) => words!);
const given = (from: string, to: string, by: string, says: Answer['says'] = 'school', time = '17:35'): Answer =>
  ({ id: by + from + time, childId: 'juniper', deviceId: 'a', from: `2026-12-08T${from}:00Z`, to: `2026-12-08T${to}:00Z`, says, by, at: `2026-12-08T${time}:00Z` });

test('under the day, each stretch has the time, a picture, and one button that says what it gives and until when', () => {
  const { page, notes } = tuesday('17:15');
  expect(buttons(page())).toEqual(['Give 20 back, fun until 18:05', 'Give 20 back, fun until 18:05', 'Give 10 back, fun until 17:55']);
  expect(page()).toContain('15:45 to 16:30, 45 min');
  expect(page().match(/data-do="open"/g)).toHaveLength(3);
  notes.answers.push(given('16:40', '17:00', 'Alex', 'school', '17:14'));
  const after = page();
  expect(buttons(after)).toEqual(['Give 10 back, fun until 18:15']);
  expect(after).toContain('Alex gave this back.');
  expect(after).toContain('Nothing left to give back.');
  for (const site of ['doodle.example', 'tableracers.example', 'games.example']) expect(after).toContain(site); // Sam still sees every row
});
test('nothing about a stretch is called school, own interest or play, on the page or in the sheet', () => {
  const evening = tuesday('17:15');
  evening.notes.answers.push(given('15:45', '16:30', 'Alex', 'own-interest'), given('15:45', '16:30', 'Sam', 'not-sure'), given('16:40', '17:00', 'Sam'));
  const span = { deviceId: 'a', from: '2026-12-08T15:45:00Z', to: '2026-12-08T17:15:00Z' };
  const host = { child: () => ({ name: 'Juniper', control: { ...evening.held(), orders: [] } }), me: () => 'Alex', now: () => '2026-12-08T17:15:00Z', timeZone: () => timeZone } as unknown as Host;
  const sheet = sessionSheet(host, { childId: 'juniper', deviceId: 'a', from: Date.parse(span.from), to: Date.parse(span.to), day: () => evening.view, notes: () => evening.notes, look: () => undefined });
  const all = [evening.page(), drawTold(evening.notes, span, 'Juniper', timeZone, false, [], true).text, sheet.title() + sheet.body().text + sheet.foot!().text + sheet.main()!.words];
  for (const text of all) expect(text.replace(/[a-z-]+="[^"]*"/g, '')).not.toMatch(/\bschool|own interest|\bplay|not sure|homework/i);
  expect(all[1]).toContain('Sam gave part of this back.');
  expect(all[2]).toContain('data-tap="part"');
});
test('late, the button says so first', () => {
  expect(buttons(tuesday('18:50').page())[0]).toBe('Give 20 back, for tomorrow'); // 30 of fun are left, and ten minutes of evening
  const played: Part[] = [...parts, [game, '17:15', 30, 'fun']];
  expect(buttons(tuesday('18:20', played).page())[0]).toBe('Give 20 back, fun until 18:40');
  expect(buttons(tuesday('18:50', played).page())[0]).toBe('Give 20 back: 10 today, 10 tomorrow');
  expect(buttons(tuesday('18:50', played, '2026-12-09').page())[0]).toMatch(/^Give 20 back/);
});
test('minutes after a press are said as that, and cost nothing', () => {
  const page = tuesday('19:30', [[races, '19:00', 23, 'school', 'press']]).page();
  expect(page).toContain('Carried on after fun ended, 23 min.');
  expect(buttons(page)).toEqual([]);
});
test('counted time with no picture is one row, and gives back all of it at once', () => {
  const evening = tuesday('17:15');
  evening.view.laptops = [];
  expect(evening.page()).toContain('Other counted time, no picture');
  expect(buttons(evening.page())).toEqual(['Give 30 back, fun until 18:15']);
  expect(evening.gives()[0]!.spans.map((s) => s.from.slice(11, 16))).toEqual(['15:45', '16:40', '17:05']);
  expect(evening.page()).not.toContain('data-do="open"');
});
test('a day from before the parents chose is drawn as it was', () => {
  const evening = tuesday('17:15');
  evening.rules.unlistedAfter = undefined;
  expect(clockOn(evening.notes, evening.held())).toBe(false);
  // What was in force that day, and not what is now.
  evening.rules.unlistedAfter = 'uses-fun';
  evening.rules.startsOn = '2026-12-09';
  expect(clockOn(evening.notes, evening.held())).toBe(false);
  expect(clockOn({ ...evening.notes, unlistedAfter: 'uses-fun' }, evening.held())).toBe(true);
});

test('a site on no list has two buttons, once, and neither says what the time was', () => {
  const evening = tuesday('17:15', [...parts, [doodle, '17:15', 5, 'trust']]);
  const has = (page: string, what: string): string[] => [...page.matchAll(new RegExp(`data-do="${what}"[^>]*data-site="([^"]*)"`, 'g'))].map(([, site]) => site!);
  const page = evening.page();
  expect(page).toContain('Fun from now, today');
  expect(page).toContain('Put on a list');
  expect([has(page, 'fun-from-now'), has(page, 'put-on-list')]).toEqual([['doodle.example', 'tableracers.example'], ['doodle.example', 'tableracers.example']]); // the game is listed
  evening.rules.sites = [...evening.rules.sites, { domain: 'doodle.example', path: null, kind: 'either' }];
  expect(has(evening.page(), 'put-on-list')).toEqual(['tableracers.example']);
});
test('a site made fun for today reads as that, on both pages', () => {
  const at = '2026-12-22T16:42:00Z';
  const what = { kind: 'open-site' as const, site: { domain: 'doodle.example', path: null }, as: 'just-play' as const, from: at };
  expect(orderWords({ id: 'o', by: 'Alex', at, what: { ...what, to: '2026-12-23T04:00:00Z' } }, timeZone, at)).toBe('doodle.example uses fun time until the end of today');
});
test('the child reads which parents looked at a day, and nothing of who did not', () => {
  expect([lookedLine({ lookedBy: ['Alex'] }), lookedLine({ lookedBy: ['Alex', 'Sam'] })]).toEqual(['Alex looked at this day.', 'Alex and Sam looked at this day.']);
  expect([lookedLine({ lookedBy: [] }), lookedLine({})]).toEqual([null, null]);
});
