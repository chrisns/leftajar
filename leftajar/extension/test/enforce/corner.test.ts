import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Corner, watchForSomebody } from '../../src/enforce/page/corner.ts';

// Only how long a note stays. What it looks like, and what the curtain swallows, needs a real browser.
const { up } = vi.hoisted(() => ({ up: new Set<string>() }));
vi.mock('../../src/enforce/page/box.ts', () => ({
  notOnPaper: () => undefined,
  ourNotes: new WeakSet(), // T17.2 marks its notes so that they may lie on the cover
  box: () => {
    let text = '';
    const host = { remove: () => { up.delete(text); }, showPopover: () => undefined, hidePopover: () => undefined };
    return { host, root: { append: (line: { textContent: string }) => { text = line.textContent; up.add(text); } } };
  },
  el: (_tag: string, textContent: string) => ({ textContent, setAttribute: () => undefined }),
}));
let heard: [string, (event: { isTrusted: boolean }) => void][] = [];
const does = (type: string, isTrusted = true): void => { for (const [t, listener] of heard) if (t === type) listener({ isTrusted }); };
const corner = (): Corner => {
  const { signal } = new AbortController();
  watchForSomebody(signal);
  return new Corner(async () => '', signal);
};
beforeEach(() => {
  vi.useFakeTimers();
  up.clear();
  heard = [];
  vi.stubGlobal('addEventListener', (type: string, listener: (event: { isTrusted: boolean }) => void) => { heard.push([type, listener]); });
  vi.stubGlobal('document', { addEventListener: () => undefined, documentElement: { append: () => undefined } });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

test('a note goes after 12 seconds', () => {
  corner().say({ id: 'a', text: 'Alex said no.' });
  vi.advanceTimersByTime(12_000);
  expect([...up]).toEqual([]);
});
test('a note that waits stays until somebody moves, and then has its 12 seconds', () => {
  corner().say({ id: 'a', text: 'Alex said no.', wait: true });
  vi.advanceTimersByTime(60 * 60_000);
  does('pointermove', false); // the page's own make-believe is not somebody
  vi.advanceTimersByTime(12_000);
  expect([...up]).toEqual(['Alex said no.']);
  does('keydown');
  vi.advanceTimersByTime(11_000);
  does('keydown'); // moving again does not start the 12 seconds again
  expect([...up]).toEqual(['Alex said no.']);
  vi.advanceTimersByTime(1000);
  expect([...up]).toEqual([]);
});
