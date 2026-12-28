export const hardened = (css: string): string => ('all:initial;' + css).replaceAll(';', '!important;') + '!important';
/** An element of ours inside somebody else's page. Its inside is closed to the page, and nothing in the page's own styles can hide it. */
export function box(name: string, css: string): { host: HTMLElement; root: ShadowRoot; style: string } {
  const host = document.createElement(name);
  host.setAttribute('popover', 'manual'); // the browser's top layer, above anything the page can draw, a full screen included
  host.style.cssText = hardened('position:fixed;margin:0;border:0;color:#1f2933;font:18px/1.5 system-ui,sans-serif;z-index:2147483647;' + css);
  return { host, root: host.attachShadow({ mode: 'closed' }), style: host.style.cssText };
}
export function el<K extends keyof HTMLElementTagNameMap>(name: K, text = '', css = ''): HTMLElementTagNameMap[K] {
  const made = document.createElement(name);
  made.textContent = text;
  made.style.cssText = css;
  return made;
}
/** Only a real press: a page must not press for the child. It says what happened, and never leaves a failure unspoken. */
export function button(label: string, job: () => Promise<string>, status: HTMLElement): HTMLButtonElement {
  const made = el('button', label, 'font:inherit;padding:.5rem 1rem;margin:.2rem;border:0;border-radius:.6rem;background:#1f6f63;color:#fff;cursor:pointer');
  made.addEventListener('click', (event) => {
    if (!event.isTrusted) return;
    made.disabled = true;
    job().then((said) => { status.textContent = said; }, (error: unknown) => { status.textContent = error instanceof Error ? error.message : String(error); })
      .finally(() => { made.disabled = false; });
  });
  return made;
}
export const statusLine = (): HTMLElement => { const p = el('p', '', 'margin:.4rem 0;min-height:1.5em'); p.setAttribute('role', 'status'); return p; };
export const buttonWords = { 'for-school': 'For school', 'finding-out': 'Just finding out' } as const;
