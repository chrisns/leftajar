import { AsyncLocalStorage } from 'node:async_hooks';
import { FakeChrome } from '../../../extension/test/fake-chrome.ts';

/**
 * The extension reads one global `chrome`. Several laptops in one process each need their own, so the global looks up
 * whose turn it is. Everything started inside `withChrome` keeps its own laptop, timers and network replies included.
 */
const current = new AsyncLocalStorage<FakeChrome>();
/** The worker would catch and save this fault, so it is kept here too, where a test can see it. */
export const strays: Error[] = [];
const found = (): object => {
  const chrome = current.getStore();
  if (!chrome) {
    const stray = new Error('chrome was used outside any laptop');
    strays.push(stray);
    throw stray;
  }
  return chrome.api;
};
Object.defineProperty(globalThis, 'chrome', { configurable: true, value: new Proxy({}, { get: (_target, key) => Reflect.get(found(), key) as unknown }) });

export const withChrome = <T>(chrome: FakeChrome, work: () => T): T => current.run(chrome, work);
export { FakeChrome };
