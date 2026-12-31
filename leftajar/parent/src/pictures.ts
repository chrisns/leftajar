import { ApiError, type PictureSize } from '@leftajar/contract';
import { html, type Html } from './html.ts';

export type LoadPicture = (id: string, size: PictureSize) => Promise<Blob>;
/** More small ones than a busy day fills: past this, each new one searches the whole page. */
const room = { full: 16, small: 2000 } as const;

/** An image that fetches itself when it comes into view. An <img> alone cannot send the laptop's token. */
export const picture = (id: string, size: PictureSize, alt = ''): Html =>
  html`<span class="shot"><img data-picture="${id}/${size}" alt="${alt}"><em>This picture could not be opened</em></span>`;

export function createPictures(load: LoadPicture, /** Where they are shown. */ page: ParentNode = document) {
  const kept = new Map<string, Promise<string>>();
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) { watcher.unobserve(target); void fill(target as HTMLImageElement); }
  }, { rootMargin: '200px' });

  function urlOf(key: string): Promise<string> {
    const [id, size] = key.split('/') as [string, PictureSize];
    const found = kept.get(key);
    kept.delete(key);
    const url = found ?? load(id, size).then((blob) => URL.createObjectURL(blob));
    kept.set(key, url); // last in, last out
    url.catch(() => { kept.delete(key); });
    tidy(size);
    return url;
  }
  /** Full pictures are big, and a day has hundreds. */
  function tidy(size: PictureSize): void {
    const ours = [...kept.keys()].filter((key) => key.endsWith('/' + size));
    for (const key of ours.slice(0, Math.max(0, ours.length - room[size]))) {
      if (page.querySelector(`img[data-picture="${key}"]`)) continue;
      void kept.get(key)?.then((url) => { URL.revokeObjectURL(url); }, () => undefined);
      kept.delete(key);
    }
  }
  async function fill(img: HTMLImageElement): Promise<void> {
    const key = img.dataset.picture!;
    img.dataset.state = 'loading';
    const asked = urlOf(key);
    const [src, problem] = await asked.then((url) => [url, ''] as const,
      (error: unknown) => [null, error instanceof ApiError && error.code === 'not-found' ? 'gone' : 'failed'] as const);
    const moved = (): boolean => img.dataset.picture !== key; // it is of something else by now
    if (moved()) return;
    if (!src) { img.dataset.state = problem; return; }
    // It has arrived, but only the browser can say whether it is a picture. A load that is given up on fires neither.
    img.onload = () => { if (!moved()) img.dataset.state = 'shown'; };
    img.onerror = () => {
      if (kept.get(key) === asked) { kept.delete(key); URL.revokeObjectURL(src); } // so that trying again asks home again
      if (!moved()) img.dataset.state = 'failed';
    };
    img.src = src;
  }

  return {
    /** Call after every change to the page. Tries failed ones again, but not those the server no longer has. */
    fillIn(root: ParentNode): void {
      for (const img of root.querySelectorAll<HTMLImageElement>('img[data-picture]')) {
        if (!img.dataset.state || img.dataset.state === 'failed') { delete img.dataset.state; watcher.observe(img); }
      }
    },
    /** So the next one is there before the finger is. */
    ready(ids: string[]): void { for (const id of ids) void urlOf(id + '/full').catch(() => undefined); },
    forget(): void {
      watcher.disconnect();
      for (const url of kept.values()) void url.then((u) => { URL.revokeObjectURL(u); }, () => undefined);
      kept.clear();
    },
  };
}
export type Pictures = ReturnType<typeof createPictures>;
