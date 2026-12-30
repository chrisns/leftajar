import type { Act, Counts, Say, Strip } from '../messages.ts';
import { box, button, buttonWords, el, notOnPaper, ourNotes, statusLine, wordsOn } from './box.ts';

const noteMs = 12_000;
const signsOfLife = ['pointermove', 'pointerdown', 'keydown', 'wheel'];
/** Notes nobody was there to read. */
const waiting = new Set<() => void>();
/** Called before the curtain is made: on a covered page it keeps keys and taps from every listener that comes after its own. */
export function watchForSomebody(signal: AbortSignal): void {
  for (const type of signsOfLife) addEventListener(type, (event) => {
    if (!event.isTrusted) return;
    for (const moved of waiting) moved();
    waiting.clear();
  }, { capture: true, passive: true, signal });
}
/** The word and the colour say the same thing, so nobody needs to see the colour. */
const kinds: Record<Counts, [word: string, colour: string]> = { fun: ['Fun time', '#a3400d'], free: ['Free time', '#1d4f91'], homework: ['Homework', '#1f6f63'], nothing: ['Not fun time', '#1f6f63'] };
/** The small strip with what this time counts as, the time left and the buttons, and the notes that pop up above everything, a full-screen game included. */
export class Corner {
  #strip: { host: HTMLElement; key: string; /** Nothing on it to press. */ see: boolean } | null = null;
  #folded = false;
  #wanted: Strip | null = null;
  readonly #notes = new Map<string, HTMLElement>();
  readonly #said = new Set<string>();
  readonly #act: (what: Act) => Promise<string>;
  constructor(act: (what: Act) => Promise<string>, signal: AbortSignal) {
    this.#act = act;
    document.addEventListener('fullscreenchange', () => {
      this.#draw(); // a strip in the corner of a full-screen game would only be in the way
      for (const host of this.#notes.values()) { host.hidePopover(); host.showPopover(); } // what goes full screen later is drawn above what came before
    }, { signal });
    // With nothing to press on it, it lets every press through and fades under the pointer, so homework can be read and pressed beneath it.
    const near = (event: PointerEvent): void => {
      const host = this.#strip?.see ? this.#strip.host : null;
      if (!host) return;
      const { left, right, top, bottom } = host.getBoundingClientRect();
      host.style.setProperty('opacity', event.clientX > left - 8 && event.clientX < right + 8 && event.clientY > top - 8 && event.clientY < bottom + 8 ? '0.12' : '1', 'important');
    };
    for (const type of ['pointermove', 'pointerdown'] as const) addEventListener(type, near, { capture: true, passive: true, signal });
  }

  /** Each once. Takes no keys, taps or focus, so a game carries on under it. */
  say({ id, text, wait }: Say): void {
    if (this.#said.has(id) || !text) return;
    this.#said.add(id);
    const { host, root } = box('leftajar-note', `inset:${1 + this.#notes.size * 5}rem auto auto 50%;transform:translateX(-50%);max-width:34rem;padding:.8rem 1.4rem;border-radius:.8rem;background:#1f2933;color:#fff;font-size:22px;pointer-events:none;box-shadow:0 2px 12px #0008`);
    notOnPaper(root);
    const line = el('div', text);
    line.setAttribute('role', 'status');
    root.append(line);
    ourNotes.add(host);
    document.documentElement.append(host);
    host.showPopover();
    this.#notes.set(id, host);
    const go = (): void => { setTimeout(() => { host.remove(); this.#notes.delete(id); }, noteMs); };
    if (wait) waiting.add(go); else go();
  }
  /** More time brings a warning back: these are still to come. */
  forget(ids: readonly string[]): void { for (const id of ids) this.#said.delete(id); }

  show(strip: Strip | null): void { this.#wanted = strip; this.#draw(); }
  clear(): void { this.#wanted = null; this.#draw(); this.#notes.forEach((n) => { n.remove(); }); this.#notes.clear(); }

  #draw(): void {
    const strip = document.fullscreenElement ? null : this.#wanted;
    const key = JSON.stringify([strip && { ...strip, time: '' }, this.#folded]);
    if (this.#strip && strip && this.#strip.key === key && this.#strip.host.isConnected) { this.#time(strip.time); return; }
    document.querySelectorAll('leftajar-strip').forEach((old) => { old.remove(); });
    this.#strip = null;
    if (!strip || !document.documentElement) return;
    const see = strip.buttons.length === 0 && !strip.claim;
    const { host, root } = box('leftajar-strip', 'inset:auto 1rem .4rem auto;padding:.3rem .5rem;border-radius:.8rem;background:#fbfaf7;font-size:16px;box-shadow:0 1px 8px #0006;max-width:26rem' + (see ? ';pointer-events:none' : ''));
    notOnPaper(root);
    const status = statusLine();
    const [word, colour] = kinds[strip.counts];
    const line = see ? el('div') : el('button', '', 'all:unset;outline:revert;cursor:pointer');
    if (!see) line.addEventListener('click', () => { this.#folded = !this.#folded; this.#draw(); });
    const time = el('span', '', 'font-weight:600');
    line.append(el('span', word, `display:inline-block;margin-right:.5rem;padding:0 .5rem;border-radius:.5rem;background:${colour};color:#fff;font-weight:600`), time);
    this.#time = (text) => { time.textContent = text; };
    this.#time(strip.time);
    root.append(line);
    if (!see && !this.#folded) {
      if (strip.buttons.length > 0) root.append(el('div', strip.still ? 'Fun ends soon. Still need this page?' : 'What is this for?', 'margin-top:.2rem'));
      for (const b of strip.buttons) root.append(button(wordsOn(b, strip.still), () => this.#act({ what: 'press', button: b }), status));
      if (strip.claim) root.append(...this.#claimed(strip.claim, status, strip.still));
      root.append(status);
    }
    document.documentElement.append(host);
    host.showPopover();
    this.#strip = { host, key, see };
  }
  #time: (text: string) => void = () => undefined;

  #claimed({ button: said, words }: NonNullable<Strip['claim']>, status: HTMLElement, still = false): HTMLElement[] {
    const parts: HTMLElement[] = [el('div', (still ? 'Carrying on. Your grown-ups can see this.' : buttonWords[said]) + (words ? (still ? ' ' : ': ') + words : ''), 'margin-top:.2rem')];
    if (said === 'for-school' && words === null) {
      const line = el('input', '', 'font:inherit;padding:.3rem;width:11rem;box-sizing:border-box');
      line.placeholder = 'What is it for?';
      line.maxLength = 300;
      line.setAttribute('aria-label', 'What is it for?');
      parts.push(line, button('Save', () => this.#act({ what: 'words', words: line.value }), status));
    }
    parts.push(button('Finished', () => this.#act({ what: 'finish' }), status));
    return parts;
  }
}
