// What the browser tests share: the parents' page in a pretend Home Assistant, the child's page, and a hard look at whatever is showing.
// The parents' page is in a shadow root. page.content() and the body's innerText leave that out, so what must NOT be there is looked for with `words` and `drawn`.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import type { BrowserContext, Page } from 'playwright';
import { buildPage, buildScript, type BuiltPage } from '../scripts/build.ts';

export const shots = import.meta.dirname + '/../shots/';
mkdirSync(shots, { recursive: true });
export const phone = { width: 390, height: 844 };
export const desktop = { width: 1280, height: 900 };
export const small = { width: 320, height: 640 };

export async function parentsPage(): Promise<BuiltPage> {
  const script = (await buildScript(import.meta.dirname + '/pretend-home-assistant.ts')).replaceAll('</script', '<\\/script');
  return { path: '/leftajar', headers: { 'content-type': 'text/html; charset=utf-8' }, body: readFileSync(import.meta.dirname + '/pretend-home-assistant.html', 'utf8').replace('{{script}}', () => script) };
}
export const childsPage = (stand: 'practice-child' | 'control-practice-child'): Promise<BuiltPage> => buildPage(`${import.meta.dirname}/${stand}.ts`, '/my-day', 'My pictures');

export type Tab = 'Now' | 'Pictures' | 'Limits' | 'Laptops';
export const to = (page: Page, tab: Tab): Promise<void> => page.getByRole('navigation', { name: 'Leftajar' }).getByRole('link', { name: tab, exact: true }).click();
export const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });

declare global { interface Window {
  /** The part of the document that the page is in. */ ours: () => Document | ShadowRoot;
  /** What scrolls. */ scroller: () => Element;
  homeAssistant?: { news: () => void; ready: () => void };
} }
/** Before a page is opened. */
export const prepare = (context: BrowserContext, bigText = false): Promise<unknown> => context.addInitScript((big) => {
  window.ours = () => document.querySelector('leftajar-page')?.shadowRoot ?? document;
  window.scroller = () => document.querySelector('leftajar-page')?.shadowRoot?.querySelector('main') ?? document.documentElement;
  if (big) document.addEventListener('DOMContentLoaded', () => { document.head.insertAdjacentHTML('beforeend', '<style>html { font-size: 32px !important }</style>'); });
}, bigText);
/** All that can be read, and all that is there. */
export const words = (page: Page): Promise<string> => page.evaluate(() => { const at = window.ours(); return at === document ? document.body.innerText : [...at.children].filter((e) => e.tagName !== 'STYLE').map((e) => (e as HTMLElement).innerText).join('\n'); });
export const drawn = (page: Page): Promise<string> => page.evaluate(() => { const at = window.ours(); return at === document ? document.body.outerHTML : (at as ShadowRoot).innerHTML; });
/** As when a phone is picked up. */
export const wake = (page: Page): Promise<unknown> => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });

export const loaded = (page: Page): Promise<unknown> => page.waitForFunction(() => {
  const scope = window.ours().querySelector('dialog[open]') ?? window.ours();
  // What has scrolled out of sight, behind the bar along the top, a sheet's buttons or a phone's tabs, is not fetched yet.
  const inSight = (el: Element): boolean => {
    let [top, bottom] = [0, innerHeight];
    for (let e = el.parentElement; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) { const box = e.getBoundingClientRect(); [top, bottom] = [Math.max(top, box.top), Math.min(bottom, box.bottom)]; }
    const box = el.getBoundingClientRect();
    return box.bottom > top && box.top < bottom;
  };
  return [...scope.querySelectorAll<HTMLImageElement>('img')].filter((i) => { const r = i.getBoundingClientRect(); const f = i.closest('.film')?.getBoundingClientRect() ?? { left: 0, right: innerWidth }; return r.right > f.left && r.left < f.right && inSight(i); }).every((i) => i.dataset.state && i.dataset.state !== 'loading' && (!i.src || i.complete));
});
export async function shot(page: Page, name: string, fullPage = false): Promise<void> {
  await loaded(page);
  if (fullPage) { // so that lazy pictures further down are there too
    const size = page.viewportSize()!;
    const more = await page.evaluate(() => { const s = window.scroller(); return s.scrollHeight - s.clientHeight; });
    await page.setViewportSize({ width: size.width, height: size.height + more });
    await loaded(page);
    await page.screenshot({ path: shots + name + '.png' });
    await page.setViewportSize(size);
  } else await page.screenshot({ path: shots + name + '.png' });
}

/** Contrast, target size, words cut off and sideways scrolling, on whatever is showing. */
export async function audit(page: Page): Promise<void> {
  assert.deepEqual(await page.evaluate(() => {
    const out: string[] = [];
    const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (css: string): number[] => { paint.clearRect(0, 0, 1, 1); paint.fillStyle = css; paint.fillRect(0, 0, 1, 1); return [...paint.getImageData(0, 0, 1, 1).data]; };
    const light = (c: number[]): number => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i]!, 0);
    const above = (e: Element): Element | null => e.parentElement ?? (e.getRootNode() as Partial<ShadowRoot>).host ?? null;
    const behind = (el: Element | null): number[] => { for (let e = el; e; e = above(e)) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3]! > 250) return c; } return [255, 255, 255, 255]; };
    const scope = window.ours().querySelector('dialog[open]') ?? window.ours();
    let looked = 0;
    for (const el of scope.querySelectorAll<HTMLElement>('*')) {
      const box = el.getBoundingClientRect();
      const words = el.textContent!.trim().slice(0, 40);
      if (!box.width || !box.height || el.closest('noscript, script, style')) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim());
      if (own) looked += 1;
      if (own && !el.closest(':disabled')) {
        const [a, b] = [light(rgba(getComputedStyle(el).color)), light(behind(el))].sort((x, y) => y - x) as [number, number];
        if ((a + .05) / (b + .05) < 4.5) out.push('contrast ' + ((a + .05) / (b + .05)).toFixed(2) + ': ' + words);
      }
      // A window in the drawing of the screen is as big as it was; the buttons under it do the same. A link in a sentence is as tall as its line.
      // A box to tick is as big as its words, which tick it too.
      const target = el.matches('[type=checkbox]') ? el.closest('label')!.getBoundingClientRect() : box;
      if (el.matches('button, input, a, summary') && !el.matches('.window, p > a:not(.button)') && (target.height < 43.5 || target.width < 43.5)) out.push(`small target ${Math.round(target.width)}x${Math.round(target.height)}: ${el.getAttribute('aria-label') ?? words}`);
      if (own && !el.closest('.page, .address, .windows, .latest, .sites, .about h2') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push('cut off: ' + words);
    }
    if (looked === 0) out.push('there was nothing to look at');
    if (document.documentElement.scrollWidth > innerWidth) out.push('scrolls sideways: ' + document.documentElement.scrollWidth);
    const inner = window.scroller();
    if (inner.scrollWidth > inner.clientWidth) out.push(`the page scrolls sideways inside: ${inner.scrollWidth} in ${inner.clientWidth}`);
    return out;
  }), []);
}
