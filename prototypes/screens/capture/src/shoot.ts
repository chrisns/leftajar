import { Picture, type Page, type PageText } from '#contract';
import type { SkipReason } from '#contract/laptop-only';
import { check, type Fine } from './check.ts';
import { fromBase64, jpegSize, sha256 } from './bytes.ts';
import { nameOf, type Privacy } from './private.ts';
import { stirs, tabStirs } from './stirs.ts';
import { instantOf, soon, wait } from './time.ts';

export type Shot = { picture: Picture; jpeg: Uint8Array<ArrayBuffer>; page: Page; text: PageText | null; tab: Fine['tab'] };
export type Result = { shot: Shot } | { shot: null; why: SkipReason; hidden: boolean };
export type ReadText = (tabId: number, url: string) => Promise<PageText | null>;

const giveUpAfter = 5_000;
/** Chrome allows two pictures a second across the whole extension. */
const betweenPictures = 600;
let last = -Infinity;

/** A new tab is in the list because one opened for a second must not cost the minute. */
const tryAgain: SkipReason[] = ['still-loading', 'cannot-check', 'check-failed', 'page-changed', 'browser-page'];

/** One window, with one more try if the page was on the move. */
export async function shoot(privacy: Privacy, windowId: number, readText: ReadText | null): Promise<Result> {
  const first = await attempt(privacy, windowId, readText);
  if (first.shot || first.hidden || !tryAgain.includes(first.why)) return first;
  await wait(3_000);
  return attempt(privacy, windowId, readText);
}

/** Look, take, look again. If anything moved, the picture is thrown away. */
async function attempt(privacy: Privacy, windowId: number, readText: ReadText | null): Promise<Result> {
  const stirred = stirs(windowId);
  const before = await check(privacy, windowId);
  if (!before.ok) return { shot: null, ...before };
  const moves = tabStirs(before.tab.id, before.tab.url);

  const taken = await take(windowId);
  if (typeof taken === 'string') return { shot: null, why: taken, hidden: false };
  // Read at the same moment and covered by the same second check, so words never outlive a refused picture.
  const text = readText ? await readText(before.tab.id, before.tab.url) : null;

  const after = await check(privacy, windowId);
  if (!after.ok) return { shot: null, ...after };
  if (!samePage(before, after) || stirs(windowId) !== stirred || tabStirs(after.tab.id, after.tab.url) !== moves) return { shot: null, why: 'page-changed', hidden: false };

  const page = nameOf(privacy, { url: after.address, title: after.tab.title });
  const size = jpegSize(taken.jpeg);
  if (!page) return { shot: null, why: 'cannot-check', hidden: false };
  const picture = size && Picture.safeParse({
    id: crypto.randomUUID(), source: { kind: 'window' }, takenAt: instantOf(taken.at), mime: 'image/jpeg', ...size,
    bytes: taken.jpeg.length, sha256: await sha256(taken.jpeg),
  });
  if (!picture?.success) return { shot: null, why: 'capture-failed', hidden: false };
  return { shot: { picture: picture.data, jpeg: taken.jpeg, page, text, tab: after.tab } };
}
const samePage = (a: Fine, b: Fine): boolean => a.tab.id === b.tab.id && a.tab.url === b.tab.url && a.document === b.document;

async function take(windowId: number): Promise<{ jpeg: Uint8Array<ArrayBuffer>; at: number } | SkipReason> {
  // The second quality is only for a picture too big to send.
  for (const quality of [60, 30]) {
    await wait(Math.max(0, last + betweenPictures - Date.now()));
    const at = last = Date.now();
    let failed = false;
    const url = await soon(chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality }).catch((error: unknown) => { failed = true; throw error; }), giveUpAfter);
    if (!url) return failed ? 'capture-failed' : 'took-too-long';
    const jpeg = fromBase64(url.slice(url.indexOf(',') + 1));
    if (jpeg.length <= 3_000_000) return { jpeg, at };
  }
  return 'capture-failed';
}
