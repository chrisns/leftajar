import type { Gap, GapReason, MinuteUpload, PageWords } from '@leftajar/contract';
import { describe, gapBack, gapFor, isOld, mostWords, movedBack, overflow, sendingOrder, wordsOrder, type KeptWords, type Shelf, type Waiting } from './shelf.ts';

const name = 'leftajar';
/** upgrades[0] makes version 1. Only ever add to the end: a laptop may come from any earlier version. */
const upgrades: ((database: IDBDatabase, change: IDBTransaction) => void)[] = [
  (database) => {
    database.createObjectStore('minutes', { keyPath: 'id' });
    database.createObjectStore('waiting', { keyPath: 'id' });
    database.createObjectStore('gaps', { keyPath: 'id' });
  },
  (database) => { database.createObjectStore('words', { keyPath: 'id' }); },
];
type KeptGap = { id: string; deviceId: string; gap: Gap };
type Stores = { minutes: IDBObjectStore; waiting: IDBObjectStore; gaps: IDBObjectStore; words: IDBObjectStore };

const done = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => { resolve(request.result); };
  request.onerror = () => { reject(request.error ?? new Error('The database failed')); };
});

export class DatabaseShelf implements Shelf {
  #open: Promise<IDBDatabase> | null = null;

  #database(): Promise<IDBDatabase> {
    this.#open ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(name, upgrades.length);
      request.onupgradeneeded = ({ oldVersion }) => {
        for (const upgrade of upgrades.slice(oldVersion)) upgrade(request.result, request.transaction!);
      };
      request.onsuccess = () => {
        // A newer version of us wants to change the database, or Chrome shut it. Let go, and open again when next needed.
        request.result.onversionchange = () => { request.result.close(); this.#open = null; };
        request.result.onclose = () => { this.#open = null; };
        resolve(request.result);
      };
      request.onerror = () => { reject(request.error ?? new Error('The database would not open')); };
    }).catch((error: unknown) => { this.#open = null; throw error; });
    return this.#open;
  }
  /** All of it happens, or none of it. */
  async #step<T>(mode: IDBTransactionMode, job: (stores: Stores) => Promise<T>): Promise<T> {
    const change = (await this.#database()).transaction(['minutes', 'waiting', 'gaps', 'words'], mode);
    const finished = new Promise<void>((resolve, reject) => {
      change.oncomplete = () => { resolve(); };
      change.onabort = () => { reject(change.error ?? new Error('The database gave up')); };
    });
    finished.catch(() => undefined); // It is awaited below unless the job itself failed first.
    const result = await job({ minutes: change.objectStore('minutes'), waiting: change.objectStore('waiting'), gaps: change.objectStore('gaps'), words: change.objectStore('words') });
    await finished;
    return result;
  }
  async #waiting(stores: Stores, deviceId: string): Promise<Waiting[]> {
    return (await done<Waiting[]>(stores.waiting.getAll())).filter((w) => w.deviceId === deviceId);
  }
  async #swapForGap(stores: Stores, waiting: Waiting, reason: GapReason): Promise<void> {
    for (const w of await done<KeptWords[]>(stores.words.getAll())) if (w.minuteId === waiting.id) stores.words.delete(w.id);
    stores.minutes.delete(waiting.id);
    stores.waiting.delete(waiting.id);
    stores.gaps.put({ id: 'lost-' + waiting.id, deviceId: waiting.deviceId, gap: gapFor(waiting, reason) } satisfies KeptGap);
  }

  addMinute(minute: MinuteUpload, deviceId: string): Promise<number> {
    return this.#step('readwrite', async (stores) => {
      const added = describe(minute, deviceId);
      const going = overflow([...await this.#waiting(stores, deviceId), added]);
      for (const old of going) await this.#swapForGap(stores, old, 'no-room');
      if (!going.includes(added)) { stores.minutes.put(minute); stores.waiting.put(added); }
      return going.length;
    });
  }
  settle(deviceId: string, now: number, ahead: number): Promise<number> {
    return this.#step('readwrite', async (stores) => {
      const waiting = await this.#waiting(stores, deviceId);
      for (const w of waiting.filter((one) => one.at > now)) {
        const minute = await done<MinuteUpload | undefined>(stores.minutes.get(w.id));
        const moved = minute && movedBack(minute, now, ahead);
        if (moved) { stores.minutes.put(moved); stores.waiting.put({ ...w, at: Date.parse(moved.at) }); }
      }
      for (const kept of await done<KeptGap[]>(stores.gaps.getAll())) {
        const moved = kept.deviceId === deviceId ? gapBack(kept.gap, now, ahead) : null;
        if (moved) stores.gaps.put({ ...kept, gap: moved } satisfies KeptGap);
      }
      const old = waiting.filter((w) => isOld(w, now));
      for (const w of old) await this.#swapForGap(stores, w, 'no-room');
      return old.length;
    });
  }
  has(id: string): Promise<boolean> {
    return this.#step('readonly', async ({ waiting }) => await done<Waiting | undefined>(waiting.get(id)) !== undefined);
  }
  addGap(gap: Gap, deviceId: string): Promise<void> {
    return this.#step('readwrite', async ({ gaps }) => { gaps.put({ id: gap.id, deviceId, gap } satisfies KeptGap); });
  }
  nextMinute(deviceId: string): Promise<MinuteUpload | null> {
    return this.#step('readonly', async (stores) => {
      const next = (await this.#waiting(stores, deviceId)).toSorted(sendingOrder)[0];
      return next ? await done<MinuteUpload | undefined>(stores.minutes.get(next.id)) ?? null : null;
    });
  }
  removeMinute(id: string): Promise<void> {
    return this.#step('readwrite', async ({ minutes, waiting }) => { minutes.delete(id); waiting.delete(id); });
  }
  putBack(id: string): Promise<void> {
    return this.#step('readwrite', async ({ waiting }) => {
      const found = await done<Waiting | undefined>(waiting.get(id));
      if (found) waiting.put({ ...found, tries: found.tries + 1 });
    });
  }
  loseMinute(id: string, reason: GapReason): Promise<void> {
    return this.#step('readwrite', async (stores) => {
      const found = await done<Waiting | undefined>(stores.waiting.get(id));
      if (found) await this.#swapForGap(stores, found, reason);
    });
  }
  gaps(deviceId: string, most: number): Promise<Gap[]> {
    return this.#step('readonly', async ({ gaps }) =>
      (await done<KeptGap[]>(gaps.getAll())).filter((g) => g.deviceId === deviceId).slice(0, most).map((g) => g.gap));
  }
  removeGaps(sent: readonly Gap[]): Promise<void> {
    return this.#step('readwrite', async ({ gaps }) => {
      for (const { id, to } of sent) if ((await done<KeptGap | undefined>(gaps.get(id)))?.gap.to === to) gaps.delete(id);
    });
  }
  addWords(minuteId: string, pages: readonly PageWords[], deviceId: string): Promise<void> {
    return this.#step('readwrite', async ({ words }) => {
      const kept = await done<KeptWords[]>(words.getAll());
      let order = Math.max(0, ...kept.map((w) => w.order));
      for (const page of pages) words.put({ id: page.pictureId, minuteId, deviceId, order: order += 1, tries: 0, words: page } satisfies KeptWords);
      for (const old of kept.toSorted((a, b) => b.order - a.order).slice(Math.max(0, mostWords - pages.length))) words.delete(old.id);
    });
  }
  nextWords(deviceId: string, most: number): Promise<PageWords[]> {
    return this.#step('readonly', async (stores) => {
      const waiting = new Set((await this.#waiting(stores, deviceId)).map((w) => w.id));
      return (await done<KeptWords[]>(stores.words.getAll())).filter((w) => w.deviceId === deviceId && !waiting.has(w.minuteId)).toSorted(wordsOrder).slice(0, most).map((w) => w.words);
    });
  }
  removeWords(pages: readonly PageWords[]): Promise<void> {
    return this.#step('readwrite', async ({ words }) => { for (const page of pages) words.delete(page.pictureId); });
  }
  putWordsBack(pages: readonly PageWords[]): Promise<void> {
    return this.#step('readwrite', async ({ words }) => {
      for (const { pictureId } of pages) {
        const kept = await done<KeptWords | undefined>(words.get(pictureId));
        if (kept) words.put({ ...kept, tries: kept.tries + 1 });
      }
    });
  }
  count(deviceId: string): Promise<number> {
    return this.#step('readonly', async (stores) => (await this.#waiting(stores, deviceId)).length);
  }
  newest(deviceId: string, most: number): Promise<MinuteUpload[]> {
    return this.#step('readonly', async (stores) => {
      const wanted = (await this.#waiting(stores, deviceId)).toSorted((a, b) => b.at - a.at).slice(0, most);
      const found = await Promise.all(wanted.map((w) => done<MinuteUpload | undefined>(stores.minutes.get(w.id))));
      return found.filter((m) => m !== undefined);
    });
  }
  forgetOthers(deviceId: string): Promise<void> {
    return this.#step('readwrite', async ({ minutes, waiting, gaps, words }) => {
      for (const w of await done<KeptWords[]>(words.getAll())) if (w.deviceId !== deviceId) words.delete(w.id);
      for (const w of await done<Waiting[]>(waiting.getAll())) if (w.deviceId !== deviceId) { waiting.delete(w.id); minutes.delete(w.id); }
      for (const g of await done<KeptGap[]>(gaps.getAll())) if (g.deviceId !== deviceId) gaps.delete(g.id);
    });
  }
}
