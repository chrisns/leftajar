// Keep this, Tell the other parent, Lock this away. Each says what will happen before the button that does it.
import { addMinutes, KEEP_MINUTES_AFTER, KEEP_MINUTES_BEFORE, pageKey, type Hold } from '#contract';
import { holdBy, newId, type App, type ChildDay } from './app.ts';
import { button, h } from './dom.ts';
import type { Frame } from './logic.ts';
import { addDays, AT_HOME, count, dayName, NAKED, stretch, time, title } from './words.ts';

type Pictured = Extract<Frame, { kind: 'picture' }>;
const REVIEW_AFTER_DAYS = 14;

function sheet(name: string, ...body: (HTMLElement | null)[]): { dialog: HTMLDialogElement; close(): void } {
  const dialog = document.querySelector<HTMLDialogElement>('#sheet')!;
  const close = (): void => dialog.close();
  dialog.setAttribute('aria-label', name);
  // Focus on the heading, so a phone's keyboard does not cover what the sheet says.
  dialog.replaceChildren(h('h2', { tabindex: '-1', autofocus: true }, name), ...body.filter((b) => b !== null));
  dialog.showModal();
  return { dialog, close };
}

/** The form stays open, words and all, if saving fails. */
function form(app: App, label: string, starting: string, doIt: string, send: (words: string) => Promise<boolean>): HTMLElement {
  const words = h('textarea', { id: 'words', maxlength: 300, rows: 3, required: true });
  words.value = starting;
  const failed = h('p', { class: 'warn', role: 'alert' });
  const el = h('form', { onsubmit: (e: SubmitEvent) => {
    e.preventDefault();
    if (words.value.trim() === '') { failed.textContent = 'Write a few words first.'; return; }
    void send(words.value.trim()).then((ok) => { if (ok) document.querySelector<HTMLDialogElement>('#sheet')!.close(); else failed.textContent = app.note?.text ?? 'That did not save.'; });
  } }, h('label', { for: 'words' }, label), words, failed,
  h('div', { class: 'row' }, h('button', { type: 'submit', class: 'main' }, doIt), button('Cancel', () => document.querySelector<HTMLDialogElement>('#sheet')!.close(), { class: 'quiet' })));
  return el;
}

const where = (frame: Pictured): string => `${title(frame.page)}, ${time(frame.minute)}`;

export function keepSheet(app: App, child: ChildDay, frame: Pictured, hold: Hold | null): void {
  const { childId, childName } = child.day;
  if (hold) { heldSheet(app, child, hold); return; }
  const span = { from: addMinutes(frame.minute, -KEEP_MINUTES_BEFORE), to: addMinutes(frame.minute, KEEP_MINUTES_AFTER + 1) };
  const reviewOn = addDays(app.home.today, REVIEW_AFTER_DAYS);
  sheet('Keep this',
    h('p', {}, `Keeps ${stretch(span)}, so what came before and after stays with it. You both decide again on ${dayName(reviewOn)}.`),
    h('p', {}, h('b', {}, `${childName} will see this at once, and your note.`), ' So talk today, in person.'),
    form(app, 'What happened, facts only', where(frame), 'Keep this', (note) => app.send('keep',
      { id: newId(), childId, deviceId: frame.deviceId, minute: frame.minute, note, reviewOn }, `Kept ${stretch(span)}.`)),
    h('p', { class: 'small warn' }, NAKED), h('p', { class: 'small soft' }, AT_HOME));
}

function heldSheet(app: App, child: ChildDay, hold: Hold): void {
  const { childId, childName } = child.day;
  const longer = addDays(app.home.today, REVIEW_AFTER_DAYS * 2);
  const done = async (ok: Promise<boolean>): Promise<void> => { if (await ok) document.querySelector<HTMLDialogElement>('#sheet')!.close(); };
  let sure = false;
  const letGo = button('Let it go', () => {
    if (!sure) { sure = true; letGo.textContent = 'Yes, let it go'; warning.hidden = false; return; }
    void done(app.send('releaseKeep', { childId, holdId: hold.id }, 'Let go. It is now an ordinary picture.'));
  }, { class: 'quiet' });
  const warning = h('p', { class: 'warn', hidden: true }, `These pictures will then go after ${count(child.day.choices.keepDays, 'day')}, like any other. Older ones go at once.`);
  const { close } = sheet(holdBy(hold, childName),
    h('p', {}, `${stretch(hold.span)} is kept until ${dayName(hold.reviewOn)}. ${childName} can see that.`),
    hold.because.kind === 'parent' ? h('blockquote', {}, hold.because.note) : null,
    h('div', { class: 'row' }, button(`Keep to ${dayName(longer)}`, () => void done(app.send('renewKeep', { childId, holdId: hold.id, reviewOn: longer }, 'Kept for longer.')), { class: 'main', disabled: hold.reviewOn >= longer }), letGo),
    warning, button('Close', () => close(), { class: 'quiet' }));
}

export function tellSheet(app: App, child: ChildDay, frame: Pictured): void {
  const { childId, childName } = child.day;
  const other = app.home.otherParent;
  sheet(`Tell ${other}`,
    h('p', {}, `This will be at the top when ${other} next opens Leftajar. `, h('b', {}, 'It does not reach a phone by itself.'), ' If it is urgent, ring.'),
    form(app, `What should ${other} look at?`, `Can you look at this? ${where(frame)}`, `Tell ${other}`, (reason) => app.send('flag',
      { id: newId(), childId, deviceId: frame.deviceId, minute: frame.minute, reason }, `Saved for ${other}.`)),
    h('p', { class: 'small' }, `${childName} can read this note too. Nothing here is hidden from ${childName}.`),
    h('p', { class: 'small warn' }, NAKED), h('p', { class: 'small soft' }, AT_HOME));
}

export function lockSheet(app: App, child: ChildDay, frame: Pictured): void {
  const { childId } = child.day;
  const pages = [...new Map(frame.event.windows.flatMap((w) => (w.shown ? [[pageKey(w.shown.page), w.shown] as const] : []))).values()];
  const close = (): void => document.querySelector<HTMLDialogElement>('#sheet')!.close();
  sheet('Lock this away',
    h('p', {}, h('b', {}, 'Only for a naked or sexual picture of anyone under 18.'), ' For unkind messages, use Keep this.'),
    h('p', {}, 'It takes every picture of that page from this sitting. Nobody can open them again, including you. This page cannot undo it. Then you call the police.'),
    h('div', { class: 'row' }, pages.map((shown) => button(`Lock away ${title(shown.page)}`, () => {
      // Off the screen first, whatever happens next.
      app.moment = null;
      app.draw();
      void app.send('lockAway', { id: newId(), childId, pictureId: shown.pictureId }, null, 'Not locked. The picture is off the screen but still stored. Try again.').then((ok) => {
        if (ok) { app.forgetPictures(); app.draw(); afterLock(); } else close();
      });
    }, { class: 'danger' })), button('Cancel', () => close(), { class: 'quiet' })));
}

function afterLock(): void {
  const { close } = sheet('Locked. Now call the police',
    h('p', {}, h('b', {}, '999 if a child is in danger now. Otherwise 101.')),
    h('p', {}, 'Say: “Our home system takes a picture of our child’s laptop every minute. It has stored what may be an indecent image of a child. I have locked it and not copied it. The file is still on our home server, and someone with our passphrase could technically open it. Should it be kept, collected or deleted? What should we do with the laptop?”'),
    h('ul', {}, h('li', {}, 'Do not copy it, photograph it or send it to anyone.'), h('li', {}, 'Do not delete anything yet.'),
      h('li', {}, 'Take the laptop offline and turn it off. Do not reset it.'), h('li', {}, 'Tell your child they are not in trouble.')),
    button('Close', () => close(), { class: 'main' }));
}
