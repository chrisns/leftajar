import { PageText } from '#contract';
import { soon } from './time.ts';

// OFF unless the setting copyPageText is true. The pictures do not depend on anything here.
//
// The class names come from the code Google sent with its own public sample Doc on 22 December 2026, read signed out.
// NOT TRIED on a real signed-in Doc with real comments. Google can rename them at any time, so anything not recognised
// comes back as "unreadable", never as an empty list.

/** Google Docs, Sheets and Slides. Every other page gives null: a page we do not try to read. */
const canRead = (url: string): boolean => /^https:\/\/docs\.google\.com\/(document|spreadsheets|presentation)\//.test(url);

export async function readPageText(tabId: number, url: string): Promise<PageText | null> {
  if (!canRead(url)) return null;
  const answers = await soon(chrome.scripting.executeScript({ target: { tabId }, injectImmediately: true, func: readDocs }), 2000);
  const read = PageText.safeParse(answers?.[0]?.result);
  return read.success ? read.data : { comments: { state: 'unreadable' }, chat: { state: 'unreadable' } };
}

/** Runs inside the page, so it must stand entirely alone. Its answer is checked against the contract above. */
export function readDocs(): unknown {
  const most = 300;
  const longest = 5000;
  const showing = (e: Element | null): e is Element => e !== null && e.checkVisibility({ visibilityProperty: true });
  const all = (selector: string): Element[] => [...document.querySelectorAll(selector)].filter(showing);
  const words = (e: Element | null): string => (e instanceof HTMLElement ? e.innerText : e?.textContent ?? '').trim();
  // Never the box somebody is still typing in.
  const typing = (e: Element): boolean => e.matches('.docos-input, .docos-input *') || (e as HTMLElement).isContentEditable
    || e.querySelector('textarea, [contenteditable]:not([contenteditable=false]), [role=textbox]') !== null;

  const threads = '.docos-anchoreddocoview, .docos-streamdocoview';
  const post = '.docos-anchoredreplyview, .docos-streamreplyview, .docos-streamrootreplyview';
  const body = '.docos-replyview-body, .docos-anchoredreplyview-body, .docos-streamreplyview-body, .docos-streamdocoview-body';
  const author = '.docos-anchoredreplyview-author, .docos-streamreplyview-author, .docos-streamdocoview-author';
  const time = '.docos-replyview-timestamp, .docos-anchoredreplyview-timestamp, .docos-streamreplyview-timestamp, .docos-streamdocoview-timestamp';

  function comments(): unknown {
    // The same thread can show in the margin and in the side panel, so each place is counted apart. Five of one insult are five.
    const places = { margin: new Map<string, unknown[]>(), panel: new Map<string, unknown[]>() };
    let missed = false;
    const bodies = all(body).filter((b) => !typing(b) && b.parentElement?.closest(body) == null);
    for (const b of bodies) {
      const thread = b.closest(threads);
      const home = b.closest(post) ?? thread;
      const text = words(b);
      if (!home || !thread || text === '') { missed = true; continue; }
      const first = bodies.find((other) => other.closest(threads) === thread) === b;
      const message = {
        kind: b.closest('.docos-replyview-suggest') ? 'suggestion' : first ? 'comment' : 'reply',
        author: words(home.querySelector(author)).slice(0, 200) || null, timeShown: words(home.querySelector(time)).slice(0, 100) || null,
        text: text.slice(0, longest),
      };
      if (message.author === null) missed = true;
      if (text.length > longest) missed = true;
      const place = thread.matches('.docos-streamdocoview') ? places.panel : places.margin, key = JSON.stringify([message.author, message.timeShown, message.text]);
      place.set(key, [...(place.get(key) ?? []), message]);
    }
    const messages = [...places.margin.values()].flat();
    for (const [key, copies] of places.panel) messages.push(...copies.slice(places.margin.get(key)?.length ?? 0));
    // Something that looks like a message, under a name we do not know.
    if (all('[class*="docos-"][class*="body"]').some((e) => words(e) !== '' && !typing(e) && !bodies.some((b) => b.contains(e) || e.contains(b)))) missed = true;
    const folded = all('.docos-showrepliesbutton-container, .docos-collapsed-replyview, .docos-show-more').length > 0;
    if (messages.length > 0) return { state: 'read', messages: messages.slice(0, most), cutShort: missed || folded || messages.length > most };
    if (missed) return { state: 'unreadable' };
    if (all('.docos-streampane-zero-state').length > 0) return { state: 'read', messages: [], cutShort: false };
    // Only said when the comment button is where we expect it, which shows this is still the page we know.
    return document.querySelector('.docos-commentsbutton, #docs-docos-commentsbutton') ? { state: 'panel-shut' } : { state: 'unreadable' };
  }
  // How Google marks up a chat message was not found, so an open chat is always "unreadable". The picture still shows it.
  function chat(): unknown {
    const known = document.querySelector('#docs-chat-message-a11y') !== null;
    const open = all('[id*="docs-chat"], [class*="docs-chat"]').some((e) => e.id !== 'docs-chat-message-a11y' && !/badge|button/.test(e.id + e.getAttribute('class')));
    return { state: known && !open ? 'panel-shut' : 'unreadable' };
  }
  return { comments: comments(), chat: chat() };
}
