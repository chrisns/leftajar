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
    let inside: ShadowRoot | null = null;
    const look = new MutationObserver(() => {
      const shown = [document.body, ...inside?.children ?? []].map((e) => (e instanceof HTMLElement ? e.innerText : '')).join('\n');
      const said = words.find((w) => shown.includes(w));
      if (said === undefined) return;
      look.disconnect();
      throw new Error(said); // comes out as a page error
    });
    const all = { childList: true, subtree: true, characterData: true };
    look.observe(document, all);
    // The parents' page is drawn in a tree of its own, which nobody watching the document hears of.
    const attach = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (init) { const root = attach.call(this, init); if (this.localName === 'leftajar-page') look.observe(inside = root, all); return root; };
  }, [pageBroke, myPageBroke]);
}
