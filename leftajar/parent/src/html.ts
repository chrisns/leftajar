/** Page titles are written by whoever made the page, so every value is escaped unless it is already Html. */
export class Html { readonly text: string; constructor(text: string) { this.text = text; } }
type Value = string | number | Html | null | undefined | false | readonly Html[];

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text: string): string => text.replace(/[&<>"']/g, (c) => entities[c]!);
const render = (value: Value): string => {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof Html) return value.text;
  if (typeof value === 'object') return value.map((v) => v.text).join('');
  return escape(String(value));
};
export const html = (parts: TemplateStringsArray, ...values: Value[]): Html =>
  new Html(parts.reduce((all, part, i) => all + render(values[i - 1] ?? null) + part));

/** What has the focus where this is. Asked of the document, a page inside Home Assistant would only ever hear of its own outside. */
export const focused = (near: Element): Element | null => (near.getRootNode() as Document | ShadowRoot).activeElement;

/**
 * Changes only what differs, so a refresh cannot steal focus or swallow a tap that is half way through.
 * What follows something that comes and goes, such as the alarm, needs a data-key, or it and all after it are made anew.
 */
export function show(target: Element, content: Html): void {
  const next = document.createElement('template');
  next.innerHTML = content.text;
  patchChildren(target, next.content);
}

const sameThing = (a: Node, b: Node): boolean =>
  a.nodeName === b.nodeName && (!(a instanceof Element) || a.getAttribute('data-key') === (b as Element).getAttribute('data-key'));

function patchChildren(from: Node, to: Node): void {
  const wanted = [...to.childNodes];
  wanted.forEach((node, i) => {
    let current = from.childNodes[i];
    // A removed item shifts the rest up: drop it instead of rewriting everything after it.
    while (current && !sameThing(current, node) && [...from.childNodes].slice(i + 1).some((later) => sameThing(later, node) && isKeyed(node))) {
      current.remove();
      current = from.childNodes[i];
    }
    if (!current) from.appendChild(node);
    else if (!sameThing(current, node)) from.insertBefore(node, current);
    else if (current instanceof Element) { patchAttributes(current, node as Element); patchChildren(current, node); }
    else if (current.nodeValue !== node.nodeValue) current.nodeValue = node.nodeValue;
  });
  while (from.childNodes.length > wanted.length) from.lastChild!.remove();
}
const isKeyed = (node: Node): boolean => node instanceof Element && node.hasAttribute('data-key');

/** What pictures.ts put on an image stays until the image is of something else. */
const loaded = ['src', 'data-state'];

function patchAttributes(from: Element, to: Element): void {
  const samePicture = from.hasAttribute('data-picture') && from.getAttribute('data-picture') === to.getAttribute('data-picture');
  // A panel that a person has opened stays open.
  const theirs = from.nodeName === 'DETAILS' ? 'open' : '';
  for (const { name } of [...from.attributes]) if (!to.hasAttribute(name) && !(samePicture && loaded.includes(name)) && name !== theirs) from.removeAttribute(name);
  for (const { name, value } of [...to.attributes]) if (from.getAttribute(name) !== value) from.setAttribute(name, value);
  // Once a person has touched a control its attribute no longer moves it, so set the control itself.
  if (from instanceof HTMLInputElement && to instanceof HTMLInputElement) {
    if (from.type === 'radio' || from.type === 'checkbox') from.checked = to.hasAttribute('checked');
    else if (from.value !== to.value) from.value = to.value;
  }
}
