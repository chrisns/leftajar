import type { Act, Cover } from '../messages.ts';
import { box, button, codeBox, el, hardened, ourNotes, statusLine, wordsOn } from './box.ts';
import type { Typed } from './typed.ts';

const name = 'leftajar-cover';
/** Three seconds of putting it back is an argument with the page. */
const mostMisses = 12;
/** Keys, taps and wheels that must not reach a page behind the curtain. A controller cannot be stopped: that is why games are left. */
const touches = ['keydown', 'keyup', 'keypress', 'beforeinput', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchend', 'wheel', 'paste', 'drop'];

/** Drawn over a page that must stop. The page stays underneath exactly as it was. */
export class Curtain {
  #cover: Cover | null = null;
  /** A modal dialog of ours holding the box: the page's own dialog would otherwise keep the child from pressing our buttons. */
  #made: { frame: HTMLDialogElement; style: string; host: HTMLElement } | null = null;
  #madeInert = false;
  /** A code half typed, for when the cover has to be drawn again. */
  #half = (): string => '';
  /** Looks in a row, a quarter of a second apart, that found it gone or covered. */
  #misses = 0;
  readonly #typed: Typed;
  readonly #act: (what: Act) => Promise<string>;
  readonly #lost: () => void;
  /** lost: the page will not let it stay. */
  constructor(typed: Typed, act: (what: Act) => Promise<string>, lost: () => void, signal: AbortSignal) {
    this.#typed = typed;
    this.#act = act;
    this.#lost = lost;
    for (const type of touches) addEventListener(type, (event) => {
      if (!this.#cover || (this.#made && event.composedPath().includes(this.#made.host))) return;
      event.stopImmediatePropagation();
      if (!(event instanceof KeyboardEvent)) event.preventDefault(); // Chrome's own keys still work
    }, { capture: true, passive: false, signal });
    document.addEventListener('play', () => { if (this.#cover) this.#hold(); }, { capture: true, signal });
    document.addEventListener('enterpictureinpicture', () => { if (this.#cover) this.#hold(); }, { capture: true, signal });
    document.addEventListener('fullscreenchange', () => { if (this.#cover) { this.#hold(); this.#raise(); } }, { signal });
    // Whatever the page opens above it, it goes above that. A page that takes it away or hides it gets it back within a quarter of a second.
    document.addEventListener('toggle', (event) => { if (this.#cover && event.target !== this.#made?.frame && !(event.target && ourNotes.has(event.target)) && (event as ToggleEvent).newState === 'open') this.#raise(); }, { capture: true, signal });
    const mend = setInterval(() => { if (this.#cover) this.#mend(); }, 250);
    signal.addEventListener('abort', () => { clearInterval(mend); });
  }

  draw(cover: Cover): void {
    const same = JSON.stringify(cover) === JSON.stringify(this.#cover) && this.#whole();
    this.#cover = cover;
    this.#hold();
    if (same) return; // do not wipe what the child is reading
    const half = this.#half();
    this.#remove();
    const all = 'inset:0;width:100vw;height:100vh;max-width:none;max-height:none;padding:0;overflow:auto;background:#fbfaf7;';
    const { host, root } = box(name, all + 'display:grid;place-items:center');
    host.removeAttribute('popover');
    const frame = document.createElement('dialog');
    frame.setAttribute('closedby', 'none');
    frame.style.cssText = hardened(all + 'position:fixed;margin:0;border:0;display:block;z-index:2147483647');
    frame.append(host);
    this.#half = () => root.querySelector('input')?.value ?? '';
    this.#made = { frame, style: frame.style.cssText + host.style.cssText, host };
    const card = el('div', '', 'max-width:34rem;padding:2rem;text-align:center');
    card.setAttribute('role', 'alertdialog');
    card.setAttribute('aria-label', cover.title);
    const status = statusLine();
    const words = this.#typed.words();
    card.append(el('h1', cover.title, 'font-size:1.8rem;line-height:1.2;margin:0 0 .6rem'), el('p', cover.body, 'margin:.4rem 0'), ...(cover.opens ? [el('p', `It opens again at ${cover.opens}.`, 'margin:.4rem 0;font-weight:600')] : []), ...(cover.body.includes('kept here') ? [] : [el('p', 'This page is still here underneath, just as you left it.', 'margin:.4rem 0')]));
    for (const b of cover.buttons) card.append(button(wordsOn(b, cover.still), () => this.#act({ what: 'press', button: b }), status));
    if (cover.ask) { const what = cover.ask; card.append(button(what === 'time' ? 'Ask for 15 more minutes' : 'Ask for this site', () => this.#act({ what: 'ask', for: what, words: null }), status)); }
    if (cover.code) card.append(codeBox((typed) => this.#act({ what: 'code', typed }), status, half));
    card.append(status);
    if (words) {
      const area = el('textarea', '', 'width:100%;height:8rem;font:inherit;padding:.5rem;box-sizing:border-box');
      area.value = words;
      area.readOnly = true;
      area.setAttribute('aria-label', 'What you typed');
      card.append(el('p', 'Your words are safe while this page stays open. To keep them, copy them into a document:', 'margin:1rem 0 .3rem'), area);
    }
    card.append(el('p', 'Childline is always open: 0800 1111 or childline.org.uk', 'margin:1.2rem 0 0'));
    root.append(card);
    this.#raise();
  }
  get up(): boolean { return this.#cover !== null; }
  lift(): void {
    if (this.#madeInert && document.body) document.body.inert = false;
    this.#madeInert = false;
    this.#cover = null;
    this.#misses = 0;
    this.#remove();
  }

  #remove(): void { this.#made?.frame.close(); document.querySelectorAll(name).forEach((old) => { (old.closest('dialog') ?? old).remove(); }); this.#made = null; }
  #raise(): void {
    if (!this.#made) return;
    const { frame, host } = this.#made;
    if (host.parentElement !== frame) frame.append(host);
    if (!frame.isConnected) document.documentElement.append(frame);
    frame.close();
    frame.showModal();
    // A note that was up already is still to be read.
    document.querySelectorAll<HTMLElement>('leftajar-note').forEach((note) => { if (ourNotes.has(note)) { note.hidePopover(); note.showPopover(); } });
  }
  #whole(): boolean {
    if (!this.#made) return false;
    const { frame, host, style } = this.#made;
    return frame.isConnected && frame.matches(':modal') && host.parentElement === frame && frame.style.cssText + host.style.cssText === style
      && document.elementFromPoint(innerWidth / 2, innerHeight / 2) === host;
  }
  #mend(): void {
    this.#hold();
    if (this.#whole()) { this.#misses = 0; return; }
    // In a hidden or tiny window nothing can be told, so nothing is counted.
    if (document.visibilityState === 'visible' && innerWidth > 0 && innerHeight > 0 && (this.#misses += 1) >= mostMisses) { this.#misses = 0; this.#lost(); }
    // Tampered with: made again from nothing. Otherwise only something above it.
    const { frame, host, style } = this.#made ?? {};
    if (this.#cover && (!frame || frame.style.cssText + host!.style.cssText !== style)) this.draw(this.#cover); else this.#raise();
  }
  #hold(): void {
    if (document.body && !document.body.inert) { document.body.inert = true; this.#madeInert = true; }
    document.querySelectorAll<HTMLMediaElement>('video, audio').forEach((m) => { if (!m.paused) m.pause(); });
    if (document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => undefined);
    (globalThis as { documentPictureInPicture?: { window: Window | null } }).documentPictureInPicture?.window?.close();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
  }
}
