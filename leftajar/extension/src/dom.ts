import { childlineSite, helpWords, usualHelpLine } from '@leftajar/contract';
import { notice as told } from '@leftajar/parent';

/** Small helpers for the setup page. Text only ever goes in as text. */
export function el<K extends keyof HTMLElementTagNameMap>(name: K, text = '', className = ''): HTMLElementTagNameMap[K] {
  const element = document.createElement(name);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}
export function root(): HTMLElement {
  const main = document.querySelector('main');
  if (!main) throw new Error('No <main> in this page');
  return main;
}
export function button(label: string, press: () => void, className = ''): HTMLButtonElement {
  const made = el('button', label, className);
  made.type = 'button';
  made.addEventListener('click', press);
  return made;
}
/** The home's help line, or null if it has none. */
export function helpLine(line: string | null): HTMLElement | null {
  if (line !== usualHelpLine) { const words = helpWords(line); return words === null ? null : el('p', words); }
  const made = el('p', 'Want to talk to someone else? Call Childline on 0800 1111, or go to ');
  made.append(Object.assign(el('a', 'childline.org.uk'), { href: childlineSite, target: '_blank', rel: 'noopener noreferrer' }), '. It is free.');
  return made;
}
/** What the child is told. My pictures shows the same words. */
export function notice(keptDays: number | null, messages: boolean, namesChildline: boolean): HTMLElement {
  const card = el('section', '', 'card');
  const list = el('ul');
  list.append(...told(keptDays, messages, namesChildline).map((line) => el('li', line)));
  card.append(el('h2', 'What this laptop does'), list);
  return card;
}
