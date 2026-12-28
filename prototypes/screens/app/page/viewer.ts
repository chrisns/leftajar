import { GAP_WORDS, mayHaveComments, OUTSIDE_CHROME_WORDS, standingLabel, type CaptureEvent, type Channel, type Day, type Session, type StoredEvent } from '#contract';
import { childOf, eventOf, isChild, type App } from './app.ts';
import { answerButtons } from './cards.ts';
import { button, h, icon } from './dom.ts';
import { changeKey, cleanTitle, coveredEvents, frontPage, reasonsFor, sameFiles, siteOf, stretchesOf, timeOf } from './model.ts';
import { flagThis, keepThis, lockThis } from './parent-actions.ts';
import { ruler, type Ruler } from './ruler.ts';
import { screenOf } from './screen.ts';
import { startTelling } from './telling.ts';
import { saidBy, words } from './words.ts';

/** One minute to stop at: a picture, or an honest nothing. */
type Stop = { minute: string; event: StoredEvent | CaptureEvent | null; outside: boolean; session: Session | null };

const stopsIn = (day: Day): Stop[] => day.sessions.flatMap((session) => session.cells.flatMap((c): Stop[] => (c.kind === 'gap'
  ? [{ minute: c.minute, event: null, outside: c.outsideChrome, session }]
  : c.eventIds.map((id) => ({ minute: c.minute, event: eventOf(day, id)!, outside: false, session })))));

/** Opens one picture large, with the whole day either side of it. hits are the pictures a filter or a reason picked out. */
export function openViewer(app: App, childId: string, eventId: string, hits: ReadonlySet<string> | null = null): void {
  const day = app.days.get(childId)!;
  const unsent = app.notSentYet.some((e) => e.id === eventId);
  const stops: Stop[] = unsent ? app.notSentYet.map((event) => ({ minute: event.minute, event, outside: false, session: null })) : stopsIn(day);
  let at = Math.max(0, stops.findIndex((s) => s.event?.id === eventId));
  let zoom = false;
  let split = false;
  let bar: { session: Session; ruler: Ruler } | null = null;
  const covered = coveredEvents(day);

  const stage = h('div', { class: 'stage' });
  const facts = h('div', { class: 'facts' });
  const title = h('div', { class: 'when', 'aria-live': 'polite' });
  const strip = h('div', { class: 'strip' });
  const back = button(icon('left'), () => go(-1), { class: 'round', 'aria-label': 'Minute before' });
  const on = button(icon('right'), () => go(1), { class: 'round', 'aria-label': 'Minute after' });
  const hitBack = button('Match before', () => hop(-1), { class: 'quiet' });
  const hitAt = h('span', { class: 'soft' });
  const hitOn = button('Next match', () => hop(1), { class: 'quiet' });
  const change = button('', () => { const { to } = nextChange(); if (to > 0) go(to - at); }, { class: 'quiet change' });
  /** The next minute with another page or message on it, stepping over gaps. If there is none, the next picture that is not this same file. */
  const nextChange = (): { to: number; words: string } => {
    const now = stops[at]!.event;
    const after = (differs: (now: StoredEvent | CaptureEvent, then: StoredEvent | CaptureEvent) => boolean): number => stops.findIndex((s, i) => i > at && s.event !== null && (now === null || differs(now, s.event)));
    const known = after((a, b) => changeKey(day, a) !== changeKey(day, b));
    if (known > 0) return { to: known, words: 'Next page or message, ' + timeOf(stops[known]!.minute) };
    const other = after((a, b) => !sameFiles(a, b));
    if (other > 0) return { to: other, words: 'Same page, next picture that differs, ' + timeOf(stops[other]!.minute) };
    return { to: -1, words: stops.slice(at + 1).some((s) => s.event !== null) ? 'Every picture after this is the same' : 'No pictures after this' };
  };
  const box: HTMLDialogElement = h('dialog', { class: 'viewer', 'aria-label': 'Picture', on: { close: () => {
    box.remove();
    app.render();
    // Back to where the scrubbing ended, not where it began.
    if (!split) document.querySelector<HTMLElement>(`.tile[data-events~="${stops[at]?.event?.id ?? ''}"]`)?.focus();
  } } },
    h('header', {}, button(icon('shut'), () => box.close(), { class: 'round', 'aria-label': 'Close' }), title),
    stage, facts,
    h('footer', {}, hits && h('div', { class: 'hops' }, hitBack, hitAt, hitOn), change, h('div', { class: 'steps' }, back, strip, on)));

  const go = (by: number): void => { const to = at + by; if (to >= 0 && to < stops.length) { at = to; zoom = false; draw(); } };
  const nextHit = (by: number): number => { let i = at + by; while (i >= 0 && i < stops.length && !hits!.has(stops[i]!.event?.id ?? '')) i += by; return i; };
  const hop = (by: number): void => go(nextHit(by) - at);

  box.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || (e.target as Element).closest('dialog') !== box) return;
    if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1); else return;
    e.preventDefault();
  });
  let downAt: { x: number; y: number } | null = null;
  stage.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; });
  stage.addEventListener('pointerup', (e) => {
    if (!downAt || zoom) return;
    const [dx, dy] = [e.clientX - downAt.x, e.clientY - downAt.y];
    downAt = null;
    if (e.pointerType !== 'mouse' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx > 0 ? -1 : 1);
  });
  stage.addEventListener('click', (e) => {
    const screen = stage.querySelector('.screen');
    if (!screen || (e.target as Element).closest('button')) return;
    const r = screen.getBoundingClientRect();
    const [fx, fy] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    zoom = !zoom;
    stage.classList.toggle('zoom', zoom);
    if (zoom) { stage.scrollLeft = fx * stage.scrollWidth - stage.clientWidth / 2; stage.scrollTop = fy * stage.scrollHeight - stage.clientHeight / 2; }
  });

  function draw(): void {
    const stop = stops[at]!;
    const { event, session } = stop;
    title.replaceChildren(h('b', {}, timeOf(stop.minute)), h('span', {}, isChild(app) ? (unsent ? 'Not sent home yet' : 'My picture') : childOf(app, childId).name));
    stage.classList.toggle('zoom', zoom);
    stage.replaceChildren(event && event.pictures.length > 0
      ? screenOf(app, childId, event, { covered: covered.has(event.id), onUncover: draw })
      : h('p', { class: 'nothing' }, stop.outside ? OUTSIDE_CHROME_WORDS : GAP_WORDS));
    facts.replaceChildren(...factsFor(stop).filter((x) => x !== null));
    back.disabled = at === 0;
    on.disabled = at === stops.length - 1;
    const next = nextChange();
    change.disabled = next.to < 0;
    change.textContent = next.words;
    if (hits) { hitBack.disabled = nextHit(-1) < 0; hitOn.disabled = nextHit(1) >= stops.length; const list = stops.filter((s) => s.event && hits.has(s.event.id)); hitAt.textContent = (list.includes(stop) ? list.indexOf(stop) + 1 + ' of ' : 'Between matches, of ') + list.length; }
    if (session && bar?.session !== session) {
      const inside = { ...day, sessions: [session], events: day.events.filter((e) => e.deviceId === session.deviceId && session.from <= e.minute && e.minute < session.to) };
      const show = (event: StoredEvent): void => { const to = stops.findIndex((s) => s.event?.id === event.id); if (to >= 0 && to !== at) { at = to; zoom = false; draw(); } };
      const made = ruler([{ childId, name: '', day: { ...inside, flags: day.flags, highlights: day.highlights }, match: hits }], session, {
        // Dragging changes the picture. Only hovering must not, or the mouse would turn pages by passing over.
        while: (_, event) => { if (dragging) show(event); }, done: (_, event) => show(event), stop: () => undefined,
      });
      let dragging = false;
      made.el.addEventListener('pointerdown', () => { dragging = true; }, true);
      for (const end of ['pointerup', 'pointercancel'] as const) made.el.addEventListener(end, () => { dragging = false; });
      made.el.addEventListener('keydown', () => { dragging = true; setTimeout(() => { dragging = false; }); }, true);
      bar = { session, ruler: made };
      strip.replaceChildren(made.el);
    }
    bar?.ruler.point(childId, stop.minute);
    for (let i = 1; i <= 6; i++) for (const s of [stops[at + i], stops[at - i]]) for (const p of s?.event && !covered.has(s.event.id) ? s.event.pictures : []) void app.pictures.get(childId, p.id).catch(() => undefined);
  }

  function factsFor({ event, minute, session }: Stop): (HTMLElement | null)[] {
    if (!event || event.pictures.length === 0) {
      return [h('p', { class: 'soft' }, isChild(app) ? 'This happens a lot. You did not do anything wrong.' : 'Gaps are ordinary and nobody is told why. Please do not ask about them.')];
    }
    const hidden = covered.has(event.id) && !app.revealed.has(event.id);
    const page = frontPage(event);
    const more = event.windows.filter((w) => w.shown && w.shown.page !== page);
    const out: (HTMLElement | null)[] = [
      page && h('h2', {}, cleanTitle(page)), page && h('p', { class: 'soft' }, siteOf(page)),
      ...event.windows.flatMap((w) => (w.shown?.openedFrom ? [h('p', {}, 'Opened from ' + cleanTitle(w.shown.openedFrom))] : [])),
      more.length > 0 ? h('p', {}, 'Also on screen: ' + more.map((w) => cleanTitle(w.shown!.page)).join(', ')) : null,
      event.alsoOpen.length > 0 ? h('p', { class: 'soft' }, 'Open but not in the picture: ' + event.alsoOpen.map((o) => cleanTitle(o.page)).join(', ') + (event.moreOpen ? ', and more' : '')) : null,
      ...(hidden ? [] : event.windows.flatMap(({ shown }) => (!shown ? [] : shown.text ? [panel(shown.text.comments, 'Comments'), panel(shown.text.chat, 'Chat')]
        : mayHaveComments(shown.page) ? [h('p', { class: 'warn' }, 'Comments and chat were not copied from this page. Look at the picture.')] : []))),
    ];
    if (session) {
      const label = standingLabel(day.labels, session.deviceId, minute);
      out.push(h('p', {}, label && label.label !== 'not-sure' ? saidBy(app, childId, label) : words(app).unsaid));
      const stretch = stretchesOf(day, session, app.cuts.get(childId)).find((s) => s.span.from <= minute && minute < s.span.to)!;
      out.push(h('p', { class: 'soft' }, 'Marks ' + timeOf(stretch.span.from) + ' to ' + timeOf(stretch.span.to)), answerButtons(app, childId, day, stretch, () => { bar = null; draw(); }));
      const kept = reasonsFor(day, event as StoredEvent).has('kept');
      if (kept) out.push(h('p', {}, isChild(app) ? 'This one is kept a bit longer, to help sort something out.' : 'Kept past the usual ' + day.choices.keepDays + ' days.'));
    }
    if (isChild(app)) {
      if (session) out.push(h('div', { class: 'acts' }, button('Show this one to ' + app.household.grown, () => startTelling(app, event), { class: 'quiet' })));
    } else {
      const spot = { childId, day, event: event as StoredEvent };
      const inside = session !== null && session.from < minute;
      out.push(h('div', { class: 'acts' },
        button([icon('flag'), 'Flag'], () => flagThis(app, spot, draw)),
        button('Keep', () => keepThis(app, spot, draw), { class: 'quiet' }),
        inside && button('Split the sitting here', () => {
          app.cuts.set(childId, [...(app.cuts.get(childId) ?? []), minute]);
          split = true;
          box.close();
          app.render();
          document.querySelector(`[data-stretch="${childId} ${minute}"]`)?.scrollIntoView({ block: 'center' });
        }, { class: 'quiet' }),
        button('Lock this away', () => lockThis(app, spot, () => box.close()), { class: 'quiet' })));
    }
    return out;
  }

  document.body.append(box);
  box.showModal();
  draw();
}

/** The three states are kept apart in words, so a failed read never looks like "no messages". */
function panel(channel: Channel, name: 'Comments' | 'Chat'): HTMLElement | null {
  if (channel.state === 'unreadable') return h('p', { class: 'warn' }, name + ': the words could not be read. Look at the picture.');
  if (channel.state === 'panel-shut') return name === 'Comments' ? h('p', { class: 'soft' }, 'The comments panel was shut.') : null;
  if (channel.messages.length === 0) return h('p', { class: 'soft' }, name + ' panel open, no messages showing.');
  return h('div', { class: 'messages' }, h('h3', {}, name + ' on this page'),
    channel.messages.map((m) => h('p', { class: 'message' }, h('b', {}, m.author ?? 'No name shown'), h('span', { class: 'soft' }, m.timeShown ?? ''), h('q', {}, m.text))),
    channel.cutShort && h('p', { class: 'warn' }, 'There were more than could be copied. Look at the picture.'));
}
