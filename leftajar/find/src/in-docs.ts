// Google Docs, Sheets and Slides. The class names come from the code Google sent with its own public sample Doc on 22 December
// 2026, read signed out. NOT TRIED on a real signed-in Doc with real comments. Google can rename them at any time, so anything
// not recognised comes back as "unreadable", never as an empty list.

/** Runs inside the page, so it must stand entirely alone. copy.ts checks its answer against the contract. */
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
    // Each message's copies in the margin and in the side panel, kept apart.
    const seen = new Map<string, [unknown[], unknown[]]>();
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
      const key = JSON.stringify([message.author, message.timeShown, message.text]);
      const views = seen.get(key) ?? [[], []];
      views[thread.matches('.docos-streamdocoview') ? 1 : 0].push(message);
      seen.set(key, views);
    }
    // Something that looks like a message, under a name we do not know.
    if (all('[class*="docos-"][class*="body"]').some((e) => words(e) !== '' && !typing(e) && !bodies.some((b) => b.contains(e) || e.contains(b)))) missed = true;
    const folded = all('.docos-showrepliesbutton-container, .docos-collapsed-replyview, .docos-show-more').length > 0;
    // The same thread can show in both places, so the two are never added: the place showing more copies gives them all.
    const messages = [...seen.values()].flatMap(([margin, panel]) => (panel.length > margin.length ? panel : margin));
    if (messages.length > 0) return { state: 'read', messages: messages.slice(0, most), cutShort: missed || folded || messages.length > most };
    if (missed) return { state: 'unreadable' };
    if (all('.docos-streampane-zero-state').length > 0) return { state: 'read', messages: [], cutShort: false };
    // Only said when the comment button is where we expect it, which shows this is still the page we know.
    return document.querySelector('.docos-commentsbutton, #docs-docos-commentsbutton') ? { state: 'shut' } : { state: 'unreadable' };
  }
  // How Google marks up a chat message was not found, so an open chat is always "unreadable". The picture still shows it.
  function chat(): unknown {
    const known = document.querySelector('#docs-chat-message-a11y') !== null;
    const open = all('[id*="docs-chat"], [class*="docs-chat"]').some((e) => e.id !== 'docs-chat-message-a11y' && !/badge|button/.test(e.id + e.getAttribute('class')));
    return { state: known && !open ? 'shut' : 'unreadable' };
  }
  return { comments: comments(), chat: chat() };
}
