type Child = Node | string | null | undefined | false;
type Props = Record<string, string | number | boolean | null | undefined | ((event: Event) => void)>;

/** Builds elements. Text only ever goes in as text: page titles come from the web. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: (Child | Child[])[]): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (typeof value === 'function') element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? '' : String(value));
  }
  element.append(...children.flat().filter((c): c is Node | string => c !== null && c !== undefined && c !== false));
  return element;
}

export type Choice<T> = { value: T; label: string; hint?: string };
/** Radio buttons drawn as a row of chips or a list. */
export function choose<T>(legend: string, options: Choice<T>[], start: T, onChange: (value: T) => void, look: 'chips' | 'list' = 'chips'): HTMLElement {
  const name = 'choice-' + Math.random().toString(36).slice(2);
  return h('fieldset', { class: 'choices ' + look }, h('legend', {}, legend), h('div', {}, options.map((option) =>
    h('label', {},
      h('input', { type: 'radio', name, checked: option.value === start, onchange: () => onChange(option.value) }),
      h('span', {}, option.label, option.hint ? h('small', {}, option.hint) : null)))));
}

/** A dialog from the bottom of a phone. Stays open, with the reason, if the action fails. */
export function openSheet(options: { title: string; body: (Node | null)[]; action: () => string; danger?: boolean; run: () => Promise<void> }): { refresh: () => void } {
  const problem = h('p', { class: 'problem', role: 'alert', hidden: true });
  const go = h('button', { class: options.danger ? 'primary danger' : 'primary', type: 'submit' });
  const cancel = h('button', { type: 'button', onclick: () => dialog.close() }, 'Cancel');
  const titleId = 'sheet-title';
  const dialog = h('dialog', { 'aria-labelledby': titleId },
    h('form', {
      onsubmit: async (event) => {
        event.preventDefault();
        if (go.disabled) return;
        go.disabled = true;
        problem.hidden = true;
        try {
          await options.run();
          dialog.close();
        } catch (error) {
          problem.hidden = false;
          problem.textContent = explain(error);
          go.disabled = false;
        }
      },
    }, h('h2', { id: titleId, tabindex: -1, autofocus: true }, options.title), options.body.filter((n) => n !== null), problem,
    h('div', { class: 'actions' }, go, cancel)));
  dialog.addEventListener('close', () => dialog.remove());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  const refresh = (): void => { go.textContent = options.action(); };
  refresh();
  document.body.append(dialog);
  dialog.showModal();
  return { refresh };
}

export function explain(error: unknown): string {
  const code = error instanceof Error && 'code' in error ? error.code : null;
  if (code === 'conflict') return 'This was already answered or changed. Close this to see how things stand.';
  if (error instanceof TypeError) return 'Could not reach home. Nothing is confirmed. Try again.';
  return error instanceof Error ? error.message : 'Something went wrong. Nothing is confirmed.';
}
