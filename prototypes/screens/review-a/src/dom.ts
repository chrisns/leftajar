type Child = Node | string | null | false | undefined | readonly Child[];
type Props = Record<string, string | number | boolean | null | undefined | ((event: never) => void)>;

/** Builds an element. Text always goes in as text, never as HTML: page titles and messages were written by other people. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (typeof value === 'function') el.addEventListener(name.slice(2), value as EventListener);
    else el.setAttribute(name, value === true ? '' : String(value));
  }
  add(el, children);
  return el;
}
function add(el: Element, children: readonly Child[]): void {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || child instanceof Node) el.append(child);
    else add(el, child);
  }
}
export const button = (text: Child, onclick: () => void, props: Props = {}): HTMLButtonElement => h('button', { type: 'button', onclick, ...props }, text);

/** Redraws a container without losing keyboard focus or how far each film was scrolled. Elements are matched by data-key. */
export function redraw(container: HTMLElement, children: Child[]): void {
  const focused = document.activeElement instanceof HTMLElement && container.contains(document.activeElement) ? document.activeElement.dataset['key'] : undefined;
  const scrolled = new Map([...container.querySelectorAll<HTMLElement>('[data-scroll]')].map((el) => [el.dataset['scroll']!, el.scrollLeft]));
  container.replaceChildren();
  add(container, children);
  for (const el of container.querySelectorAll<HTMLElement>('[data-scroll]')) el.scrollLeft = scrolled.get(el.dataset['scroll']!) ?? 0;
  if (focused) container.querySelector<HTMLElement>(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
}
