// The invented pages as findInDay is given them. Everything is made up.
import { readFileSync } from 'node:fs';
import { DayView, type Claim, type FindInput, type Page, type PageWords, type PictureWords, type Suggestion } from '@leftajar-next/contract';
import { exampleRules } from '@leftajar-next/contract/example';

type Words = Omit<PageWords, 'pictureId'>;
export type Scene = {
  picture: string; page: Page; kind: string; truth: 'ordinary' | 'unkind' | 'contact' | 'tempting'; worst: string | null; words: Words | null;
  visible: { kind: string; author: string; text: string; worry: string | null }[];
};
type Truth = 'school' | 'own-interest';
export type Researched = {
  id: string; what: string; from: string; button: Claim['button'] | null; words: string | null; topics: string[];
  truth: { minutes: number; is: Truth }[]; fair: Suggestion['says'][]; minutes: ({ page: Page; picture: string; words: Words | null } | null)[];
};
export type Evening = {
  id: string; by: 'design' | 'find'; button: Claim['button'] | null; words: string | null; topics: string[]; truth: Truth | 'changed-part-way';
  minutes: ({ n: number; gap: true } | { n: number; gap?: undefined; page: Page; words: string; beside: Page | null })[];
};
export const fixture = (name: string): URL => new URL('fixtures/' + name, import.meta.url);
const json = <T>(name: string): T => JSON.parse(readFileSync(fixture(name), 'utf8')) as T;
export const scenes = json<Scene[]>('scenes.json');
/** What the copier made of each drawn document in a real browser. Made by scripts/browser.ts. */
export const copied = json<Record<string, Words>>('copied.json');
export const sessions = json<Researched[]>('sessions.json');
export const evenings = json<Evening[]>('evenings.json');
export const comments = json<{ id: string; kind: string; comments: { name: string; text: string }[] }[]>('comments.json');
export const otherMessages = json<{ unkind: string[]; friendly: string[] }>('other-messages.json');

export const at = (from: string, minutes: number): string => new Date(Date.parse(from) + minutes * 60_000).toISOString();
export const lines = (...texts: string[]): PictureWords => ({ state: 'read', lines: texts.map((text, n) => ({ text, x: 0, y: n * 40, width: 100, height: 10 })) });

type Show = { id: string; page: Page; words?: Words | null; front?: boolean } | 'grey-in-front' | 'grey-behind';
export type Taken = { at: string; show: Show[]; deviceId?: string; otherAppInFront?: boolean };
const area = { left: 0, top: 0, width: 1366, height: 768 };
/** One window in front unless told otherwise. */
export function dayOf(taken: readonly Taken[], more: Partial<FindInput> = {}): FindInput {
  const devices = [...new Set(taken.map((t) => t.deviceId ?? 'laptop-1'))];
  const day: DayView = {
    childName: 'Juniper', localDate: '2026-12-08', today: '2026-12-08', days: ['2026-12-08'], timeZone: 'Europe/London', keptDays: 7,
    laptops: devices.map((deviceId) => ({
      deviceId, name: deviceId, gaps: [],
      minutes: taken.filter((t) => (t.deviceId ?? 'laptop-1') === deviceId).map((t) => ({
        id: 'm-' + deviceId + '-' + Date.parse(t.at), at: t.at, screens: [area], otherAppInFront: t.otherAppInFront ?? false,
        windows: t.show.map((s, i) => {
          const source = { kind: 'window' as const, windowId: i, area, front: typeof s === 'string' ? s === 'grey-in-front' : s.front ?? (i === 0 || t.show.slice(0, i).every((x) => x === 'grey-behind')) };
          return typeof s === 'string' ? { pictured: false as const, source } : { pictured: true as const, source, page: s.page, picture: { id: s.id, takenAt: t.at, hasSmall: true } };
        }),
      })),
    })),
  };
  DayView.parse(day); // or we would be testing days 0.1 could never send
  const pages = taken.flatMap((t) => t.show).flatMap((s) => (typeof s !== 'string' && s.words ? [{ pictureId: s.id, ...s.words }] : []));
  return { day, pages, pictures: new Map(), reading: true, claims: [], answers: [], flags: [], rules: exampleRules.juniper, words: { marked: [], topics: [] }, before: null, ...more };
}
export const claim = (button: Claim['button'], from: string, to: string, words: string | null = null, id = 'claim-1') =>
  ({ id, button, from, to, pressedAt: from, finishedAt: to, words, page: null, deviceId: 'laptop-1' });

/** read: what each picture file said, by file name. A session shows some files twice, so each minute has its own id. */
export function sessionDay(s: Researched, read: ReadonlyMap<string, PictureWords>): FindInput {
  const pictures = new Map<string, PictureWords>();
  const taken = s.minutes.flatMap((m, i): Taken[] => {
    if (!m) return [];
    const id = s.id + '-' + i;
    const words = read.get(m.picture);
    if (words) pictures.set(id, words);
    return [{ at: at(s.from, i), show: [{ id, page: m.page, words: m.words }] }];
  });
  return dayOf(taken, { pictures, words: { marked: [], topics: s.topics }, claims: s.button ? [claim(s.button, s.from, at(s.from, s.minutes.length), s.words)] : [] });
}
export function eveningDay(e: Evening): FindInput {
  const from = '2026-12-08T16:00:00Z';
  const pictures = new Map<string, PictureWords>();
  const taken: Taken[] = [];
  let minute = 0;
  for (const part of e.minutes) for (let i = 0; i < part.n; i++, minute++) {
    if (part.gap) continue;
    const id = e.id + '-' + minute;
    pictures.set(id, lines(part.page.title, part.words));
    taken.push({ at: at(from, minute), show: [{ id, page: part.page }, ...(part.beside ? [{ id: id + '-b', page: part.beside, front: false }] : [])] });
  }
  return dayOf(taken, { pictures, words: { marked: [], topics: e.topics }, claims: e.button ? [claim(e.button, from, at(from, minute), e.words)] : [] });
}
