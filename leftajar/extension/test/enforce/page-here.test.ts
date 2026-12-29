import { afterEach, expect, test, vi } from 'vitest';
import type { ForPage, FromPage } from '../../src/enforce/messages.ts';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

/** page/main.ts in a page with nothing in it, told this by our worker. Gives everything it says to the worker. */
async function pageTold(stop: ForPage['stop']): Promise<string[]> {
  vi.useFakeTimers();
  vi.stubGlobal('leftajarPage', undefined); // not a page left from before an update, nor from the test before
  const sent: string[] = [];
  const order: ForPage = { kind: 'leftajar-page', cover: null, game: false, stop, strip: null, say: [], inside: null };
  const addEventListener = (): void => undefined;
  vi.stubGlobal('addEventListener', addEventListener);
  vi.stubGlobal('location', { hostname: 'luna.amazon.co.uk', pathname: '/', href: 'https://luna.amazon.co.uk/' });
  vi.stubGlobal('document', { readyState: 'loading', fullscreenElement: null, addEventListener, querySelectorAll: () => [] });
  vi.stubGlobal('chrome', { runtime: {
    getURL: (path: string) => 'chrome-extension://fake/' + path, onMessage: { addListener: addEventListener },
    sendMessage: async (message: FromPage) => { sent.push(message.do.what); return { ok: true, value: order }; },
  } });
  await import('../../src/enforce/page/main.ts');
  await vi.advanceTimersByTimeAsync(0);
  return sent;
}

// Chrome's alarms may stop for good when the clock is put back. Then this is all that keeps the count going.
test('a page that uses time speaks up every 20 seconds, the clock put back or not', async () => {
  const cover = { title: '', body: '', ask: null, buttons: [], fault: false };
  const sent = await pageTold({ inMs: 3_600_000, at: Date.now() + 3_600_000, warnings: [], cover });
  expect(sent).toEqual(['hello']);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(sent).toEqual(['hello', 'here', 'here', 'here']);
  vi.setSystemTime(Date.now() - 3 * 3_600_000);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(sent.slice(4)).toEqual(['here', 'here', 'here']);
});
test('a page that uses no time has nothing to say', async () => {
  const sent = await pageTold(null);
  await vi.advanceTimersByTimeAsync(120_000);
  expect(sent).toEqual(['hello']);
});
