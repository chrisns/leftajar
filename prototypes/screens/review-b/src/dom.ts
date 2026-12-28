type Child = Node | string | null | false | undefined | readonly Child[];
type Props = { class?: string; style?: Record<string, string>; on?: { [E in keyof HTMLElementEventMap]?: (event: HTMLElementEventMap[E]) => void } } & Record<string, unknown>;

/** Makes an element. Text always goes in as text, so a page title can never become part of the page. */
export function h<T extends keyof HTMLElementTagNameMap>(tag: T, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[T] {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name === 'style') for (const [k, v] of Object.entries(value as Record<string, string>)) el.style.setProperty(k, v);
    else if (name === 'on') for (const [k, f] of Object.entries(value as Record<string, EventListener>)) el.addEventListener(k, f);
    else el.setAttribute(name, value === true ? '' : String(value));
  }
  add(el, children);
  return el;
}
function add(el: Element, children: readonly Child[]): void {
  for (const child of children) {
    if (Array.isArray(child)) add(el, child as readonly Child[]);
    else if (child) el.append(child as Node | string);
  }
}
export const button = (words: Child, press: () => void, props: Props = {}): HTMLButtonElement => h('button', { type: 'button', ...props, on: { click: press } }, words);

const paths = {
  flag: 'M5 2h2v20H5zM8 3h12l-3.500 5L20 13H8z', left: 'M15.500 3.500 7 12l8.500 8.500 2-2L11 12l6.500-6.500z', right: 'M8.500 3.500 17 12l-8.500 8.500-2-2L13 12 6.500 5.500z',
  shut: 'm5.500 3.500 6.500 6.500 6.500-6.500 2 2L14 12l6.500 6.500-2 2L12 14l-6.500 6.500-2-2L10 12 3.500 5.500z',
  heart: 'M12 21 3.600 12.600A5.500 5.500 0 0 1 11.400 4.800L12 5.400l.6-.6a5.500 5.500 0 0 1 7.800 7.800z',
  words: 'M3 4h18v12H11l-5 5v-5H3z',
} as const;
export function icon(name: keyof typeof paths): SVGSVGElement {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('viewBox', '0 0 24 24');
  el.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', paths[name]);
  el.append(p);
  return el;
}

/** A box over the page. Escape and a press outside it shut it. */
export function sheet(title: string, fill: (shut: () => void) => Child, options: { class?: string; onShut?: () => void } = {}): HTMLDialogElement {
  const box: HTMLDialogElement = h('dialog', { class: 'sheet ' + (options.class ?? ''), 'aria-label': title, on: {
    click: (e) => { if (e.target === box) box.close(); },
    close: () => { box.remove(); options.onShut?.(); },
  } });
  box.append(h('div', { class: 'sheet-in' }, h('h2', { tabindex: '-1', autofocus: true }, title), fill(() => box.close())));
  document.body.append(box);
  box.showModal();
  return box;
}

let toastTimer = 0;
export function toast(words: string, undo?: () => void): void {
  document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, h('span', {}, words), undo && button('Undo', () => { el.remove(); undo(); }));
  // A modal box covers the rest of the page, so the message goes inside the top one.
  ([...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body).append(el);
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.remove(), undo ? 9000 : 6000);
}
export const oops = (e: unknown): void => toast('That did not work. ' + (e instanceof Error ? e.message : ''));
