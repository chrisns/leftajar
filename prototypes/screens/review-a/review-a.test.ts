import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Day, routes, type RouteName, type StoredEvent } from '#contract';
import { day as fixtureDay, pictureNameOf } from '#fixtures';
import { practiceDays } from './practice/days.ts';
import { fixturePractice, NotBuilt, practiceServer } from './practice/server.ts';
import { activitiesOf, answerFor, canGiveBack, claimsOf, coveredEvents, flagsForMe, foldFilm, framesOf, newsOfDay, type Activity } from './src/logic.ts';
import { stretch, titles } from './src/words.ts';

const at = (time: string): string => `2026-12-15T${time}:00Z`;
const open = async (child = 'nell', server = practiceServer(() => 'AAAA')) => ({ server, day: await server.api('day', { childId: child, localDate: '2026-12-15' }) });
const activities = (day: Day): Activity[] => day.sessions.flatMap((s) => activitiesOf(s, day)).filter((p) => p.kind === 'activity');
const clockOf = (server: ReturnType<typeof practiceServer>, child = 'nell') => server.household.clock(child, '2026-12-15')!;

describe('activities', () => {
  test('going back and forth is one activity, and the game after it is another', async () => {
    const { day } = await open();
    expect(activities(day).slice(0, 3).map((a) => [stretch(a.span), titles(a.pages)])).toEqual([
      ['16:02 to 16:06', 'Rivers project'], ['16:09 to 16:15', 'Inside a volcano, with Rivers project'], ['16:16 to 16:27', 'Lava castle']]);
  });
  test('every minute of every session is in exactly one part, in order', async () => {
    for (const child of ['nell', 'kit']) {
      const { day } = await open(child);
      for (const session of day.sessions) {
        expect(activitiesOf(session, day).flatMap((p) => p.frames)).toEqual(framesOf(session, day));
      }
    }
  });
  test('a page that comes back after more than five minutes does not swallow what happened between', async () => {
    const { day } = await open();
    const [doc] = day.events;
    const game = day.events.find((e) => e.id === 'e-nell-1616')!;
    const move = (e: StoredEvent, minute: number): StoredEvent => {
      const time = '15:' + String(minute).padStart(2, '0');
      return { ...e, id: 'm' + minute, minute: at(time), takenAt: `2026-12-15T${time}:30.000Z` };
    };
    const events = [move(doc!, 0), ...Array.from({ length: 9 }, (_, i) => move(game, i + 1)), move(doc!, 10)];
    const session = { deviceId: 'nell-laptop', from: at('15:00'), to: at('15:11'), strips: [], cells: events.map((e) => ({ kind: 'pictures' as const, minute: e.minute, eventIds: [e.id] })) };
    expect(activitiesOf(session, { ...day, events })).toHaveLength(3);
  });
});

describe('the film', () => {
  test('folding never hides a new message, a gap, a failed read or a grey box, and loses no picture', async () => {
    const { day } = await open();
    const news = newsOfDay(day);
    for (const session of day.sessions) {
      const tiles = foldFilm(framesOf(session, day), news, coveredEvents(day));
      expect(tiles.flatMap((t) => (t.kind === 'fold' ? t.frames : [t.frame]))).toEqual(framesOf(session, day));
      for (const tile of tiles) {
        if (tile.kind !== 'fold') continue;
        for (const frame of tile.frames) {
          expect(frame.kind).toBe('picture');
          if (frame.kind !== 'picture') continue;
          expect(news.get(frame.event.id)).toEqual({ fresh: [], gone: [], unreadable: false, newPage: false });
          expect(frame.event.windows.every((w) => w.shown)).toBe(true);
        }
      }
    }
  });
  test('a message is new once, and gone only after a later successful read', async () => {
    const { day } = await open();
    const news = newsOfDay(day);
    expect(news.get('e-nell-1604')!.fresh.map((m) => m.text)).toEqual(['your part is rubbish, go away']);
    expect(news.get('e-nell-1605')!.fresh.map((m) => m.text)).toEqual(['that is not kind']);
    expect(news.get('e-nell-1606')!.gone.map((m) => m.text)).toEqual(['your part is rubbish, go away']);
    expect(news.get('e-nell-1612')!.gone, 'the panel was shut').toEqual([]);
    expect(news.get('e-nell-1603')).toMatchObject({ unreadable: true, gone: [] });
  });
  test('pictures joined to the child\'s flag are covered, and no others', async () => {
    const { day } = await open();
    expect([...coveredEvents(day)].sort()).toEqual(['1705', '1706', '1707', '1708', '1709', '1710', '1712', '1713', '1714'].map((t) => 'e-nell-' + t));
  });
});

describe('homework or own interest', () => {
  test('counts only pictured minutes that used play time', async () => {
    const { day, server } = await open();
    const [rivers, volcano, game] = activities(day);
    expect([rivers, volcano, game].map((a) => canGiveBack(day, a!, clockOf(server)))).toEqual([0, 5, 12]);
    const withGapsCounted = { ...clockOf(server), counted: [...clockOf(server).counted, at('16:07'), at('16:28')] };
    expect(canGiveBack(day, game!, withGapsCounted)).toBe(12);
  });
  test('a claim is open until every part is answered', async () => {
    const { server, day } = await open();
    const [claim] = claimsOf(day, 'Jo');
    expect(claim).toMatchObject({ open: true, parts: [{}, {}] });
    for (const [i, part] of claim!.parts.entries()) {
      await server.api('label', { id: 'x' + i, childId: 'nell', span: part.span, label: 'not-sure' });
      expect(claimsOf((await open('nell', server)).day, 'Jo')[0]!.open).toBe(i === 0);
    }
  });
  test('the day from ../fixtures, already answered by Jo, has nothing open and nothing left to give', () => {
    const server = practiceServer(() => 'AAAA', [fixturePractice(fixtureDay, pictureNameOf)], 'Mal');
    return server.api('day', { childId: 'nell', localDate: '2026-12-15' }).then((day) => {
      expect(claimsOf(day, 'Mal').filter((c) => c.open)).toEqual([]);
      expect(flagsForMe(day, 'Mal')).toEqual([]);
      const volcano = activities(day).find((a) => a.span.from === at('16:09'))!;
      expect(answerFor(day, volcano, 'Mal')).toMatchObject({ stands: { setBy: { name: 'Jo' }, label: 'homework' }, mine: null });
      expect(canGiveBack(day, volcano, clockOf(server))).toBe(0);
    });
  });
});

describe('the practice server', () => {
  test('refuses more minutes than were counted, a second helping, and taking', async () => {
    const { server, day } = await open();
    const span = activities(day)[1]!.span;
    const give = (id: string, minutes: number, kind: 'give-back' | 'take' = 'give-back') =>
      server.api('correctMinutes', { id, childId: 'nell', span, labelId: 'mine', kind, minutes, appliesOn: '2026-12-15', suggestionShown: null });
    await expect(give('c0', 5)).rejects.toThrow('own label');
    await server.api('label', { id: 'mine', childId: 'nell', span, label: 'homework' });
    await expect(give('c1', 6)).rejects.toThrow('More minutes than were counted');
    await expect(give('c1', 5, 'take')).rejects.toThrow('turned off');
    await give('c1', 5);
    await expect(give('c2', 1)).rejects.toThrow('More minutes than were counted');
    await give('c1', 5);
    expect((await open('nell', server)).day.corrections).toHaveLength(1);
  });
  test('what it does not do, it refuses out loud', async () => {
    const { server } = await open();
    const built: RouteName[] = ['day', 'picture', 'label', 'correctMinutes', 'flag', 'sawFlag', 'keep', 'renewKeep', 'releaseKeep', 'lockAway', 'lockedAway'];
    for (const route of Object.keys(routes) as RouteName[]) if (!built.includes(route)) await expect(server.api(route, {} as never)).rejects.toThrow(NotBuilt);
  });
  test('its picture facts match the drawings on disk', async () => {
    const { createHash } = await import('node:crypto');
    const { practiceFacts } = await import('./practice/pictures.generated.ts');
    for (const [name, fact] of Object.entries(practiceFacts)) {
      expect(createHash('sha256').update(readFileSync(new URL(`./practice/pictures/${name}.jpg`, import.meta.url))).digest('hex')).toBe(fact.sha256);
    }
    expect(practiceDays()).toHaveLength(2);
  });
});
