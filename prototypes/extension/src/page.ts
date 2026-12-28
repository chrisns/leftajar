/** Small helpers for our own two pages. */
export function el<K extends keyof HTMLElementTagNameMap>(name: K, text = '', className = ''): HTMLElementTagNameMap[K] {
  const element = document.createElement(name);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}
export const root = (): HTMLElement => {
  const main = document.querySelector('main');
  if (!main) throw new Error('No <main> in this page');
  return main;
};
export const minutes = (seconds: number): string => {
  const all = Math.ceil(seconds / 60);
  const [h, m] = [Math.floor(all / 60), all % 60];
  return [h > 0 ? `${h} hr` : '', m > 0 || h === 0 ? `${m} min` : ''].filter(Boolean).join(' ');
};
export const clock = (instant: string): string =>
  new Date(instant).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** A button that says what happened, and never leaves a failure unspoken. */
export function action(label: string, job: () => Promise<string>): HTMLElement {
  const box = el('div', '', 'action');
  const button = el('button', label);
  const status = el('p');
  status.setAttribute('role', 'status');
  button.addEventListener('click', () => {
    button.disabled = true;
    job().then((said) => { status.textContent = said; }, (error: unknown) => { status.textContent = error instanceof Error ? error.message : String(error); })
      .finally(() => { button.disabled = false; });
  });
  box.append(button, status);
  return box;
}
export const asked = 'Asked. The answer will pop up when it comes.';
