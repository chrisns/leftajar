// The film strip, its frames, and the one-tap answer under each activity.
import { GAP_WORDS, OUTSIDE_CHROME_WORDS, pageKey, type LabelName, type MinutesCorrection, type Page, type StoredEvent, type Suggestion } from '#contract';
import { newId, type App, type ChildDay } from './app.ts';
import { button, h } from './dom.ts';
import { answerFor, canGiveBack, foldFilm, givenBack, holdAt, type Activity, type Frame } from './logic.ts';
import { dayShort, mins, stretch, time, title } from './words.ts';

/** One colour for each page of the day, in the order they first appeared. The title is always written too. */
export function hue(child: ChildDay, page: Page | null): number {
  if (!page) return 0;
  const keys = [...new Set(child.day.sessions.flatMap((s) => s.strips.map((t) => pageKey(t.page))))];
  return (keys.indexOf(pageKey(page)) % 7) + 1;
}

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    watcher.unobserve(entry.target);
    entry.target.dispatchEvent(new Event('near'));
  }
}, { rootMargin: '300px' });

/** Loads only when near the screen: there is no small version in the contract, so each one is the full picture. */
export function pictureImage(app: App, childId: string, pictureId: string, alt: string): HTMLImageElement {
  const img = h('img', { alt, draggable: 'false', decoding: 'async' });
  const ready = app.ready.get(childId + ' ' + pictureId);
  if (ready) { img.src = ready; return img; }
  img.addEventListener('near', () => {
    app.picture(childId, pictureId).then((url) => { img.src = url; }, () => img.replaceWith(h('span', { class: 'broken' }, 'This picture would not open')));
  });
  watcher.observe(img);
  return img;
}

/** The minute as it was on the screen: windows where they sat, grey boxes included. */
export function screen(app: App, child: ChildDay, event: StoredEvent, small: boolean): HTMLElement[] {
  const whole = event.pictures.filter((p) => p.source.kind === 'whole-screen');
  if (whole.length > 0) {
    return whole.map((p) => h('span', { class: 'screen', style: `aspect-ratio:${p.width}/${p.height};--wide:${p.width}px` },
      pictureImage(app, child.day.childId, p.id, small ? '' : `Picture of the whole screen at ${time(event.takenAt)}`)));
  }
  return [...new Set(event.windows.map((w) => w.displayId))].map((display) => {
    const windows = event.windows.filter((w) => w.displayId === display);
    const only = windows.length === 1 ? windows[0]!.shown : null;
    const facts = only && event.pictures.find((p) => p.id === only.pictureId);
    // One window: just its picture, so none of a small screen goes on a drawn title bar. The title is written underneath.
    if (only && facts) {
      return h('span', { class: 'screen', style: `aspect-ratio:${facts.width}/${facts.height};--wide:${facts.width}px` },
        pictureImage(app, child.day.childId, only.pictureId, small ? '' : `Picture of ${title(only.page)} at ${time(event.takenAt)}`));
    }
    const left = Math.min(...windows.map((w) => w.box.x)), top = Math.min(...windows.map((w) => w.box.y));
    const width = Math.max(...windows.map((w) => w.box.x + w.box.width)) - left, height = Math.max(...windows.map((w) => w.box.y + w.box.height)) - top;
    return h('span', { class: 'screen', style: `aspect-ratio:${width}/${height};--wide:${width}px` }, [...windows].reverse().map((w) => {
      const place = `left:${100 * (w.box.x - left) / width}%;top:${100 * (w.box.y - top) / height}%;width:${100 * w.box.width / width}%;height:${100 * w.box.height / height}%`;
      if (!w.shown) return h('span', { class: 'window grey', style: place }, small ? null : 'Not pictured');
      return h('span', { class: 'window', style: place }, small ? null : h('span', { class: 'bar' }, title(w.shown.page)),
        pictureImage(app, child.day.childId, w.shown.pictureId, small ? '' : `Picture of ${title(w.shown.page)} at ${time(event.takenAt)}`));
    }));
  });
}

export const isCovered = (app: App, child: ChildDay, frame: Frame): boolean =>
  frame.kind === 'picture' && child.covered.has(frame.event.id) && !app.uncovered.has(frame.event.id);

function frameTile(app: App, child: ChildDay, frame: Frame): HTMLElement {
  const open = (): void => openMoment(app, child, frame);
  const key = `frame ${child.day.childId} ${frame.deviceId} ${frame.minute}`;
  const at = h('span', { class: 'at' }, time(frame.minute), holdAt(child.day, frame) ? h('span', { class: 'pin' }, 'kept') : null);
  if (frame.kind === 'gap') {
    return button([at, h('span', { class: 'hole' }), h('span', { class: 'under' }, frame.outsideChrome ? OUTSIDE_CHROME_WORDS : GAP_WORDS)], open, { class: 'frame gap', 'data-key': key });
  }
  if (isCovered(app, child, frame)) {
    return button([at, h('span', { class: 'cover' }, 'Covered'), h('span', { class: 'under' }, 'This one may upset you')], open, { class: 'frame', 'data-key': key });
  }
  const news = child.news.get(frame.event.id)!;
  const fresh = news.fresh.at(-1);
  const under = fresh ? h('span', { class: 'under said' }, h('b', {}, fresh.author ?? 'No name shown'), ' ', fresh.text)
    : news.gone.length > 0 ? h('span', { class: 'under' }, 'A message is no longer on the page')
    : news.unreadable ? h('span', { class: 'under' }, 'Picture only, words could not be read')
    : h('span', { class: 'under' }, news.newPage ? title(frame.page) : '');
  return button([at, screen(app, child, frame.event, true)[0]!, under], open, { class: 'frame', 'data-key': key, 'data-hue': hue(child, frame.page) });
}

export function openMoment(app: App, child: ChildDay, frame: Frame): void {
  app.moment = { childId: child.day.childId, deviceId: frame.deviceId, minute: frame.minute, eventId: frame.kind === 'picture' ? frame.event.id : null };
  app.draw();
}

export function filmStrip(app: App, child: ChildDay, frames: readonly Frame[], name: string): HTMLElement {
  return h('div', { class: 'film', 'data-scroll': name, role: 'group', 'aria-label': 'Pictures ' + stretch({ from: frames[0]!.minute, to: frames.at(-1)!.minute }) },
    foldFilm(frames, child.news, child.covered).map((tile) => {
      if (tile.kind === 'frame') return frameTile(app, child, tile.frame);
      const first = tile.frames[0]!;
      return button([h('b', {}, '+' + tile.frames.length), h('span', {}, 'more of this page')], () => openMoment(app, child, first),
        { class: 'fold', 'data-hue': hue(child, first.kind === 'picture' ? first.page : null), 'aria-label': `${tile.frames.length} more pictures of this page, from ${time(first.minute)}` });
    }));
}

// ---------- Homework or own interest, in one tap ----------

const NAMES: Record<LabelName, string> = { homework: 'Homework', personal: 'Own interest', 'not-sure': 'Not sure' };

/**
 * One tap sends the label. For homework that also gives back the counted minutes written on the button, as its own record.
 * Nothing is chosen beforehand. A suggestion is stored with the choice only where it was on the screen, so a bad one can be traced.
 */
export function answerRow(app: App, child: ChildDay, part: Activity, name: string, suggestionShown: Suggestion | null = null): HTMLElement {
  const { day, clock } = child;
  const answer = answerFor(day, part, app.home.me);
  const back = clock ? canGiveBack(day, part, clock) : 0;
  const given = givenFor(day, part);
  const give = (labelId: string): Promise<boolean> => app.send('correctMinutes', {
    id: newId(), childId: day.childId, span: part.span, labelId, kind: 'give-back', minutes: back, appliesOn: clock!.appliesOn, suggestionShown,
  }, `Homework. ${mins(back)} given back to ${day.childName}.`, `Marked as homework, but the ${back} minutes did not go back. Try that again.`);
  const choose = async (label: LabelName): Promise<void> => {
    const id = newId();
    const saved = await app.send('label', { id, childId: day.childId, span: part.span, label },
      label === 'homework' ? 'Marked as homework.' : label === 'personal' ? 'Marked as own interest. No minutes taken.' : 'Left as not sure. Nothing changes.');
    if (saved && label === 'homework' && back > 0) await give(id);
  };
  const effect = (label: LabelName): string => {
    if (!clock) return 'minutes not known';
    if (label === 'homework') return back > 0 ? `gives back ${mins(back)}` : given > 0 ? `gave back ${mins(given)}` : 'no minutes to give';
    return label === 'personal' ? 'takes nothing' : 'no change';
  };
  const mineHomework = day.labels.filter((l) => l.setBy.who === 'parent' && l.setBy.name === app.home.me && l.label === 'homework'
    && l.span.deviceId === part.span.deviceId && l.span.from <= part.span.from && part.span.to <= l.span.to).at(-1);
  return h('div', { class: 'answer' },
    h('div', { class: 'choices', role: 'group', 'aria-label': 'What was this for?' }, (['homework', 'personal', 'not-sure'] as const).map((label) =>
      button([h('b', {}, NAMES[label]), h('small', {}, effect(label))], () => void choose(label),
        { class: 'choice ' + label, 'aria-pressed': String(answer.mine === label), 'data-key': `${name} ${label}` }))),
    outcome(app, child, part),
    answer.mine === 'homework' && back > 0 && mineHomework
      ? button(`Give back ${mins(back)} to ${day.childName}`, () => void give(mineHomework.id), { class: 'main', 'data-key': name + ' give' }) : null,
    day.choices.mayTakeMinutes ? h('p', { class: 'warn' }, 'Taking minutes is turned on, but this page cannot do it yet.') : null);
}

const touches = (c: MinutesCorrection, part: Activity): boolean =>
  c.kind === 'give-back' && c.span.deviceId === part.span.deviceId && c.span.from < part.span.to && part.span.from < c.span.to;
const givenFor = (day: ChildDay['day'], part: Activity): number => day.corrections.filter((c) => touches(c, part)).reduce((sum, c) => sum + c.minutes, 0);

/** Free school pages need no question. Asking there would also put a minutes question beside an unkind message. */
export const worthAsking = (child: ChildDay, part: Activity): boolean =>
  child.day.labels.some((l) => l.span.deviceId === part.span.deviceId && l.span.from < part.span.to && part.span.from < l.span.to)
  || child.clock === null || canGiveBack(child.day, part, child.clock) > 0;

/** What stands now, and what it did to the minutes. Read back from the day, never from the button that was pressed. */
export function outcome(app: App, child: ChildDay, part: Activity): HTMLElement | null {
  const { day, clock } = child;
  const { stands, mine, aParentAnswered } = answerFor(day, part, app.home.me);
  if (!aParentAnswered || stands === null) return null;
  if (stands === 'mixed') return h('p', { class: 'outcome' }, 'Answered in parts. Open a picture to see who said what.');
  const who = stands.setBy.who === 'child' ? day.childName : stands.setBy.name === app.home.me ? 'You' : stands.setBy.name;
  const given = givenFor(day, part);
  const verdict = stands.setBy.who === 'child'
    ? `Not sure, so ${day.childName}’s word stands: ${NAMES[stands.label].toLowerCase()}.`
    : `${who} said ${NAMES[stands.label].toLowerCase()}.` + (mine === 'personal' && stands.label === 'homework' ? ' When you differ, homework stands. Talk it over.' : '');
  const left = clock ? playLeft(child) : null;
  const today = day.corrections.filter((c) => c.appliesOn === day.localDate && touches(c, part)).reduce((sum, c) => sum + c.minutes, 0);
  const later = [...new Set(day.corrections.filter((c) => c.appliesOn !== day.localDate && touches(c, part)).map((c) => dayShort(c.appliesOn)))];
  const moved = given > 0
    ? ` ${mins(given)} given back${stands.label === 'homework' ? '' : ' earlier, and not taken away again'}.` + (later.length > 0 ? ` For ${later.join(' and ')}.` : '') + (left === null || today === 0 ? '' : ` Play left: ${playLeft(child, today)} → ${left} min.`)
    : ' No minutes moved.';
  return h('p', { class: 'outcome ' + stands.label }, verdict, moved);
}

/** "without" leaves some given-back minutes out, to show the before and after. */
export function playLeft(child: ChildDay, without = 0): number | null {
  if (!child.clock) return null;
  return Math.max(0, child.clock.allowance - child.clock.counted.length + givenBack(child.day) - without);
}
