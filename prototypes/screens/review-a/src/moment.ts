// One minute, large, with a step either way. Keep, tell the other parent and lock away start here.
import { GAP_WORDS, inSpan, messageKey, OUTSIDE_CHROME_WORDS, pageKey, type Channel } from '#contract';
import { holdBy, type App, type ChildDay } from './app.ts';
import { button, h, redraw } from './dom.ts';
import { answerRow, hue, isCovered, openMoment, screen, worthAsking } from './film.ts';
import { marked } from './home.ts';
import { activitiesOf, clip, framesOf, holdAt, type Activity, type Frame } from './logic.ts';
import { keepSheet, lockSheet, tellSheet } from './sheets.ts';
import { dayShort, ONE_MOMENT, site, stretch, time, title } from './words.ts';

let zoomed = false;
let fromHere = false;

export function momentView(app: App, dialog: HTMLDialogElement): void {
  if (!app.moment) { if (dialog.open) dialog.close(); return; }
  const { childId, eventId, minute, deviceId } = app.moment;
  const child = app.child(childId);
  const sessions = child.day.sessions.filter((s) => s.deviceId === deviceId);
  const all = sessions.flatMap((s) => framesOf(s, child.day));
  const at = all.findIndex((f) => f.minute === minute && (eventId === null || (f.kind === 'picture' && f.event.id === eventId)));
  const frame = all[at];
  // It may have gone while open: locked away here, or by the other parent.
  if (!frame) { app.moment = null; if (dialog.open) dialog.close(); return; }
  const session = sessions.find((s) => inSpan(s, deviceId, minute))!;
  const sessionFrames = framesOf(session, child.day);
  const place = sessionFrames.findIndex((f) => f.minute === minute && (frame.kind === 'gap' || (f.kind === 'picture' && f.event.id === frame.event.id)));
  const go = (to: Frame | undefined): void => { if (to) { if (to.minute !== minute) fromHere = false; openMoment(app, child, to); } };
  const close = (): void => { app.moment = null; zoomed = false; fromHere = false; app.draw(); };
  const before = all[at - 1], after = all[at + 1];
  const change = all.slice(at + 1).find((f) => { const n = f.kind === 'picture' ? child.news.get(f.event.id) : null; return n && (n.newPage || n.fresh.length > 0 || n.gone.length > 0 || n.unreadable); });
  const covered = isCovered(app, child, frame);

  const old = dialog.querySelector('.stage');
  const seenAt = old ? [old.scrollLeft, old.scrollTop] as const : null;
  redraw(dialog, [
    h('header', {}, button('Close', close, { class: 'quiet', 'data-key': 'close' }),
      h('h2', {}, `${child.day.childName}, ${time(minute)}`), h('span', { class: 'soft small' }, dayShort(child.day.localDate))),
    h('div', { class: 'left' },
      h('div', { class: 'stage' + (zoomed ? ' zoomed' : ''), tabindex: zoomed ? '0' : null, 'aria-label': zoomed ? 'Picture, enlarged. Scroll to move around it' : null }, stage(app, child, frame, covered)),
      frame.kind === 'picture' && !covered ? h('div', { class: 'over' }, button(zoomed ? 'Fit' : 'Enlarge', () => enlarge(app, frame), { class: 'zoom', 'data-key': 'zoom' })) : null,
      h('div', { class: 'scrub' },
        h('div', { class: 'cells', 'aria-hidden': 'true' }, sessionFrames.map((f, i) => h('i', { class: f.kind + (i === place ? ' here' : ''), 'data-hue': f.kind === 'picture' ? hue(child, f.page) : null }))),
        h('input', { type: 'range', min: 0, max: sessionFrames.length - 1, value: place, 'aria-label': 'Minute', 'aria-valuetext': time(minute), 'data-key': 'scrub',
          disabled: sessionFrames.length < 2, oninput: (e: Event) => go(sessionFrames[Number((e.target as HTMLInputElement).value)]) }),
        h('p', { class: 'ends' }, h('span', {}, time(session.from)), h('span', {}, time(sessionFrames.at(-1)!.minute)))),
      h('nav', { class: 'steps', 'aria-label': 'Step through' },
        button(['‹ ', before ? time(before.minute) : 'Start'], () => go(before), { disabled: !before, 'data-key': 'back', 'aria-label': before ? 'Back to ' + time(before.minute) : 'No earlier picture' }),
        button(change ? ['Next change', h('small', {}, time(change.minute))] : 'No more changes', () => go(change), { disabled: !change, 'data-key': 'change', class: 'change' }),
        button([after ? time(after.minute) : 'End', ' ›'], () => go(after), { disabled: !after, 'data-key': 'on', 'aria-label': after ? 'On to ' + time(after.minute) : 'No later picture' }))),
    h('div', { class: 'right' }, beside(app, child, frame, covered), covered ? null : whatFor(app, child, frame)),
    h('footer', {}, actions(app, child, frame)),
  ]);
  const now = dialog.querySelector('.stage')!;
  if (zoomed && seenAt) now.scrollTo(seenAt[0], seenAt[1]);
  if (!dialog.open) { dialog.showModal(); dialog.scrollTop = 0; }
  dialog.oncancel = (e) => { e.preventDefault(); close(); };
  dialog.onkeydown = (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || (zoomed && e.target === now)) return;
    if (e.key === 'ArrowLeft') go(before); else if (e.key === 'ArrowRight') go(after); else return;
    e.preventDefault();
  };
  swipe(now as HTMLElement, () => go(before), () => go(after));
}

function swipe(el: HTMLElement, back: () => void, on: () => void): void {
  let start: Touch | null = null;
  el.ontouchstart = (e) => { start = e.touches.length === 1 && !zoomed ? e.touches[0]! : null; };
  el.ontouchend = (e) => {
    const end = e.changedTouches[0];
    if (!start || !end) return;
    const across = end.clientX - start.clientX;
    if (Math.abs(across) > 50 && Math.abs(across) > 2 * Math.abs(end.clientY - start.clientY)) (across > 0 ? back : on)();
    start = null;
  };
}

/** From the button, start at the comments if there are any: they sit on the right. A tap on the picture goes where it was tapped. */
function enlarge(app: App, frame: Frame): void {
  zoomed = !zoomed;
  app.draw();
  const hasWords = frame.kind === 'picture' && frame.event.windows.some((w) => [w.shown?.text?.comments, w.shown?.text?.chat].some((c) => c?.state === 'unreadable' || (c?.state === 'read' && c.messages.length > 0)));
  const holder = document.querySelector<HTMLElement>('#moment .stage');
  if (zoomed && holder) holder.scrollTo(hasWords ? holder.scrollWidth : 0, 0);
}

function stage(app: App, child: ChildDay, frame: Frame, covered: boolean): HTMLElement | HTMLElement[] {
  if (frame.kind === 'gap') return h('p', { class: 'nothing' }, frame.outsideChrome ? OUTSIDE_CHROME_WORDS : GAP_WORDS);
  if (covered) {
    return h('div', { class: 'nothing cover' }, h('p', {}, h('b', {}, 'This one may upset you.'), ' ', ONE_MOMENT),
      button('Show the picture', () => { for (const id of child.covered) app.uncovered.add(id); app.draw(); }, { class: 'main', 'data-key': 'uncover' }));
  }
  const pictures = screen(app, child, frame.event, false);
  for (const el of pictures) {
    el.addEventListener('click', (e) => {
      const box = el.getBoundingClientRect();
      const [x, y] = [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
      zoomed = !zoomed;
      app.draw();
      const holder = document.querySelector<HTMLElement>('#moment .stage')!;
      if (zoomed) holder.scrollTo(x * holder.scrollWidth - holder.clientWidth / 2, y * holder.scrollHeight - holder.clientHeight / 2);
    });
  }
  return pictures;
}

/** The words beside the picture. On a phone the picture alone is too small to read, so these carry the comments. */
function beside(app: App, child: ChildDay, frame: Frame, covered: boolean): (HTMLElement | null)[] {
  if (frame.kind === 'gap') return [h('p', { class: 'soft' }, frame.outsideChrome ? 'Only Chrome windows are pictured, so what it was is not known.' : 'No reason is recorded. Gaps are normal.')];
  if (covered) return [];
  const news = child.news.get(frame.event.id)!;
  const fresh = new Set(news.fresh.map(messageKey));
  return [
    ...frame.event.windows.map((w) => {
      if (!w.shown) return h('p', { class: 'soft small' }, 'Another window was not pictured.');
      const { page, text, openedFrom } = w.shown;
      return h('section', { class: 'words-of' }, h('h3', {}, h('i', { class: 'dot', 'data-hue': hue(child, page) }), title(page)), h('p', { class: 'soft small' }, site(page), openedFrom ? `, opened from ${title(openedFrom)}` : ''),
        text ? [channel('comments', text.comments, fresh, child), text.chat.state === 'panel-shut' ? null : channel('chat', text.chat, fresh, child)] : null);
    }),
    ...news.gone.map((message) => h('p', { class: 'gone small' }, 'No longer on the page: ', h('b', {}, (message.author ?? 'No name shown') + ' '), message.text)),
    frame.event.alsoOpen.length > 0 ? h('p', { class: 'soft small' }, 'Also open: ' + [...new Map(frame.event.alsoOpen.map((o) => [pageKey(o.page), title(o.page)])).values()].join(', ')) : null,
  ];
}

function channel(name: 'comments' | 'chat', c: Channel, fresh: ReadonlySet<string>, child: ChildDay): HTMLElement {
  if (c.state === 'unreadable') return h('p', { class: 'warn small' }, `Picture only, the ${name} could not be read. Look at the picture.`);
  if (c.state === 'panel-shut') return h('p', { class: 'soft small' }, `The ${name} panel was shut, so any messages were out of sight.`);
  if (c.messages.length === 0) return h('p', { class: 'soft small' }, `No ${name} showing.`);
  return h('div', {}, h('ol', { class: 'lines' }, c.messages.map((message) => h('li', { class: 'line' }, h('span', {}, h('b', {}, (message.author ?? 'No name shown') + ' '), h('span', { class: 'words' }, marked(message, child.day.highlights)),
    h('small', {}, [message.timeShown, fresh.has(messageKey(message)) ? 'first seen in this picture' : null].filter(Boolean).join(', ')))))),
    c.cutShort ? h('p', { class: 'warn small' }, 'There were more. Look at the picture.') : null);
}

/** The same one-tap answer as the day view, for this activity or only from this minute on. */
function whatFor(app: App, child: ChildDay, frame: Frame): HTMLElement | null {
  if (frame.kind === 'gap') return null;
  const whole = child.day.sessions.flatMap((s) => activitiesOf(s, child.day)).find((p): p is Activity => p.kind === 'activity' && inSpan(p.span, frame.deviceId, frame.minute));
  if (!whole) return null;
  if (!worthAsking(child, whole)) return h('p', { class: 'soft small' }, 'Used no play time.');
  const rest = frame.minute > whole.span.from ? clip(whole, { ...whole.span, from: frame.minute }) : null;
  const part = fromHere && rest ? rest : whole;
  return h('section', { class: 'what-for' }, h('h3', {}, 'What was this for?'),
    h('p', { class: 'soft small' }, stretch(part.span), rest ? ' · ' : '', rest ? button(fromHere ? 'All of it instead' : `Only from ${time(frame.minute)}`, () => { fromHere = !fromHere; app.draw(); }, { class: 'link', 'data-key': 'from-here' }) : null),
    answerRow(app, child, part, 'moment'));
}

function actions(app: App, child: ChildDay, frame: Frame): (HTMLElement | null)[] {
  if (frame.kind === 'gap') return [h('p', { class: 'soft small' }, 'Step to a picture to keep it or show it.')];
  const hold = holdAt(child.day, frame);
  return [
    button(hold ? `Kept to ${dayShort(hold.reviewOn)}` : 'Keep this', () => keepSheet(app, child, frame, hold), { class: hold ? 'held' : 'main', 'data-key': 'keep', title: hold ? holdBy(hold, child.day.childName) : null }),
    button(`Tell ${app.home.otherParent}`, () => tellSheet(app, child, frame), { class: 'main', 'data-key': 'tell' }),
    button('Lock away', () => lockSheet(app, child, frame), { class: 'quiet', 'data-key': 'lock' }),
  ];
}
