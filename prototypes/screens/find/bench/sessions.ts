// Turns a short written description of an evening into the events a laptop would have sent.
import { readFileSync } from 'node:fs';
import { addMinutes, describePage, StoredEvent, type Label, type Page, type Site, type Suggestion } from '#contract';
import { suggestDay, type Suggested } from '../suggest.ts';
import type { PictureWords } from '../text.ts';

type PageText = { url: string; title: string; words: string };
type Segment = { n: number; gap: true } | ({ n: number; gap?: undefined; beside?: PageText; open?: PageText; openedFrom?: string } & PageText);
/** truth: what it really was. "changed" starts as homework and stops. */
export type TestSession = {
  id: string; by: 'design' | 'find'; said: 'homework' | 'personal' | null; words: string | null; topics: string[]; truth: 'homework' | 'personal' | 'changed'; minutes: Segment[];
};
export const testSessions = JSON.parse(readFileSync(new URL('./sessions.json', import.meta.url), 'utf8')) as TestSession[];
export const schoolSites: Site[] = ['docs.google.com', 'classroom.google.com'].map((domain) => ({ domain, path: null }));
const deviceId = 'laptop-1';

export function build(session: TestSession): { events: StoredEvent[]; labels: Label[]; words: Map<string, PictureWords> } {
  const events: StoredEvent[] = [];
  const words = new Map<string, PictureWords>();
  const page = (p: { url: string; title: string }): Page => describePage(p.url, p.title)!;
  const from = '2026-12-15T16:00:00Z';
  let minute = from;
  for (const segment of session.minutes) for (let i = 0; i < segment.n; i++, minute = addMinutes(minute, 1)) {
    if (segment.gap) continue;
    const id = session.id + '-' + events.length;
    const takenAt = minute.replace(':00Z', ':30Z');
    const other = segment.beside ?? segment.open;
    events.push(StoredEvent.parse({
      id, why: 'timer', minute, takenAt, localDate: '2026-12-15', note: null, deviceId, receivedAt: takenAt,
      pictures: [{ id, source: { kind: 'window' }, takenAt, mime: 'image/jpeg', width: 1366, height: 768, bytes: 1, sha256: '0'.repeat(64) }],
      windows: [{ windowId: 1, displayId: 'd1', box: { x: 0, y: 0, width: 1366, height: 768 }, front: true,
        shown: { page: page(segment), pictureId: id, text: null, openedFrom: segment.openedFrom ? page({ url: segment.openedFrom, title: 'Classroom' }) : null } }],
      alsoOpen: other ? [{ page: page(other), onScreen: segment.beside !== undefined }] : [],
    }));
    words.set(id, { state: 'read', lines: [segment.title, segment.words].map((text, n) => ({ text, x: 0, y: n * 20, width: 100, height: 12 })) });
  }
  const labels: Label[] = session.said === null ? [] : [{
    id: 'l', childId: 'nell', span: { deviceId, from, to: minute }, label: session.said, at: from, setBy: { who: 'child', words: session.words },
  }];
  return { events, labels, words };
}

export function suggestSession(session: TestSession): Suggested | null {
  const { events, labels, words } = build(session);
  const all = suggestDay(events, labels, { schoolSites, parentTopics: session.topics }, words);
  if (all.length > 1) throw new Error(session.id + ' split into ' + all.length);
  return all[0] ?? null;
}
export function judge(session: TestSession, says: Suggestion['says'] | null): 'right' | 'not sure' | 'WRONG' {
  if (says === null || says === 'cannot-tell') return 'not sure';
  return says === (session.truth === 'changed' ? 'changed-part-way' : session.truth) ? 'right' : 'WRONG';
}
