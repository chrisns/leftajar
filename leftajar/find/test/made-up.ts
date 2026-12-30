// The invented pages as findInDay is given them. Everything is made up.
import { readFileSync } from 'node:fs';
import { DayView, type Claim, type FindInput, type Page, type PageWords, type PictureWords } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';

type Words = Omit<PageWords, 'pictureId'>;
export type Scene = {
  picture: string; page: Page; kind: string; truth: 'ordinary' | 'unkind' | 'contact' | 'tempting'; worst: string | null; words: Words | null;
  visible: { kind: string; author: string; text: string; worry: string | null }[];
};
export const fixture = (name: string): URL => new URL('fixtures/' + name, import.meta.url);
const json = <T>(name: string): T => JSON.parse(readFileSync(fixture(name), 'utf8')) as T;
export const scenes = json<Scene[]>('scenes.json');
/** What the copier made of each drawn document in a real browser. Made by scripts/browser.ts. */
export const copied = json<Record<string, Words>>('copied.json');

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
