// Node only: the picture files, and uploads ready for a store.
import { readFileSync } from 'node:fs';
import type { StoredEvent, UploadMinute } from '#contract';
import { labels, sceneEvents, sessionEvents } from './labels.ts';
import { sessionPictures } from './pictures.generated.ts';
import { sessions } from './sessions.ts';

export const pictureFile = (name: string): Buffer => readFileSync(new URL(`./pictures/${name}.jpg`, import.meta.url));

function upload({ deviceId: _device, receivedAt: _received, ...event }: StoredEvent, picture: string): UploadMinute {
  return { event, files: event.pictures.map(({ id }) => ({ pictureId: id, base64: pictureFile(picture).toString('base64') })) };
}
export const sceneUploads = (): UploadMinute[] => sceneEvents().map((event, i) => upload(event, labels[i]!.picture));
export function sessionUploads(id: string): UploadMinute[] {
  const session = sessions.find((s) => s.id === id);
  if (!session) throw new Error('No session called ' + id);
  const pictures = sessionPictures[id as keyof typeof sessionPictures].filter((p) => p !== null);
  return sessionEvents(session).map((event, i) => upload(event, pictures[i]!));
}
