import type { Gap, GapReason, MinuteUpload } from '@leftajar/contract';
import { describe, gapFor, overflow, sendingOrder, tooOld, type Doubt, type Shelf, type Waiting } from './shelf.ts';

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
];
type KeptGap = { id: string; deviceId: string; gap: Gap };
type Stores = { minutes: IDBObjectStore; waiting: IDBObjectStore; gaps: IDBObjectStore };

const done = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => { resolve(request.result); };
  request.onerror = () => { reject(request.error ?? new Error('The database failed')); };
});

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
    const change = (await this.#database()).transaction(['minutes', 'waiting', 'gaps'], mode);
    const finished = new Promise<void>((resolve, reject) => {
      change.oncomplete = () => { resolve(); };
      change.onabort = () => { reject(change.error ?? new Error('The database gave up')); };
    });
    finished.catch(() => undefined); // It is awaited below unless the job itself failed first.
    const result = await job({ minutes: change.objectStore('minutes'), waiting: change.objectStore('waiting'), gaps: change.objectStore('gaps') });
    await finished;
    return result;
  }
  async #waiting(stores: Stores, deviceId: string): Promise<Waiting[]> {
    return (await done<Waiting[]>(stores.waiting.getAll())).filter((w) => w.deviceId === deviceId);
  }
  #swapForGap(stores: Stores, waiting: Waiting, reason: GapReason): void {
    stores.minutes.delete(waiting.id);
    stores.waiting.delete(waiting.id);
    stores.gaps.put({ id: 'lost-' + waiting.id, deviceId: waiting.deviceId, gap: gapFor(waiting, reason) } satisfies KeptGap);
  }

  addMinute(minute: MinuteUpload, deviceId: string): Promise<number> {
    return this.#step('readwrite', async (stores) => {
      const added = describe(minute, deviceId);
      const going = overflow([...await this.#waiting(stores, deviceId), added]);
      for (const old of going) this.#swapForGap(stores, old, 'no-room');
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
      if (found) this.#swapForGap(stores, found, reason);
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
  newest(deviceId: string, most: number): Promise<MinuteUpload[]> {
    return this.#step('readonly', async (stores) => {
      const wanted = (await this.#waiting(stores, deviceId)).toSorted((a, b) => b.at - a.at).slice(0, most);
      const found = await Promise.all(wanted.map((w) => done<MinuteUpload | undefined>(stores.minutes.get(w.id))));
      return found.filter((m) => m !== undefined);
    });
  }
  forgetOthers(deviceId: string): Promise<void> {
    return this.#step('readwrite', async ({ minutes, waiting, gaps }) => {
      for (const w of await done<Waiting[]>(waiting.getAll())) if (w.deviceId !== deviceId) { waiting.delete(w.id); minutes.delete(w.id); }
      for (const g of await done<KeptGap[]>(gaps.getAll())) if (g.deviceId !== deviceId) gaps.delete(g.id);
    });
  }
  refile(from: string, to: string): Promise<void> {
    return this.#step('readwrite', async ({ waiting, gaps }) => {
      for (const w of await done<Waiting[]>(waiting.getAll())) if (w.deviceId === from) waiting.put({ ...w, deviceId: to });
      for (const g of await done<KeptGap[]>(gaps.getAll())) if (g.deviceId === from) gaps.put({ ...g, deviceId: to });
    });
  }
  dropOld(now: number, days: number, latest?: number, doubts?: readonly Doubt[]): Promise<number> {
    return this.#step('readwrite', async (stores) => {
      const old = (await done<Waiting[]>(stores.waiting.getAll())).filter((w) => tooOld(w, now, days, latest, doubts));
      for (const w of old) this.#swapForGap(stores, w, 'no-room');
      return old.length;
    });
  }
}
