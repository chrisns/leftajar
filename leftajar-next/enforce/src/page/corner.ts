import type { Act, Say, Strip } from '../messages.ts';
import { box, button, buttonWords, el, statusLine } from './box.ts';

const noteMs = 12_000;
/** The small strip with the time left and the buttons, and the notes that pop up above everything, a full-screen game included. */
export class Corner {
  #strip: { host: HTMLElement; key: string } | null = null;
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
  }

  /** Each once. Takes no keys, taps or focus, so a game carries on under it. */
  say({ id, text }: Say): void {
    if (this.#said.has(id) || !text) return;
    this.#said.add(id);
    const { host, root } = box('leftajar-note', `inset:${1 + this.#notes.size * 5}rem auto auto 50%;transform:translateX(-50%);max-width:34rem;padding:.8rem 1.4rem;border-radius:.8rem;background:#1f2933;color:#fff;font-size:22px;pointer-events:none;box-shadow:0 2px 12px #0008`);
    const line = el('div', text);
    line.setAttribute('role', 'status');
    root.append(line);
    document.documentElement.append(host);
    host.showPopover();
    this.#notes.set(id, host);
    setTimeout(() => { host.remove(); this.#notes.delete(id); }, noteMs);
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
    const { host, root } = box('leftajar-strip', 'inset:auto 1rem 1rem auto;padding:.4rem .8rem;border-radius:.8rem;background:#fbfaf7;font-size:16px;box-shadow:0 1px 8px #0006;max-width:20rem');
    const status = statusLine();
    const time = el('button', '', 'all:unset;cursor:pointer;font-weight:600');
    time.addEventListener('click', () => { this.#folded = !this.#folded; this.#draw(); });
    this.#time = (text) => { time.textContent = text; };
    this.#time(strip.time);
    root.append(time);
    if (!this.#folded) {
      if (strip.buttons.length > 0) root.append(el('div', 'What is this for?', 'margin-top:.2rem'));
      for (const b of strip.buttons) root.append(button(buttonWords[b], () => this.#act({ what: 'press', button: b }), status));
      if (strip.claim) root.append(...this.#claimed(strip.claim, status));
      root.append(status);
    }
    document.documentElement.append(host);
    host.showPopover();
    this.#strip = { host, key };
  }
  #time: (text: string) => void = () => undefined;

  #claimed({ button: said, words }: NonNullable<Strip['claim']>, status: HTMLElement): HTMLElement[] {
    const parts: HTMLElement[] = [el('div', buttonWords[said] + (words ? ': ' + words : ''), 'margin-top:.2rem')];
    if (said === 'for-school' && words === null) {
      const line = el('input', '', 'font:inherit;padding:.3rem;width:11rem;box-sizing:border-box');
      line.placeholder = 'What is it for?';
      line.maxLength = 300;
      line.setAttribute('aria-label', 'What is it for?');
      // The page must not hear what is typed to us.
      for (const type of ['keydown', 'keypress', 'keyup', 'input'] as const) line.addEventListener(type, (event) => { event.stopPropagation(); });
      parts.push(line, button('Save', () => this.#act({ what: 'words', words: line.value }), status));
    }
    parts.push(button('Finished', () => this.#act({ what: 'finish' }), status));
    return parts;
  }
}
