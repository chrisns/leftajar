import type { FromPage, Reply, ToPage } from './messages.ts';
import type { Cover } from './words.ts';

// Runs inside every web page. It draws the cover when told to, and reads nothing from the page.
const flag = '__leftajarCover';
const world = globalThis as unknown as Record<string, (() => boolean) | undefined>;
/** After an update the old copy is still here, but cut off: it can hear nothing. It must stand down for the new one. */
const connected = (): boolean => chrome.runtime?.id !== undefined;
/** Not more often than this, or a page that keeps undoing the cover would lock up its own tab. */
const mendEveryMs = 200;
if (!world[flag]?.()) {
  world[flag] = connected;
  start();
}

function start(): void {
  let host: HTMLElement | null = null;
  let shown: Cover | null = null;
  let style = '';

  const ask = (kind: FromPage['kind']): Promise<Reply> => chrome.runtime.sendMessage<FromPage, Reply>({ kind } as FromPage);

  const holdStill = (): void => {
    if (!shown || !connected()) return;
    if (document.body) document.body.inert = true; // no typing or clicking underneath
    document.querySelectorAll<HTMLMediaElement>('video, audio').forEach((m) => m.pause());
    // Windows that float above the cover: a video, or part of the page itself.
    if (document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => undefined);
    (globalThis as { documentPictureInPicture?: { window: Window | null } }).documentPictureInPicture?.window?.close();
  };
  document.addEventListener('play', holdStill, true);
  document.addEventListener('enterpictureinpicture', holdStill, true);
  document.addEventListener('DOMContentLoaded', holdStill);

  const whole = (): boolean => host !== null && host.isConnected && host.matches(':popover-open') && host.style.cssText === style && document.body?.inert !== false;
  let mending = false;
  let mendedAt = -Infinity;
  /** Puts back a cover that the page has removed, hidden or reached under. */
  const mend = (): void => {
    if (!shown || mending || whole()) return;
    if (!connected()) { watcher.disconnect(); return; }
    const wait = mendedAt + mendEveryMs - performance.now();
    if (wait > 0) { mending = true; setTimeout(() => { mending = false; mend(); }, wait); return; }
    mendedAt = performance.now();
    draw(shown);
  };
  const watcher = new MutationObserver(mend);
  /** Of attributes, only those on our own element and the body: the page may change its own as often as it likes. */
  const watch = (): void => {
    watcher.disconnect();
    watcher.observe(document, { childList: true, subtree: true });
    if (host) watcher.observe(host, { attributes: true });
    if (document.body) watcher.observe(document.body, { attributes: true, attributeFilter: ['inert'] });
  };
  watch();

  /** Any cover, including one left by a copy of this script from before an update. */
  const sweep = (): boolean => {
    const found = document.querySelectorAll('leftajar-cover');
    found.forEach((old) => { old.remove(); });
    return found.length > 0;
  };

  function draw(cover: Cover): void {
    const same = shown?.title === cover.title && shown.body === cover.body && whole();
    shown = cover;
    holdStill();
    if (same) return;
    sweep();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);

    host = document.createElement('leftajar-cover');
    host.setAttribute('popover', 'manual'); // the browser's top layer, above anything the page can draw
    // !important throughout: nothing in the page's own styles can then hide it.
    host.style.cssText = 'all:initial;position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;border:0;padding:0;display:grid;place-items:center;background:#f4f1ea;color:#1d2b2a;font:18px/1.5 system-ui,sans-serif;z-index:2147483647'
      .replaceAll(';', '!important;') + '!important';
    style = host.style.cssText;
    const box = document.createElement('div');
    box.style.cssText = 'max-width:32rem;padding:2rem;text-align:center';
    box.setAttribute('role', 'alertdialog');
    box.setAttribute('aria-label', cover.title);
    const title = document.createElement('h1');
    title.style.cssText = 'font-size:1.8rem;line-height:1.2;margin:0 0 1rem';
    title.textContent = cover.title;
    const body = document.createElement('p');
    body.textContent = cover.body + ' Your page is still here underneath.';
    box.append(title, body);
    if (cover.ask) box.append(...askButton(cover.ask));
    host.attachShadow({ mode: 'closed' }).append(box);
    document.documentElement.append(host);
    host.showPopover();
    host.addEventListener('toggle', mend); // closed by the page's own script
    watch();
  }

  function askButton(what: 'time' | 'site'): HTMLElement[] {
    const button = document.createElement('button');
    button.textContent = what === 'time' ? 'Ask for 15 more minutes' : 'Ask for this site';
    button.style.cssText = 'font:inherit;padding:.7rem 1.4rem;border:0;border-radius:.6rem;background:#1f6f63;color:#fff;cursor:pointer';
    const answer = document.createElement('p');
    answer.setAttribute('role', 'status');
    button.addEventListener('click', (event) => {
      if (!event.isTrusted) return; // a page must not ask on the child's behalf
      button.disabled = true;
      ask('ask-from-cover').then(
        (reply) => { answer.textContent = reply.ok ? 'Asked. The answer will pop up here and in the Leftajar button.' : reply.message; },
        () => { answer.textContent = 'That did not work. Try the Leftajar button at the top of the browser.'; button.disabled = false; });
    });
    return [button, answer];
  }

  function clear(): void {
    const was = shown !== null;
    shown = null;
    host = null;
    if (!sweep() && !was) return;
    if (document.body) document.body.inert = false;
  }
  const hear = (message: ToPage): void => { if (message.kind === 'cover') draw(message.cover); else if (message.kind === 'uncover') clear(); };
  chrome.runtime.onMessage.addListener((message: ToPage) => { hear(message); });

  const hello = (): void => {
    ask('hello').then((reply) => {
      if (reply.ok) hear(reply.value ? { kind: 'cover', cover: reply.value as Cover } : { kind: 'uncover' });
    }).catch(() => undefined); // the extension was updated under us; the worker will put a new copy in
  };
  hello();
  addEventListener('pageshow', (event) => { if (event.persisted) hello(); }); // back from the back button's cache
}
