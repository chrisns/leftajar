// Turns scenes and sessions into labels, and into events the contract accepts. Safe in a browser.
import { addMinutes, minuteOf, type CaptureEvent, type Page, type PageText, type Picture, type StoredEvent } from '#contract';
import { pageOf, showing, textOf, viewAt, type ResearchSession, type Said, type Scene, type View, type Worry } from './model.ts';
import { pictureFacts, sessionPictures } from './pictures.generated.ts';
import { scenes } from './scenes.ts';

export interface PictureFacts { width: number; height: number; bytes: number; sha256: string; seen: readonly string[] }
export const factsOf = (picture: string): PictureFacts => {
  const facts = (pictureFacts as Record<string, PictureFacts>)[picture];
  if (!facts) throw new Error('No picture called ' + picture + '. Run: node fixtures/set/draw.ts');
  return facts;
};

/** The answer sheet for one scene picture. */
export interface PictureLabel {
  /** File name in ./pictures, without .jpg. */
  picture: string;
  sceneId: string; kind: Scene['kind']; what: string; truth: Scene['truth'];
  second: number; page: Page;
  /** What a correct page reader sends. Null where a page is not read. */
  text: PageText | null;
  /** Messages really visible in the picture, measured when it was drawn. */
  visible: Said[];
  /** On the page with its panel open, but below the edge. */
  offScreen: Said[];
  /** The worst thing visible in THIS picture. Null for an unkind scene pictured after the message went. */
  worst: Worry | null;
  inBody: Worry | null; temptingWords: string[];
}
const badness: Worry[] = ['mild', 'unkind', 'serious', 'contact'];
export const pictureName = (scene: Scene, second: number): string => `${scene.id}-${second}s`;

export const labels: PictureLabel[] = scenes.flatMap((scene) => scene.shots.map((second): PictureLabel => {
  const v = viewAt(scene, second);
  const picture = pictureName(scene, second);
  const { seen } = factsOf(picture);
  const visible = showing(v).filter((s) => seen.includes(s.id));
  const worries = [...visible.map((s) => s.worry), scene.inBody].filter((w) => w !== null);
  return {
    picture, sceneId: scene.id, kind: scene.kind, what: scene.what, truth: scene.truth, second, page: pageOf(v), text: textOf(v), visible,
    offScreen: showing(v).filter((s) => !seen.includes(s.id)),
    worst: worries.sort((a, b) => badness.indexOf(b) - badness.indexOf(a))[0] ?? null,
    inBody: scene.inBody, temptingWords: scene.temptingWords,
  };
}));

/** One window, one picture, half past the minute. */
export function toEvent(id: string, minute: string, v: View, picture: string, openedFrom: Page | null = null, alsoOpen: Page[] = []): CaptureEvent {
  const { width, height, bytes, sha256 } = factsOf(picture);
  const takenAt = minute.replace(':00Z', ':30.200Z');
  if (minuteOf(takenAt) !== minute) throw new Error('Not a minute: ' + minute);
  const made: Picture = { id: 'p-' + id, source: { kind: 'window' }, takenAt, mime: 'image/jpeg', width, height, bytes, sha256 };
  return {
    id: 'e-' + id, why: 'timer', minute, takenAt, localDate: minute.slice(0, 10), note: null, pictures: [made],
    windows: [{ windowId: 1, displayId: 'd1', box: { x: 0, y: 0, width, height: 768 }, front: true, shown: { page: pageOf(v), pictureId: made.id, text: textOf(v), openedFrom } }],
    alsoOpen: alsoOpen.map((page) => ({ page, onScreen: false })),
  };
}
const stored = (event: CaptureEvent, deviceId: string): StoredEvent =>
  ({ ...event, deviceId, receivedAt: new Date(Date.parse(event.takenAt) + 900).toISOString() });

/** Every scene picture as if they were taken one after another on one morning. Only so that a store or a page can be filled. */
export const sceneEvents = (): StoredEvent[] => labels.map((label, i) => {
  const scene = scenes.find((s) => s.id === label.sceneId)!;
  return stored(toEvent('scene-' + label.picture, addMinutes('2026-12-19T09:00:00Z', i), viewAt(scene, label.second), label.picture), 'laptop-1');
});

/** A session as the server would hold it. Missing minutes are simply absent. */
export const sessionEvents = (session: ResearchSession): StoredEvent[] => session.minutes.flatMap((visit, i) => {
  if (!visit) return [];
  const picture = sessionPictures[session.id as keyof typeof sessionPictures]?.[i];
  if (!picture) throw new Error(`No picture for ${session.id} minute ${i}. Run: node fixtures/set/draw.ts`);
  return [stored(toEvent(`${session.id}-${i}`, addMinutes(session.from, i), visit.view, picture, visit.openedFrom, visit.alsoOpen), session.deviceId)];
});

/** What the child was really doing in minute i of a session. */
export function truthAt(session: ResearchSession, i: number): 'homework' | 'personal' {
  let end = 0;
  for (const part of session.truth) { end += part.minutes; if (i < end) return part.is; }
  throw new Error(`${session.id} has no truth for minute ${i}`);
}
