type Box = HTMLElement;
const inside = (event: Event): Element | null => { const first = event.composedPath()[0]; return first instanceof Element ? first : null; };
/** A search is not work, and a password is never looked at. */
const skipped = 'input[type=search],input[type=password],[role=searchbox],[role=combobox],input[name=q],input[name=search],input[name=search_query]';
const isLine = (e: Element): e is HTMLInputElement => e instanceof HTMLInputElement && ['text', 'email', 'url', 'number', 'tel', 'date'].includes(e.type);

/** Remembers the boxes a child typed in. What is in them is read only when a page must stop, to know if it may be left and to show it. */
export class Typed {
  readonly #boxes = new Set<Box>();
  #inFrame = false;
  listen(signal: AbortSignal): void {
    addEventListener('input', (event) => {
      const box = inside(event);
      if (!event.isTrusted || !(box instanceof HTMLElement) || box.matches(skipped)) return;
      if (box instanceof HTMLTextAreaElement || isLine(box)) this.#boxes.add(box);
      else if (box.isContentEditable) this.#boxes.add(outermost(box));
      else if (box instanceof HTMLSelectElement || box instanceof HTMLInputElement) this.#boxes.add(box); // an answer picked on a worksheet
    }, { capture: true, signal });
    // An editor in a frame is out of our sight, so having been in one is enough. Our own frame is VLC's picture, and nobody types there.
    const ours = chrome.runtime.getURL(''); // asked for now, because after an update it no longer can be
    addEventListener('blur', (event) => {
      const frame = document.activeElement;
      this.#inFrame ||= event.isTrusted && frame instanceof HTMLIFrameElement && !frame.src.startsWith(ours);
    }, { signal });
  }
  words(): string {
    return [...this.#boxes].filter((b) => b.isConnected).map((b) => (b instanceof HTMLTextAreaElement || isLine(b) ? b.value : b.isContentEditable ? b.innerText : '')).filter((t) => t.trim() !== '').join('\n\n');
  }
  holdsWords(): boolean {
    return this.#inFrame || this.words() !== '' || [...this.#boxes].some((b) => b.isConnected && (b instanceof HTMLSelectElement || (b instanceof HTMLInputElement && !isLine(b))));
  }
}
function outermost(box: HTMLElement): HTMLElement {
  let top = box;
  while (top.parentElement?.isContentEditable) top = top.parentElement;
  return top;
}
