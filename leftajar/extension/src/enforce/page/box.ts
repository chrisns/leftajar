/** A rem is the site's, not ours: 10 pixels on YouTube, 18 on some. Ours is always 16. */
const px = (css: string): string => css.replace(/([\d.]+)rem/g, (_, n: string) => Number(n) * 16 + 'px');
export const hardened = (css: string): string => ('all:initial;' + px(css)).replaceAll(';', '!important;') + '!important';
const ours = new WeakSet<EventTarget>();
/** Our own notes. The curtain lets these lie on top of it, and nothing else. */
export const ourNotes = new WeakSet<EventTarget>();
/**
 * What a child types into a box of ours is not for the page to hear. Called before the page has run, so ours is the first listener on the
 * window and nothing after it is told. The typing itself still happens. On a page that was open before we were, its own may come first.
 */
export function keepToOurselves(signal: AbortSignal): void {
  const typing = ['keydown', 'keypress', 'keyup', 'beforeinput', 'textInput', 'input', 'compositionstart', 'compositionupdate', 'compositionend', 'paste', 'copy', 'cut', 'drop'] as const;
  // Outside our closed box the target is the box itself.
  for (const type of typing) addEventListener(type, (event) => { if (event.target && ours.has(event.target)) event.stopImmediatePropagation(); }, { capture: true, signal });
}
/** An element of ours inside somebody else's page. Its inside is closed to the page, and nothing in the page's own styles can hide it. */
export function box(name: string, css: string): { host: HTMLElement; root: ShadowRoot; style: string } {
  const host = document.createElement(name);
  ours.add(host);
  host.setAttribute('popover', 'manual'); // the browser's top layer, above anything the page can draw, a full screen included
  host.style.cssText = hardened('position:fixed;margin:0;border:0;color:#1f2933;font:18px/1.5 system-ui,sans-serif;z-index:2147483647;' + css);
  return { host, root: host.attachShadow({ mode: 'closed' }), style: host.style.cssText };
}
/** Our notes stay off paper. Not the cover of a page that is shut: printing would then be a way to read it. */
export function notOnPaper(root: ShadowRoot): void {
  const sheet = new CSSStyleSheet(); // a page's own rules about styles do not reach this
  sheet.replaceSync('@media print { :host, * { display: none !important } }');
  root.adoptedStyleSheets = [sheet];
}
export function el<K extends keyof HTMLElementTagNameMap>(name: K, text = '', css = ''): HTMLElementTagNameMap[K] {
  const made = document.createElement(name);
  made.textContent = text;
  made.style.cssText = px(css);
  return made;
}
/** Only a real press: a page must not press for the child. It says what happened, and never leaves a failure unspoken. */
export function button(label: string, job: () => Promise<string>, status: HTMLElement): HTMLButtonElement {
  const made = el('button', label, 'font:inherit;padding:.625rem 1rem;margin:.2rem;border:0;border-radius:.6rem;background:#1f6f63;color:#fff;cursor:pointer');
  made.addEventListener('click', (event) => {
    if (!event.isTrusted) return;
    made.disabled = true;
    job().then((said) => { status.textContent = said; }, (error: unknown) => { status.textContent = error instanceof Error ? error.message : String(error); })
      .finally(() => { made.disabled = false; });
  });
  return made;
}
/** For a one-time code from a parent. half: what was typed when the box was last drawn. */
export function codeBox(use: (typed: string) => Promise<string>, status: HTMLElement, half = ''): HTMLElement {
  const row = el('div', '', 'margin:.6rem 0');
  const input = el('input', '', 'font:inherit;width:8rem;padding:.5rem;margin:.2rem;border:1px solid #7b8794;border-radius:.6rem;text-align:center;background:#fff;color:#1f2933');
  for (const [name, value] of Object.entries({ inputmode: 'numeric', autocomplete: 'off', maxlength: '9', placeholder: 'Code', 'aria-label': 'One-time code from a grown-up' })) input.setAttribute(name, value);
  input.value = half;
  const send = button('Use a code', () => use(input.value).finally(() => { input.value = ''; }), status);
  // Chrome calls the click made by Enter in a form a real one, as it is.
  const form = document.createElement('form');
  form.addEventListener('submit', (event) => { event.preventDefault(); });
  form.append(input, send);
  row.append(form);
  return row;
}
export const statusLine = (): HTMLElement => { const p = el('p', '', 'margin:.4rem 0;min-height:1.5em'); p.setAttribute('role', 'status'); return p; };
/** Where the parents have chosen a clock, the button asks nothing and proves nothing: a parent sees that it was pressed. */
export const stillWords = 'I still need this page';
export const wordsOn = (b: 'for-school' | 'finding-out', still = false): string => (still ? stillWords : buttonWords[b]);
export const buttonWords = { 'for-school': 'For school', 'finding-out': 'Just finding out' } as const;
