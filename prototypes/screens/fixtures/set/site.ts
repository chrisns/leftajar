// Serves the invented pages. Node only. Real addresses such as docs.google.com are answered here and never reached.
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
import type { BrowserContext, Page as Tab } from 'playwright';
import type {} from './client.ts';
import type { View } from './model.ts';

const client = transformSync(readFileSync(new URL('./client.ts', import.meta.url), 'utf8'), { loader: 'ts', format: 'iife', target: 'es2022' }).code;
const style = `*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;font:16px/1.5 Arial,sans-serif;color:#202124;background:#f3f4f7;overflow-x:hidden}
.bar{color:#fff;padding:12px 28px;font-size:20px;font-weight:bold;text-transform:capitalize}.docbar{background:#fff;padding:12px 20px;border-bottom:1px solid #dadce0;font-size:18px;white-space:pre}.docbar span{font-size:13px;color:#5f6368;margin-left:24px}.docbar i{float:right;font:14px Arial;background:#c2e7ff;border-radius:16px;padding:5px 18px}
main{display:flex;gap:20px;padding:16px 24px}article{background:#fff;padding:12px 40px;width:800px}article canvas{width:100%;border-radius:6px}aside{width:280px;font-size:15px}.link{color:#1a56b0}h1{font-size:28px;margin:8px 0}h2{font-size:20px;margin:18px 0 4px}h3{margin:4px 0}.foot{margin:80px 0 300px;color:#5f6368;font-size:13px}
.look-doc{height:calc(100vh / var(--zoom,1));display:flex;flex-direction:column;overflow:hidden}.look-doc main{flex:1;min-height:0;gap:14px;padding:12px 16px}.look-doc main>canvas{flex:1;min-width:0;height:100%;border:1px solid #dadce0;max-width:816px}
.commentside{width:270px;overflow:hidden}.said small{display:block;font-size:12px;color:#5f6368}.said b{font-size:14px}.said p{margin:4px 0 0;font-size:14px;line-height:1.35}
.docos-thread,.thread,.x7{background:#fff;border:1px solid #dadce0;border-radius:10px;padding:10px 12px;margin-bottom:10px}.docos-thread .said+.said,.thread .said+.said,.x7 .said+.said{border-top:1px solid #e8eaed;margin-top:8px;padding-top:8px}.draft{border:2px solid #1a73e8;background:#fff;border-radius:8px;padding:8px;font-size:14px;margin-bottom:10px}
.look-doc .chat{width:280px;background:#fff;border:1px solid #dadce0;border-radius:10px;padding:10px;overflow:auto}.chat .said{margin-bottom:8px}.look-doc .chat .said p{font-size:13px}
.look-game canvas,.look-stream video{position:fixed;inset:0;width:100vw;height:100vh;object-fit:cover}.score{position:fixed;top:12px;left:16px;font-size:22px;font-weight:bold;background:#fffc;padding:4px 12px;border-radius:6px;white-space:pre}.look-game .chat{position:fixed;left:16px;bottom:16px;width:420px;background:#000b;color:#fff;border-radius:6px;padding:10px}.look-game .said small{display:none}.look-game .said p{display:inline;margin-left:8px}
.player{width:840px}.player video{width:100%;height:430px;object-fit:cover;background:#000}.player h1{font-size:20px}.player p{margin:4px 0}.rail{width:400px}
.look-chat .chat{padding:20px 60px}.look-chat .said{background:#fff;border-radius:14px;padding:10px 16px;max-width:520px}.results{width:760px}.result{margin-bottom:22px}.result h3{color:#1a0dab;font-weight:normal;font-size:20px}.result p{margin:0}.docbar .query{border:1px solid #dadce0;border-radius:20px;padding:6px 20px;font-size:16px}
.card{background:#fff;border:1px solid #dadce0;border-radius:8px;padding:18px 22px;margin-bottom:12px}ol{background:#fff;padding:20px 60px;width:900px}li{padding:12px 6px;font-size:18px}li input{float:right;height:32px;width:220px}
.dark{background:#131314;color:#e8eaed}.dark .docbar,.dark .docos-thread,.dark .chat{background:#1f1f1f;color:#e8eaed;border-color:#444}.dark .said small,.dark .docbar span{color:#bdc1c6}`;

/** "<" is written as \\x3c inside the script, so no words on a page can end it early. */
const inScript = (v: View): string => JSON.stringify(v).replaceAll('<', '\\x3c');
const page = (v: View): string => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Loading</title>
<style>${style}:root{--zoom:${v.zoom}}</style></head><body></body><script>${client}
fixture.show(${inScript(v)});document.currentScript.remove()</script></html>`;

/** For the plain local server: no frames, so nothing can point outside. */
export const htmlFor = (v: View): string => page(v);
/** As Google does, a document carries a hidden sign-in frame. A picture rule that counts any frame would never picture a document. */
const SIGN_IN_FRAME = 'https://accounts.google.com/invented-frame';
const htmlForAttached = (v: View): string => page(v).replace('document.currentScript.remove()', () => (v.look === 'doc'
    ? `{const f=document.createElement('iframe');f.style.display='none';f.src='${SIGN_IN_FRAME}';document.documentElement.append(f)}` : '') + 'document.currentScript.remove()');

/** Answers every request in a Playwright context. Anything unknown is refused and listed, so a stray call cannot get out. */
export class InventedWeb {
  readonly refused: string[] = [];
  readonly #home: string | null;
  /** home: the address of a real server on this machine, if an extension under test must reach one. Nothing else gets out. */
  constructor(home: string | null = null) { this.#home = home; }
  readonly #views = new Map<string, View>();
  async attach(context: BrowserContext): Promise<void> {
    await context.route('**/*', async (route) => {
      const url = route.request().url();
      const v = this.#views.get(url);
      if (v) return route.fulfill({ contentType: 'text/html', body: htmlForAttached(v) });
      if (url === SIGN_IN_FRAME) return route.fulfill({ contentType: 'text/html', body: '<title>frame</title>' });
      if (/\/favicon\.ico$/.test(url)) return route.fulfill({ status: 404, body: '' });
      if (!/^https?:/.test(url) || (this.#home !== null && new URL(url).origin === this.#home)) return route.fallback();
      this.refused.push(url);
      return route.abort();
    });
  }
  async go(tab: Tab, v: View): Promise<void> {
    this.#views.set(v.url, v);
    await tab.goto(v.url);
    await tab.evaluate(() => window.fixture.ready());
  }
  /** Changes an open page without loading it again. A new address moves inside the page, as a video site does. */
  async change(tab: Tab, v: View): Promise<void> {
    this.#views.set(v.url, v);
    await tab.evaluate(async (next) => {
      if (location.href !== next.url) history.pushState(null, '', next.url);
      window.fixture.show(next);
      await window.fixture.ready();
    }, v);
  }
}
/** What the laptop does: JPEG, quality 60, full width. */
export const picture = (tab: Tab): Promise<Buffer> => tab.screenshot({ type: 'jpeg', quality: 60 });
export const HEIGHT = 650;
