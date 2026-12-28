// Extension only. Reads a page and changes nothing on it: no click, no opened panel, no focus moved.
import { mostWordsBytes, PageWords, type Page, type Panel } from '@leftajar-next/contract';
import { canCopy } from './day.ts';
import { readDocs } from './in-docs.ts';

/**
 * Give it 0.1's own check, lookAt() in extension/src/page.ts, on the tab as it is now: the page if it may be pictured, or null.
 * There must be one judge of help sites, sign-in, banks and password boxes, so this file has none of its own.
 */
export type MayBePictured = (tabId: number) => Promise<Page | null>;
const mostMs = 2000;

/**
 * The words of a page whose picture was just taken, for the same page only. null means send nothing, and nothing says why: it is
 * the same for a page we never copy, one that may not be pictured, and one that has moved on. Any failure costs only the words.
 */
export async function copyWords(tabId: number, picture: { id: string; page: Page }, mayBePictured: MayBePictured): Promise<PageWords | null> {
  if (!canCopy(picture.page)) return null;
  const still = async (): Promise<boolean> => (await mayBePictured(tabId).catch(() => null))?.url === picture.page.url;
  if (!await still()) return null;
  const answers = await soon(chrome.scripting.executeScript({ target: { tabId }, injectImmediately: true, func: readDocs }));
  if (!await still()) return null;
  const read = PageWords.safeParse({ ...answers?.[0]?.result as object | undefined, pictureId: picture.id });
  return read.success ? fit(read.data) : { pictureId: picture.id, comments: { state: 'unreadable' }, chat: { state: 'unreadable' } };
}

/** For sendPageWords: at most eight pages and mostWordsBytes in one message. */
export function inMessages(pages: readonly PageWords[]): PageWords[][] {
  const out: PageWords[][] = [];
  for (const page of pages.map(fit)) {
    const last = out.at(-1);
    if (last && last.length < 8 && bytes([...last, page]) <= mostWordsBytes) last.push(page); else out.push([page]);
  }
  return out;
}

const bytes = (pages: readonly PageWords[]): number => new TextEncoder().encode(JSON.stringify({ pages })).length;
/** Of comments the last on the page go first; of chat the oldest. */
function fit(words: PageWords): PageWords {
  const drop = (panel: Panel, end: 'first' | 'last'): Panel => {
    if (panel.state !== 'read' || panel.messages.length === 0) return panel;
    const keep = Math.floor(panel.messages.length * 0.8);
    return { ...panel, cutShort: true, messages: end === 'last' ? panel.messages.slice(0, keep) : panel.messages.slice(panel.messages.length - keep) };
  };
  let now = words;
  while (bytes([now]) > mostWordsBytes) now = { ...now, comments: drop(now.comments, 'last'), chat: drop(now.chat, 'first') };
  return now;
}

async function soon<T>(job: Promise<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<null>((resolve) => { timer = setTimeout(() => { resolve(null); }, mostMs); });
  return Promise.race([job.catch(() => null), late]).finally(() => { clearTimeout(timer); });
}
