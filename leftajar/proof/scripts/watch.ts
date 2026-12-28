import type { Page } from 'playwright';
import { myPageBroke, pageBroke } from '../../parent/src/words.ts';

/**
 * Adds to `faults` each time the page has an error or says that it has gone wrong. A fault in drawing is caught by the
 * page and shown in words, so it is no error to a browser, and the next drawing may cover it up. Call it before the page opens.
 */
export async function watch(page: Page, who: string, faults: string[]): Promise<void> {
  let lastSaid = '';
  page.on('console', (m) => { if (m.type() === 'error') lastSaid = m.text(); });
  page.on('pageerror', (e) => { faults.push(`${who}: ${e.message}${lastSaid && ' Last in its console: ' + lastSaid}`); });
  await page.addInitScript((words) => {
    const look = new MutationObserver(() => {
      const said = words.find((w) => document.body?.innerText.includes(w));
      if (said === undefined) return;
      look.disconnect();
      throw new Error(said); // comes out as a page error
    });
    look.observe(document, { childList: true, subtree: true, characterData: true });
  }, [pageBroke, myPageBroke]);
}
