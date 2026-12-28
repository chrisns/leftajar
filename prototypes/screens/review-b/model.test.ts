import { describe, expect, test } from 'vitest';
import { addMinutes, Day, standingLabel, type Label } from '#contract';
import { day as nell } from '#fixtures';
import { days, waiting } from './placeholder/days.ts';
import { placeholderServer } from './placeholder/server.ts';
import { Household } from './src/household.ts';
import {
  answerOf, barsOf, coveredEvents, isFiltering, markWords, matching, messagesIn, nearestPicture, noFilter, reasonsFor, sitesIn, stretchesOf, tilesOf, timeOf, undoAnswers,
} from './src/model.ts';
import { flagPlaces } from './src/ruler.ts';

const at = (time: string): string => '2026-12-15T' + time + ':00Z';
const monday = days.find((d) => d.childId === 'nell' && d.localDate === '2026-12-14')!;
const times = (ids: Iterable<string>, day = nell): string[] => [...ids].map((id) => timeOf(day.events.find((e) => e.id === id)!.minute));

test('every invented day fits the contract, and no picture id is used twice', () => {
  for (const d of days) expect(Day.parse(d)).toEqual(d);
  const ids = [...days.flatMap((d) => d.events), ...[...waiting.values()].flat()].flatMap((e) => e.pictures.map((p) => p.id));
  expect(new Set(ids).size).toBe(ids.length);
  for (const me of [{ role: 'parent', name: 'Jo' }, { role: 'child', childId: 'kit' }] as const) expect(Household.safeParse(placeholderServer().household(me)).success).toBe(true);
});

test('times are the family\'s, in summer too', () => {
  expect(timeOf('2026-12-15T16:02:00Z')).toBe('16:02');
  expect(timeOf('2026-07-15T16:02:00Z')).toBe('17:02');
});

describe('folding', () => {
  const tiles = tilesOf(nell, nell.sessions[0]!.cells, null, false);
  test('a new or missing comment always starts a new tile, and so does a page that could not be read', () => {
    expect(tiles.slice(0, 5).map((t) => (t.kind === 'pictures' ? t.events.map((e) => timeOf(e.minute)) : null))).toEqual([['16:02'], ['16:03'], ['16:04'], ['16:05'], ['16:06']]);
    const tudor = tilesOf(monday, monday.sessions[1]!.cells, null, false).slice(0, 3).map((t) => (t.kind === 'pictures' ? t.events.length : 0));
    expect(tudor).toEqual([2, 5, 8]);
  });
  test('no picture is lost by folding', () => {
    for (const d of days) for (const s of d.sessions) for (const unfold of [true, false]) {
      expect(tilesOf(d, s.cells, null, unfold).flatMap((t) => (t.kind === 'pictures' ? t.events.map((e) => e.id) : []))).toEqual(s.cells.flatMap((c) => (c.kind === 'pictures' ? c.eventIds : [])));
    }
  });
  test('a help site and a failed picture make one gap with nothing to tell them apart', () => {
    expect(tiles[5]).toEqual({ kind: 'gap', from: at('16:07'), minutes: 2, outsideChrome: false });
  });
});

describe('finding', () => {
  test('page names, sites and the child\'s own words are searched; what people wrote is not', () => {
    const find = (text: string): number => matching(nell, { ...noFilter, text }).size;
    expect(find('lava')).toBe(6);
    expect(find('VOLCANOFACTS')).toBe(8);
    expect(find('poster')).toBe(13);
    expect(find('rubbish')).toBe(0);
    expect(find('linden')).toBe(0);
  });
  test('site and reason narrow each other', () => {
    expect(matching(nell, { ...noFilter, site: 'docs.google.com', reason: 'homework' }).size).toBe(2);
    expect(times(matching(nell, { ...noFilter, reason: 'marked' }))).toEqual(['16:04']);
    expect(isFiltering({ ...noFilter, text: '  ' })).toBe(false);
  });
  test('gaps never match, and no reason names one', () => {
    for (const d of days) for (const id of matching(d, noFilter)) expect(d.events.find((e) => e.id === id)!.pictures.length).toBeGreaterThan(0);
    expect(nell.events.flatMap((e) => [...reasonsFor(nell, e)]).join(' ')).not.toMatch(/gap|missing|private|outside/);
  });
  test('sites are counted by picture', () => {
    expect(sitesIn([nell])[0]).toEqual({ site: 'volcanofacts.example', pictures: 8 });
  });
});

describe('covering and flags', () => {
  test('the picked picture and the same words nearby are covered, the rest is not', () => {
    expect(times(coveredEvents(nell))).toEqual(['16:04', '16:05']);
    expect(times(coveredEvents(days.find((d) => d.childId === 'kit' && d.flags.length > 0)!), days.find((d) => d.childId === 'kit' && d.flags.length > 0)!)).toEqual(['17:05']);
  });
  test('the marker sits on the picture the child picked, not on when they told', () => {
    expect(flagPlaces(nell)).toEqual([{ minute: at('16:04'), byChild: true }]);
  });
});

describe('homework or personal', () => {
  const session = nell.sessions[0]!;
  test('a sitting is cut where answers change, and a piece with no picture joins its neighbour', () => {
    expect(stretchesOf(nell, session).map((s) => timeOf(s.span.from) + ' ' + timeOf(s.span.to))).toEqual(['16:02 16:09', '16:09 16:16', '16:16 16:23']);
    expect(stretchesOf({ ...nell, labels: [] }, session).length).toBe(1);
    expect(stretchesOf({ ...nell, labels: [] }, session, [at('16:12'), at('19:00')]).length).toBe(2);
  });
  test('undo leaves every minute with the answer that stood before', () => {
    const add = (labels: readonly Label[], person: string | null, list: ReturnType<typeof undoAnswers>): Label[] => [...labels, ...list.map((u, i): Label => ({
      id: 'u' + i, childId: 'nell', span: u.span, label: u.label, at: '2026-12-15T20:00:00Z', setBy: person ? { who: 'parent', name: person } : { who: 'child', words: u.words },
    }))];
    const span = { deviceId: 'laptop-1', from: at('16:02'), to: at('16:23') };
    for (const person of ['Jo', 'Mal', null]) {
      const tapped = add(nell.labels, person, [{ span, label: 'personal', words: null }]).map((l) => (l.id === 'u0' ? { ...l, id: 'tap', at: '2026-12-15T19:00:00Z' } : l));
      const undone = add(tapped, person, undoAnswers(nell.labels, person, span));
      for (let m = span.from; m < span.to; m = addMinutes(m, 1)) {
        const says = (labels: Label[]): string => { const l = standingLabel(labels, 'laptop-1', m)?.label ?? 'not-sure'; return l; };
        expect([m, says(undone)]).toEqual([m, says(nell.labels)]);
      }
      expect(answerOf(undone, null, 'laptop-1', at('16:10'))?.setBy).toEqual({ who: 'child', words: 'volcano poster' });
    }
  });
});

describe('ruler', () => {
  test('no bar where there was no picture', () => {
    const bars = barsOf(nell, null);
    expect(bars.map((b) => timeOf(b.from) + '-' + timeOf(b.to) + ' ' + b.paint)).toEqual(['16:02-16:07 unsaid', '16:09-16:16 homework', '16:16-16:22 personal', '16:22-16:23 outside', '16:39-16:42 personal']);
  });
  test('the nearest picture is found, among matches only when filtering', () => {
    expect(timeOf(nearestPicture(nell.events, at('16:30'), null)!.minute)).toBe('16:21');
    expect(timeOf(nearestPicture(nell.events, at('16:30'), matching(nell, { ...noFilter, site: 'docs.google.com' }))!.minute)).toBe('16:14');
    expect(nearestPicture(nell.events, at('16:30'), new Set())).toBeNull();
  });
});

describe('messages', () => {
  test('each is listed once, where it was first seen', () => {
    const first = new Set(monday.sessions[1]!.cells.flatMap((c) => (c.kind === 'pictures' ? c.eventIds : [])));
    expect(messagesIn(monday, first)[0]!.rows.map((r) => (r.row.from === 'page' ? r.row.message.text : ''))).toEqual(['haha you idiot, see you at swimming', 'we voted', 'its better when you are not here']);
    const [, second] = stretchesOf(nell, nell.sessions[0]!);
    expect(messagesIn(nell, new Set(second!.cells.flatMap((c) => (c.kind === 'pictures' ? c.eventIds : []))))).toEqual([]);
  });
  test('marking keeps every letter and treats odd words as plain text', () => {
    expect(markWords('a (b) c', ['(b)'])).toEqual([{ text: 'a ', marked: false }, { text: '(b)', marked: true }, { text: ' c', marked: false }]);
    expect(markWords('Rubbish, rubbish', ['rubbish']).map((p) => p.text).join('')).toBe('Rubbish, rubbish');
    expect(markWords('plain', [])).toEqual([{ text: 'plain', marked: false }]);
  });
});
