import type { Head, LastNew, QueuedMinute, Shelf } from './shelf.ts';

const answer = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => { resolve(request.result); };
  request.onerror = () => { reject(request.error ?? new Error('The database failed')); };
});
const finished = (work: IDBTransaction): Promise<void> => new Promise((resolve, reject) => {
  work.oncomplete = () => { resolve(); };
  work.onabort = () => { reject(work.error ?? new Error('The database gave up')); };
});

/** One record for each minute, with a small head beside it so counting does not load the pictures. */
export async function openShelf(name = 'leftajar-pictures'): Promise<Shelf> {
  const opening = indexedDB.open(name, 1);
  opening.onupgradeneeded = () => {
    opening.result.createObjectStore('heads', { keyPath: 'id' });
    opening.result.createObjectStore('minutes');
    opening.result.createObjectStore('news', { keyPath: 'windowId' });
  };
  const db = await answer(opening);
  const change = async (work: (heads: IDBObjectStore, minutes: IDBObjectStore, news: IDBObjectStore) => void): Promise<void> => {
    const transaction = db.transaction(['heads', 'minutes', 'news'], 'readwrite', { durability: 'strict' });
    const done = finished(transaction);
    work(transaction.objectStore('heads'), transaction.objectStore('minutes'), transaction.objectStore('news'));
    await done;
  };
  const get = async <T>(store: string, key: IDBValidKey): Promise<T | null> =>
    (await answer(db.transaction(store).objectStore(store).get(key) as IDBRequest<T | undefined>)) ?? null;
  const dropNews = (news: IDBObjectStore, which: (n: LastNew) => boolean): void => {
    const all = news.getAll() as IDBRequest<LastNew[]>;
    all.onsuccess = () => { for (const n of all.result) if (which(n)) news.delete(n.windowId); };
  };

  return {
    keep: ({ head, event, files }, fresh) => change((heads, minutes, news) => {
      heads.put(head);
      minutes.put({ event, files }, head.id);
      for (const n of fresh) news.put(n);
    }),
    heads: () => answer(db.transaction('heads').objectStore('heads').getAll() as IDBRequest<Head[]>),
    async read(id) {
      const [head, minute] = await Promise.all([get<Head>('heads', id), get<Omit<QueuedMinute, 'head'>>('minutes', id)]);
      return head && minute ? { head, ...minute } : null;
    },
    later: (id, notBefore) => change((heads) => {
      const found = heads.get(id) as IDBRequest<Head | undefined>;
      found.onsuccess = () => { if (found.result) heads.put({ ...found.result, notBefore, tries: found.result.tries + 1 }); };
    }),
    forget: (ids, andNews) => change((heads, minutes, news) => {
      for (const id of ids) { heads.delete(id); minutes.delete(id); }
      if (andNews && ids.length > 0) dropNews(news, (n) => ids.includes(n.eventId));
    }),
    lastNew: (windowId) => get<LastNew>('news', windowId),
    forgetNewsBefore: (ms) => change((_heads, _minutes, news) => { dropNews(news, (n) => n.takenMs < ms); }),
  };
}
