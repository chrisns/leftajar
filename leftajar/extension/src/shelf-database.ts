import type { Gap, GapReason, MinuteUpload, PageWords } from '@leftajar/contract';
import { describe, gapFor, mostWords, overflow, sendingOrder, tooOld, type Doubt, type KeptWords, type Shelf, type Waiting } from './shelf.ts';

const name = 'leftajar';
/**
 * upgrades[0] makes version 1. Only ever add to the end: a laptop may come from any earlier version. An undo puts an older
 * version in front of a newer database, so an upgrade may only add stores and indexes: never remove or reshape one.
 */
const upgrades: ((database: IDBDatabase, change: IDBTransaction) => void)[] = [
  (database) => {
    database.createObjectStore('minutes', { keyPath: 'id' });
    database.createObjectStore('waiting', { keyPath: 'id' });
    database.createObjectStore('gaps', { keyPath: 'id' });
  },
  (database) => {
    const words = database.createObjectStore('words', { keyPath: 'id' });
    words.createIndex('next', ['tries', 'at']);
    words.createIndex('at', 'at');
    words.createIndex('minuteId', 'minuteId');
  },
];
type KeptGap = { id: string; deviceId: string; gap: Gap };
type Stores = { minutes: IDBObjectStore; waiting: IDBObjectStore; gaps: IDBObjectStore; words: IDBObjectStore };

const done = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => { resolve(request.result); };
  request.onerror = () => { reject(request.error ?? new Error('The database failed')); };
});

/** One at a time, because all of it at once could be a hundred megabytes. Stops when told true. */
async function walk<C extends IDBCursor>(request: IDBRequest<C | null>, each: (cursor: C) => boolean | void | Promise<boolean | void>): Promise<void> {
  for (let cursor = await done(request); cursor && await each(cursor) !== true; cursor = await done(request)) cursor.continue();
}

export class DatabaseShelf implements Shelf {
  #open: Promise<IDBDatabase> | null = null;

  #database(): Promise<IDBDatabase> {
    this.#open ??= this.#openAt(upgrades.length).catch((error: unknown) => {
      // A newer version of us made it bigger, and was then undone. With no number given, it opens as it is.
      if (error instanceof DOMException && error.name === 'VersionError') return this.#openAt();
      throw error;
    }).catch((error: unknown) => { this.#open = null; throw error; });
    return this.#open;
  }
  #openAt(version?: number): Promise<IDBDatabase> {
    return new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(name, version);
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
    });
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
    stores.minutes.delete(waiting.id);
    stores.waiting.delete(waiting.id);
    stores.gaps.put({ id: 'lost-' + waiting.id, deviceId: waiting.deviceId, gap: gapFor(waiting, reason) } satisfies KeptGap);
    await walk(stores.words.index('minuteId').openKeyCursor(waiting.id), ({ primaryKey }) => { stores.words.delete(primaryKey); });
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
  addGap(gap: Gap, deviceId: string): Promise<void> {
    return this.#step('readwrite', async ({ gaps }) => { gaps.put({ id: gap.id, deviceId, gap } satisfies KeptGap); });
  }
  async nextMinute(deviceId: string): Promise<MinuteUpload | null> {
    for (;;) {
      const next = await this.#step('readonly', async (stores) => {
        const first = (await this.#waiting(stores, deviceId)).toSorted(sendingOrder)[0];
        return first && { id: first.id, minute: await done<MinuteUpload | undefined>(stores.minutes.get(first.id)) };
      });
      if (!next) return null;
      if (next.minute) return next.minute;
      await this.loseMinute(next.id, 'failed');
    }
  }
  removeMinute(id: string): Promise<void> {
    return this.#step('readwrite', async ({ minutes, waiting }) => { minutes.delete(id); waiting.delete(id); });
  }
  putBack(id: string): Promise<void> { return this.#tries(id, 1); }
  takeBack(id: string): Promise<void> { return this.#tries(id, -1); }
  #tries(id: string, more: number): Promise<void> {
    return this.#step('readwrite', async ({ waiting }) => {
      const found = await done<Waiting | undefined>(waiting.get(id));
      if (found) waiting.put({ ...found, tries: Math.max(0, found.tries + more) });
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
  count(deviceId: string): Promise<number> {
    return this.#step('readonly', async (stores) => (await this.#waiting(stores, deviceId)).length);
  }
  addWords(minuteId: string, pages: readonly PageWords[]): Promise<void> {
    return this.#step('readwrite', async ({ waiting, words }) => {
      const found = await done<Waiting | undefined>(waiting.get(minuteId));
      if (!found) return;
      for (const page of pages) words.put({ id: page.pictureId, minuteId, deviceId: found.deviceId, at: found.at, tries: 0, words: page } satisfies KeptWords);
      let over = await done(words.count()) - mostWords;
      if (over > 0) await walk(words.index('at').openKeyCursor(), ({ primaryKey }) => { words.delete(primaryKey); return (over -= 1) <= 0; });
    });
  }
  nextWords(deviceId: string, most: number): Promise<PageWords[]> {
    return this.#step('readonly', async ({ waiting, words }) => {
      const unsent = new Set(await done(waiting.getAllKeys()));
      const found: PageWords[] = [];
      await walk(words.index('next').openCursor(), ({ value }) => {
        const kept = value as KeptWords;
        if (kept.deviceId === deviceId && !unsent.has(kept.minuteId)) found.push(kept.words);
        return found.length >= most;
      });
      return found;
    });
  }
  removeWords(pages: readonly PageWords[]): Promise<void> {
    return this.#step('readwrite', async ({ words }) => { for (const { pictureId } of pages) words.delete(pictureId); });
  }
  putWordsBack(pages: readonly PageWords[]): Promise<void> {
    return this.#step('readwrite', async ({ words }) => {
      for (const { pictureId } of pages) {
        const kept = await done<KeptWords | undefined>(words.get(pictureId));
        if (kept) words.put({ ...kept, tries: kept.tries + 1 });
      }
    });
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
      await walk(words.openCursor(), ({ value, primaryKey }) => { if ((value as KeptWords).deviceId !== deviceId) words.delete(primaryKey); });
      for (const w of await done<Waiting[]>(waiting.getAll())) if (w.deviceId !== deviceId) { waiting.delete(w.id); minutes.delete(w.id); }
      for (const g of await done<KeptGap[]>(gaps.getAll())) if (g.deviceId !== deviceId) gaps.delete(g.id);
    });
  }
  refile(from: string, to: string): Promise<void> {
    return this.#step('readwrite', async ({ waiting, gaps, words }) => {
      await walk(words.openCursor(), ({ value }) => { if ((value as KeptWords).deviceId === from) words.put({ ...value as KeptWords, deviceId: to }); });
      for (const w of await done<Waiting[]>(waiting.getAll())) if (w.deviceId === from) waiting.put({ ...w, deviceId: to });
      for (const g of await done<KeptGap[]>(gaps.getAll())) if (g.deviceId === from) gaps.put({ ...g, deviceId: to });
    });
  }
  dropOld(now: number, days: number, latest?: number, doubts?: readonly Doubt[]): Promise<number> {
    return this.#step('readwrite', async (stores) => {
      const old = (await done<Waiting[]>(stores.waiting.getAll())).filter((w) => tooOld(w, now, days, latest, doubts));
      for (const w of old) await this.#swapForGap(stores, w, 'no-room');
      // Those whose minute has been sent, but which home would not take.
      await walk(stores.words.index('at').openKeyCursor(), ({ key, primaryKey }) => { if (tooOld({ at: Number(key) }, now, days, latest, doubts)) stores.words.delete(primaryKey); });
      return old.length;
    });
  }
}
