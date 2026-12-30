import { helpSites } from '@leftajar/contract';
import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** What page.js touches first when it is put into a page at this host. Nothing: it did not start. */
async function startsOn(hostname: string): Promise<string[]> {
  const touched: string[] = [];
  vi.stubGlobal('location', { hostname, pathname: '/' });
  vi.stubGlobal('document', { readyState: 'complete' });
  vi.stubGlobal('chrome', { runtime: { getURL: () => { touched.push('getURL'); throw new Error('Far enough'); } } });
  await import('../../src/enforce/page/main.ts').catch((error: unknown) => { if (!String(error).includes('Far enough')) throw error; });
  vi.resetModules();
  return touched;
}
test('our page script does nothing at all if it lands in a help site', async () => {
  for (const domain of helpSites) for (const host of [domain, 'www.' + domain, domain + '.']) expect(await startsOn(host), host).toEqual([]);
  for (const host of ['luna.amazon.co.uk', 'notchildline.org.uk', 'childline.org.uk.games.example', '']) expect(await startsOn(host), host).toEqual(['getURL']);
});
