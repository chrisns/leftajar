// Node only: reads the picture files. Feed these to a store.
import { readFileSync } from 'node:fs';
import type { UploadMinute } from '#contract';
import { captured, pictureNameOf } from './index.ts';

export const uploads: UploadMinute[] = captured.map((event) => ({
  event,
  files: event.pictures.map(({ id }) => ({
    pictureId: id, base64: readFileSync(new URL(`./pictures/${pictureNameOf.get(id)}.jpg`, import.meta.url)).toString('base64'),
  })),
}));
