type Child = Node | string | null | false;
type Props = {
  class?: string; style?: string; key?: string;
  on?: { [K in keyof HTMLElementEventMap]?: (event: HTMLElementEventMap[K]) => void };
  [attribute: string]: unknown;
};

/** One element. Text goes in as text nodes, so page titles from a laptop can never become markup. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name === 'on') {
      for (const [type, listener] of Object.entries(value as object)) el.addEventListener(type, listener as EventListener);
    } else if (name === 'key') el.dataset['key'] = String(value);
    else if (value === true) el.setAttribute(name, '');
    else if (value !== false && value !== null && value !== undefined) el.setAttribute(name, String(value));
  }
  el.append(...children.filter((c): c is Node | string => c !== null && c !== false));
  return el;
}

const paths = {
  today: 'M4 5h16M4 5v15h16V5M8 3v4M16 3v4M8 11h4v5H8z',
  week: 'M4 5h16v15H4zM4 10h16M9.3 10v10M14.6 10v10',
  homework: 'M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6zM12 6v13.500',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 5l11 7-11 7z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  drag: 'M8 9l4-4 4 4M8 15l4 4 4-4',
  close: 'M6 6l12 12M18 6L6 18',
  stop: 'M12 3a9 9 0 100 18 9 9 0 000-18zM6 6l12 12',
  chevron: 'M9 5l7 7-7 7',
  alert: 'M12 4L2.500 20h19zM12 10v5M12 17.500v.5',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3.500 2',
};
export function icon(name: keyof typeof paths): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('icon');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  return svg;
}
