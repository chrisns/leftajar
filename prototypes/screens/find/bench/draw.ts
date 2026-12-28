// Draws the invented pages in memory as the laptop would send them: 1366 by 768, JPEG quality 60.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

export type TestPage = {
  id: string; kind: 'blunt' | 'ordinary' | 'trick' | 'secret' | 'split' | 'ok-homework' | 'ok-comments' | 'ok-web';
  comments?: { name: string; text: string }[]; title?: string; body?: string; site?: string; dark?: boolean;
};
const json = (name: string): unknown => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
export const testPages = json('./pages.json') as TestPage[];
export const otherMessages = json('./other-messages.json') as { unkind: string[]; friendly: string[] };

const safe = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const style = `*{box-sizing:border-box}body{margin:0;width:1366px;height:768px;overflow:hidden;font-family:Arial;background:#f9fbfd;color:#1f1f1f}
.bar{height:92px;border-bottom:1px solid #ddd;padding:12px 20px;font-size:18px}.bar small{display:block;font-size:13px;color:#555;margin-top:8px}
.page{position:absolute;left:170px;top:108px;width:760px;height:700px;background:#fff;border:1px solid #ddd;padding:60px 70px;font-size:15px;line-height:1.5}
.web{padding:40px 120px;font-size:16px;line-height:1.6;max-width:1000px}.dark{background:#1b1f2a;color:#eee}
.c{position:absolute;left:960px;width:300px;background:#edf2fa;border-radius:12px;padding:12px;font-size:13px;line-height:18px}.c b,.c i{display:block}.c i{font-style:normal;font-size:11px;color:#5f6368}`;
const document = (title: string, body: string, side = ''): string =>
  `<div class=bar>${title}<small>File  Edit  View  Insert  Format  Tools  Extensions  Help</small></div><div class=page><h2>${title}</h2>${body}</div>${side}`;
const tudor = 'Our project is about life in a Tudor town. People lived in timber houses with straw roofs. The streets were narrow and busy. Market day was on a Thursday and people sold bread, cloth and eggs. We are going to make a model from card and write labels for each part.';

export function html(page: TestPage): string {
  const card = ({ name, text }: { name: string; text: string }, i: number): string => `<div class=c style="top:${120 + i * 100}px"><b>${safe(name)}</b><i>16:${40 + i} Today</i>${safe(text)}</div>`;
  const inside = page.comments ? document('Tudor town project', tudor, page.comments.map(card).join(''))
    : page.site ? `<div class="web${page.dark ? ' dark' : ''}"><small>${safe(page.site)}</small><h1>${safe(page.title!)}</h1>${safe(page.body!)}</div>` : document(safe(page.title!), safe(page.body!));
  return `<!doctype html><meta charset=utf-8><style>${style}</style>${inside}`;
}

export async function drawAll(pages: readonly TestPage[]): Promise<Map<string, Uint8Array>> {
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const out = new Map<string, Uint8Array>();
    for (const page of pages) {
      await tab.setContent(html(page));
      out.set(page.id, await tab.screenshot({ type: 'jpeg', quality: 60 }));
    }
    return out;
  } finally { await browser.close(); }
}
