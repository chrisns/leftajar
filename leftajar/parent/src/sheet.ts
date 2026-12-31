import { focused, html, show, type Html } from './html.ts';
import type { Sender } from './sender.ts';

/** A question that comes up from the foot of the phone. What was typed lives in the sheet, never only in the box: the page redraws each minute. */
export type Sheet = {
  title: () => string;
  body: () => Html;
  /** The one big button. */
  main: () => { words: string; off?: boolean } | null;
  /** Stays in sight above the button: what it will do. */
  foot?: () => Html;
  /** What it starts, if anything. The sheet shuts once that is done, unless it `stays`. */
  press: () => Promise<boolean> | void;
  stays?: boolean;
  /** Smaller buttons, by data-tap. */
  tap?: (what: string, value: string) => void;
  typed?: (name: string, value: string) => void;
  sender?: Sender;
  /** Once the sender is done, at the first try or a later one. */
  after?: (done: boolean) => Promise<void> | void;
};

export function createSheets(root: HTMLElement, redrawn: (dialog: HTMLElement) => void = () => undefined) {
  const dialog = document.createElement('dialog');
  dialog.className = 'sheet';
  root.append(dialog);
  let open: Sheet | null = null;
  let opener: HTMLElement | null = null;

  function draw(): void {
    if (!open) return;
    const { sender } = open;
    const main = open.main();
    const [busy, lost] = [sender?.state === 'busy', sender?.state === 'lost'];
    show(dialog, html`<form method="dialog" novalidate><header><h2 tabindex="-1">${open.title()}</h2><button type="button" data-shut aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button></header>
      <fieldset class="inside" ${(busy || lost) && 'disabled'}>${open.body()}</fieldset>
      <footer>${open.foot?.()}${sender?.why && html`<p class="alarm" role="alert">${sender.why}</p>`}
        ${main && html`<button type="submit" class="main wide" ${(busy || (main.off && !lost)) && 'disabled'}>${busy ? 'Sending' : lost ? 'Try again' : main.words}</button>`}</footer></form>`);
    redrawn(dialog);
  }
  /** The one way to send from a sheet, so that "Try again" does all that the first try would have. */
  async function send(sheet: Sheet, job: Promise<boolean>): Promise<void> {
    const done = await job;
    await sheet.after?.(done);
    if (done && open === sheet && !sheet.stays) close();
  }
  function close(): void {
    if (!dialog.open) return;
    dialog.close();
  }
  dialog.addEventListener('close', () => {
    open = null;
    show(dialog, html``);
    if (opener?.isConnected) opener.focus();
  });
  dialog.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!open || open.sender?.state === 'busy') return;
    if (open.sender?.state === 'lost') void send(open, open.sender.again()); else if (!open.main()?.off) { const job = open.press(); if (job) void send(open, job); }
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) { // the dark part above it
      const box = dialog.getBoundingClientRect();
      if (event.clientY < box.top || event.clientX < box.left || event.clientX > box.right || event.clientY > box.bottom) close();
      return;
    }
    const pressed = (event.target as Element).closest<HTMLElement>('[data-shut], [data-tap]');
    if (!pressed || !open) return;
    if (pressed.dataset.shut !== undefined) { close(); return; }
    open.tap?.(pressed.dataset.tap!, pressed.dataset.value ?? '');
    draw();
  });
  dialog.addEventListener('input', (event) => {
    const box = event.target as HTMLInputElement;
    open?.typed?.(box.name, box.value);
    draw();
  });

  return {
    open(sheet: Sheet): void {
      if (!dialog.open) opener = focused(dialog) as HTMLElement | null;
      open = sheet;
      show(dialog, html``); // drawn afresh, or it opens where the last one was scrolled to
      draw();
      if (!dialog.open) dialog.showModal();
      dialog.querySelector<HTMLElement>('h2')!.focus();
    },
    draw, close, send,
    isOpen: (sheet: Sheet): boolean => open === sheet,
    remove(): void { close(); dialog.remove(); },
  };
}
export type Sheets = ReturnType<typeof createSheets>;

// ---------- Pieces every sheet uses ----------

export type Choice = { value: string; words: string };
/** A row of buttons, one of them chosen. */
export const chips = (name: string, label: string, choices: readonly Choice[], chosen: string | null, quietLabel = false): Html =>
  html`<div class="ask-row" role="group" aria-label="${label}">${!quietLabel && html`<h3>${label}</h3>`}<div class="chips">${choices.map(({ value, words }) =>
    html`<button type="button" data-tap="${name}" data-value="${value}" aria-pressed="${String(value === chosen)}">${words}</button>`)}</div></div>`;
export const well = (...lines: (string | null | false)[]): Html => html`<div class="well" aria-live="polite">${lines.filter((l) => l !== null && l !== false).map((l) => html`<p>${l}</p>`)}</div>`;
export const stepper = (name: string, label: string, words: string, less: boolean, more: boolean): Html =>
  html`<div class="ask-row" role="group" aria-label="${label}"><h3>${label}</h3><div class="stepper"><button type="button" data-tap="${name}" data-value="-1" aria-label="Less: ${label}" ${!less && 'disabled'}>&minus;</button><b aria-live="polite">${words}</b><button type="button" data-tap="${name}" data-value="1" aria-label="More: ${label}" ${!more && 'disabled'}>+</button></div></div>`;
export const field = (name: string, label: string, value: string, more: { type?: string; hint?: string; max?: number; mode?: string } = {}): Html =>
  html`<label class="field"><span>${label}</span><input name="${name}" type="${more.type ?? 'text'}" value="${value}" maxlength="${more.max ?? 300}" placeholder="${more.hint ?? ''}" inputmode="${more.mode ?? 'text'}" autocomplete="off" autocapitalize="${more.mode === 'url' ? 'none' : 'sentences'}"></label>`;
