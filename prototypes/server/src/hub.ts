/** Wakes held requests and live streams inside this one process. Carries no data: whoever wakes looks for themselves. */
export class Hub {
  #listeners = new Map<string, Set<() => void>>();
  closed = false;

  subscribe(topic: string, listener: () => void): () => void {
    const set = this.#listeners.get(topic) ?? new Set();
    this.#listeners.set(topic, set.add(listener));
    return () => {
      set.delete(listener);
      if (set.size === 0 && this.#listeners.get(topic) === set) this.#listeners.delete(topic);
    };
  }

  wake(topic: string): void {
    for (const listener of [...(this.#listeners.get(topic) ?? [])]) listener();
  }

  /** Resolves on a wake, after the time given, or when the caller hangs up. */
  wait(topic: string, milliseconds: number, signal: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      if (this.closed || signal.aborted) return resolve();
      const done = (): void => {
        clearTimeout(timer);
        unsubscribe();
        signal.removeEventListener('abort', done);
        resolve();
      };
      const timer = setTimeout(done, milliseconds);
      const unsubscribe = this.subscribe(topic, done);
      signal.addEventListener('abort', done);
    });
  }

  close(): void {
    this.closed = true;
    for (const topic of [...this.#listeners.keys()]) this.wake(topic);
  }

  get size(): number { return [...this.#listeners.values()].reduce((n, set) => n + set.size, 0); }
}

export const childTopic = (childId: string): string => 'child:' + childId;
export const parentsTopic = 'parents';
