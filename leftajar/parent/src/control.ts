import type { ApiError, Call, DayNotes, DayView, Overview } from '@leftajar/contract';
import { askOf, drawAnswered, drawAsks, drawNotKept, drawOrders, drawRules, drawTime, justGiven, nameOf } from './cards.ts';
import type { Strip } from './day.ts';
import { endOfDay, funNow, heldBy, ofKind, withMore } from './fun.ts';
import { html, type Html } from './html.ts';
import { newestRules, waitingRules, type Host, type ShownChild } from './host.ts';
import { sameLimits } from './saving.ts';
import { createSender, newId, type Sender, type Step } from './sender.ts';
import { createSheets } from './sheet.ts';
import { codesSheet, codesWords } from './sheets/codes.ts';
import { giveSheet } from './sheets/give.ts';
import { everyone, limitsSheet, type KeptEdits } from './sheets/limits.ts';
import { searchSheet } from './sheets/search.ts';
import { openSiteSheet, sayNoSheet } from './sheets/open-site.ts';
import { sessionSheet } from './sheets/session.ts';
import { appsSheet, guardTrouble } from './sheets/apps.ts';
import { knowApps } from './say.ts';
import { sitesSheet } from './sheets/sites.ts';
import { stopSheet } from './sheets/stop.ts';
import { drawCallRules } from './calls.ts';
import { drawLook } from './look.ts';
import { seenIn } from './strips.ts';
import { clockOn, drawTold } from './told.ts';
import { asSaid, drawGives, givesOf, givingOf, totalOf, type Give } from './give.ts';

const minute = 60_000;
const whole = (ms: number): number => Math.floor(ms / minute) * minute;
const iso = (ms: number): string => new Date(ms).toISOString();
export type ControlOptions = {
  root: HTMLElement; call: Call; signal: AbortSignal;
  overview: () => Overview; now: () => number; timeZone: () => string; me: () => string | null;
  day: (childId: string) => DayView | undefined;
  look: (day: DayView, deviceId: string, stopKey: string) => void;
  /** Put pictures into what was just drawn. */
  fillIn: (drawn: HTMLElement) => void;
  changed: () => void; signedOut: () => void;
};

/** Time, limits, questions and what was said. The page asks this for pieces to draw, and hands it the taps it does not know. */
export function createControl(options: ControlOptions) {
  const { call, signal } = options;
  let children: ShownChild[] = [];
  let state: 'asking' | 'on' | 'lost' = 'asking';
  let maySearch = false;
  let notes = new Map<string, DayNotes>();
  /** Whose last rows are open. */
  const restOf = new Set<string>();
  const senders = new Map<string, Sender>();
  const edits: KeptEdits = new Map();
  const at = (): string => iso(options.now());
  const senderOf = (id: string): Sender => {
    let sender = senders.get(id);
    if (!sender) senders.set(id, sender = createSender(options.changed, options.signedOut, (e: ApiError) => (e.code === 'conflict' ? `${e.message}. Nothing was changed.` : null)));
    return sender;
  };
  const sheets = createSheets(options.root, options.fillIn);
  let turn = 0;

  async function refreshControl(): Promise<void> {
    const mine = ++turn;
    const reply = await call('control', {}, signal);
    if (mine !== turn) return;
    children = options.overview().children.flatMap(({ childId, name, laptops }) => {
      const control = reply.children.find((c) => c.childId === childId);
      return control ? [{ childId, name, laptops, control }] : [];
    });
    for (const { control } of children) { for (const r of control.rules) knowApps(r.apps); for (const l of control.laptops) knowApps(l.apps?.apps); }
    maySearch = reply.maySearch ?? false;
    state = 'on';
  }
  /** What each row's button last said, so that a tap does that or nothing. */
  const drawn = new Map<string, Give & { localDate: string }>();
  /** Whose minutes had changed when a tap reached home. */
  const moved = new Set<string>();
  const giver = (childId: string): Sender => {
    const id = 'give-back ' + childId;
    let sender = senders.get(id);
    if (!sender) senders.set(id, sender = createSender(options.changed, options.signedOut, (e) => (e.code === 'bad-request' ? 'The minutes had changed, or somebody gave them back already. Look at the rows again.' : null)));
    return sender;
  };
  /** Home is asked first how things are: the other parent may have tapped a moment ago. */
  function giveBack(childId: string, said: Give & { localDate: string }): void {
    const left: Step[] = [];
    moved.delete(childId);
    void giver(childId).start([async () => {
      await again();
      const known = notes.get(childId);
      if (state !== 'on' || known?.localDate !== said.localDate) throw new Error('Home could not be read');
      const now = givingOf(said.spans, { notes: known, held: heldBy(host.child(childId).control), by: options.me(), at: at() });
      if (!now || !asSaid(said.back, now.back)) { moved.add(childId); return; }
      for (const { span, sends } of now.sends) {
        const answerId = newId();
        left.push(() => host.call('answer', { id: answerId, childId, ...span, says: 'school' }),
          ...sends.map(({ day, minutes }): Step => { const id = newId(); return () => host.call('correct', { id, childId, ...span, answerId, way: 'give-back', minutes, day }); }));
      }
    }, async () => { while (left[0]) { await left[0](); left.shift(); } }]).then(() => host.refresh());
  }
  const again = async (withNotes = true): Promise<void> => {
    // Drawn before the notes, which are slow, or an answered card would stay.
    try { await refreshControl(); options.changed(); if (withNotes) await refreshNotes(); } catch (error) { failed(error); }
    options.changed();
    sheets.draw();
    hurry();
  };
  function failed(error: unknown): void {
    if (signal.aborted) return;
    const code = (error as Partial<ApiError>).code;
    if (code === 'unauthorised') { options.signedOut(); return; }
    console.warn(error);
    state = 'lost';
  }
  async function refreshNotes(): Promise<void> {
    if (state !== 'on') return;
    const read = await Promise.all(children.map(async ({ childId }) => {
      const day = options.day(childId);
      return day ? [childId, await call('notes', { childId, localDate: day.localDate }, signal)] as const : null;
    }));
    notes = new Map(read.filter((r) => r !== null));
  }
  /** A press is on its way to a laptop: look again soon, for two minutes. */
  let hurrying: ReturnType<typeof setTimeout> | undefined;
  let until = 0;
  function hurry(): void {
    clearTimeout(hurrying);
    const waiting = children.some((c) => c.control.orders.some((o) => o.laptops.some((l) => l.arrival === 'waiting')));
    if (waiting && performance.now() < until && !signal.aborted) hurrying = setTimeout(() => { void again(false); }, 4000);
  }
  signal.addEventListener('abort', () => { clearTimeout(hurrying); clearTimeout(marking); sheets.remove(); });

  const host: Host = {
    call: (name, input) => call(name, input, signal), sheets, now: at, timeZone: options.timeZone, me: options.me, signedOut: options.signedOut,
    children: () => children,
    child: (childId) => { const child = children.find((c) => c.childId === childId); if (!child) throw new Error('No such child'); return child; },
    refresh: async () => { until = performance.now() + 2 * minute; await again(); },
    gave(childId, id, minutes) {
      turn += 1; // a reading asked for before the gift does not have it in
      // Unless a reading that came back meanwhile has it already. The gift behind a yes has an id of home's own there.
      const has = ({ orders, asks }: ShownChild['control']): boolean => orders.some(({ order }) => order.id === id) || asks.some(({ ask, answer }) => ask.id === id && answer !== null);
      children = children.map((c) => (c.childId !== childId || has(c.control) ? c : { ...c, control: { ...c.control, orders: [...c.control.orders, {
        order: { id, by: options.me() ?? 'You', at: at(), what: { kind: 'give', day: c.control.day, minutes } },
        laptops: c.control.laptops.map((l) => ({ deviceId: l.deviceId, arrival: l.canObey ? 'waiting' : 'laptop-too-old' })),
      }] } }));
      options.changed();
    },
  };
  let unread: { error: unknown } | null = null;
  /** Opened on this page, before home has said so. */
  const openedHere = new Set<string>();
  let marking: ReturnType<typeof setTimeout> | undefined;
  const lookedAt = (known: DayNotes, strip: Strip): boolean => strip.groups.some((g) => g.stops.some((s) => s.kind === 'minute'
    && seenIn(s.minute).some((w) => openedHere.has(w.picture.id) || known.opened?.includes(w.picture.id))));
  /** What became of a tap whose own place on the page has gone. */
  let notice: string | null = null;
  /** An answer that did nothing takes its question off the page, so it is said at the top. */
  async function settle(id: string, missed = false, askId = id): Promise<void> {
    await host.refresh();
    const sender = senderOf(id);
    const asked = askOf(children, askId);
    if ((sender.state !== 'refused' && !missed) || !asked?.answer) return;
    notice = `${asked.answer.by} had already said ${asked.answer.says} to ${asked.child.name}. Your tap changed nothing.`;
    options.changed();
  }
  const quick = (id: string, step: Step): void => { void senderOf(id).start([step]).then(() => settle(id)); };
  /** One tap is for when there is nothing to think about: nobody has just given any, and all of it can be used. */
  function needsALook(childId: string, minutes: number): boolean {
    const child = host.child(childId);
    const [held, time] = [heldBy(child.control), at()];
    const fun = funNow(held, time);
    return fun !== null && (justGiven(child.control, time) || fun.now === 'stopped' || withMore(held, fun, minutes, time) > fun.room);
  }
  /** Asks home first how things are: the other parent may have tapped a moment ago. */
  function give(id: string, childId: string, minutes: number, askId: string | undefined, orderId: string, step: Step): void {
    let look = false;
    void senderOf(id).start([async () => { await again(); look = needsALook(childId, minutes); }, async () => { if (!look) { await step(); host.gave(childId, orderId, minutes); } }]).then(async (done) => {
      const waits = !askId || askOf(children, askId)?.answer === null;
      if (done && look && waits) sheets.open(giveSheet(host, childId, { minutes, ...(askId ? { askId } : {}) }));
      await settle(id, look && !waits, askId);
    });
  }
  /** Has every child the same limits, in force and waiting? Then they are said once. Also the same words, as one school may be shut today and another not. */
  const alike = (): boolean => {
    const [first, ...others] = children.map(({ control }) => ({ says: drawRules(control).text }));
    return others.every((o) => o.says === first!.says) && newestAlike();
  };
  /** Of what was saved last, which may only start tomorrow. */
  const newestAlike = (): boolean => {
    const [first, ...others] = children.map((c) => newestRules(c.control));
    return others.every((o) => (o && first ? sameLimits(o, first) : o === first));
  };
  function drawEveryone(): Html {
    const some = children.some((c) => newestRules(c.control) !== null);
    return html`<div data-key="everyone"><h3>Everyone</h3>${alike() ? drawRules(children[0]!.control) : html`<p>${newestAlike() && children.some((c) => waitingRules(c.control) !== null) ? 'Their limits are not all the same today. What was saved last is the same for everyone.' : newestAlike() ? 'They have the same limits, but not the same days off school.' : 'Their limits are not all the same.'}</p>`}
      <p>Set limits once here, and each child gets them. Each has their own minutes to use.</p>
      <button class="quiet" data-do="limits" data-owner="${everyone}">${some ? "Change everyone's limits" : "Set everyone's limits"}</button>
      ${options.overview().children.every((c) => c.callRules !== undefined) && html`<button class="quiet" data-do="call-rules" data-owner="${everyone}">Set calls for everyone</button>`}</div>`;
  }
  /** A question about time this page is showing. Minutes given now are its answer, or the other parent's yes would add a second lot. */
  const timeAsked = (childId: string): string | undefined => host.child(childId).control.asks.findLast((a) => a.answer === null && a.ask.kind === 'time')?.ask.id;

  return {
    /** With each of the page's own refreshes. Never throws: the pictures must not wait for this, or fail with it. */
    async refresh(): Promise<boolean> {
      unread = null;
      // Said in readNotes(), once the rest has come: with home away altogether, the page says that and no more.
      try { await refreshControl(); } catch (error) { unread = { error }; return false; }
      sheets.draw();
      return true;
    },
    /** Once the days are here. It is the slow part, and no question waits for it. */
    async readNotes(): Promise<void> {
      // The laptops may be newer than when refresh() ran.
      const newest = options.overview().children;
      children = children.map((c) => ({ ...c, laptops: newest.find((n) => n.childId === c.childId)?.laptops ?? c.laptops }));
      try { if (unread) throw unread.error; await refreshNotes(); } catch (error) { failed(error); }
      sheets.draw();
    },
    asks: (): Html => html`${notice !== null && html`<p class="alarm" role="alert">${notice} <button data-do="seen">OK</button></p>`}${drawAsks(children, at(), options.timeZone(), senders)}`,
    time(childId: string): Html | false {
      if (state === 'asking') return false;
      const child = children.find((c) => c.childId === childId);
      return html`${state === 'lost' && html`<p class="alarm">Time left could not be read just now.</p>`}${child && drawTime(child, at(), options.timeZone(), senders.get(childId))}`;
    },
    orders: (): Html | false => html`${drawAnswered(children, options.timeZone())}${drawOrders(children, at(), options.timeZone(), senders)}`,
    under: (childId: string) => (strip: Strip, deviceId: string): Html | false => {
      const child = children.find((c) => c.childId === childId);
      const known = notes.get(childId);
      if (!child || !known || known.localDate !== options.day(childId)?.localDate) return false;
      const span = { deviceId, from: iso(whole(strip.from)), to: iso(whole(strip.to)) };
      const clock = clockOn(known, child.control);
      const part = clock && totalOf(givingOf([span], { notes: known, held: heldBy(child.control), by: options.me(), at: at() })?.back ?? { today: 0, later: null }) > 0;
      return drawTold(known, span, child.name, options.timeZone(), clock ? part && html`<button class="quiet" data-do="what" data-owner="${childId}" data-laptop="${deviceId}" data-from="${span.from}" data-to="${span.to}" aria-label="Give back only part of it, ${strip.key}">Only part of it</button>` : child.control.rules.length > 0
        && html`<button class="quiet" data-do="what" data-owner="${childId}" data-laptop="${deviceId}" data-from="${span.from}" data-to="${span.to}" aria-label="Say what this was, ${strip.key}">What was it?</button>`, known.opened && !lookedAt(known, strip) ? ['Not looked at yet.'] : [], clock);
    },
    /** Under the day: counted time, and what may be given back. */
    gives(childId: string): Html | false {
      const [day, known] = [options.day(childId), notes.get(childId)];
      const child = children.find((c) => c.childId === childId);
      if (!day || !child || !known || known.localDate !== day.localDate || !clockOn(known, child.control)) return false;
      const gives = givesOf({ day, notes: known, held: heldBy(child.control), by: options.me(), at: at() });
      for (const g of gives) drawn.set(childId + ' ' + g.key, { ...g, localDate: day.localDate });
      return drawGives(gives, { day, owner: childId, today: child.control.day, sender: giver(childId), moved: moved.has(childId) });
    },
    look(childId: string): Html | false {
      const [day, known] = [options.day(childId), notes.get(childId)];
      const child = children.find((c) => c.childId === childId);
      if (!day || !child || !known || known.localDate !== day.localDate) return false;
      return html`${drawLook(day, known, { owner: childId, showRest: restOf.has(childId) })}${maySearch && !known.messagesOff && html`<button class="quiet" data-key="search" data-do="search" data-owner="${childId}">Search ${child.name}'s days</button>`}`;
    },
    /** A parent's own tap has these on show. It is only a mark, so a fault says nothing and the next look tries again. */
    opened(pictureIds: string[]): void {
      const [first] = pictureIds.filter((id) => !openedHere.has(id));
      if (first === undefined || pictureIds.some((id) => openedHere.has(id) || [...notes.values()].some((n) => n.opened?.includes(id)))) return;
      openedHere.add(first);
      // Not at every step along a day: the whole page is drawn again.
      clearTimeout(marking);
      marking = setTimeout(options.changed, 300);
      call('openedPicture', { pictureId: first }, signal).catch(() => { openedHere.delete(first); });
    },
    rules: (): Html | false => state !== 'asking' && html`${state === 'lost' && html`<p class="alarm" role="alert" data-key="unread">The limits could not be read just now.${children.length > 0 && ' These may be old.'} <button data-do="again">Try again</button></p>`}
      ${children.length > 0 && html`<section class="rules" aria-label="Limits and sites">
      ${children.length > 1 && drawEveryone()}
      ${children.map(({ childId, name, control, laptops }) => html`<div data-key="${childId}"><h3>${name}</h3>${drawNotKept({ childId, name, control, laptops })}${children.length > 1 && alike() ? html`<p>The same limits as everyone.</p>` : drawRules(control)}
        <button class="quiet" data-do="limits" data-owner="${childId}">${control.rules.length > 0 ? `Change ${name}'s limits` : `Set ${name}'s limits`}</button>
        ${control.laptops.flatMap((l) => (l.codes && l.canObey && control.rules.length > 0 ? [html`<div data-key="codes-${l.deviceId}"><p>Codes for a plane on ${nameOf({ childId, name, control, laptops }, l.deviceId)}: ${codesWords(l.codes)}</p>
          ${(l.codes.setting || l.codes.canUse !== false) && html`<button class="quiet" data-do="codes" data-owner="${childId}" data-laptop="${l.deviceId}">${l.codes.setting ? 'See or change the codes' : 'Set up codes'}</button>`}</div>`] : []))}
        ${options.overview().children.flatMap((c) => (c.childId === childId ? [drawCallRules(c) || html``] : []))}</div>`)}
      <div data-key="sites"><h3>Homework and other sites</h3><p>Homework sites never use fun time.</p><button class="quiet" data-do="sites">See and change the list</button></div>
      ${children.some((c) => newestRules(c.control)?.apps || c.control.laptops.some((l) => l.apps)) && html`<div data-key="apps"><h3>Android apps</h3><p>They use the same fun time as Chrome, and shut at the same times.</p>${children.flatMap(guardTrouble)}<button class="quiet" data-do="apps">See and change the apps</button></div>`}</section>`}`,
    /** true if the tap was one of ours. */
    press(pressed: HTMLElement): boolean {
      const { owner = '', ask: askId = '', order = '', laptop = '', from = '', to = '' } = pressed.dataset;
      const asked = askOf(children, askId);
      if (notice !== null) { notice = null; options.changed(); }
      switch (pressed.dataset.do) {
        case 'seen': return true;
        case 'give-15': {
          const [id, question] = [newId(), timeAsked(owner)];
          give(owner, owner, 15, question, question ?? id, question
            ? () => host.call('answerAsk', { askId: question, says: 'yes', note: null, minutes: 15, open: null })
            : () => host.call('press', { childId: owner, id, press: { kind: 'give', minutes: 15 } }));
          return true;
        }
        case 'give': { const question = timeAsked(owner); sheets.open(giveSheet(host, owner, question ? { askId: question } : {})); return true; }
        case 'stop': sheets.open(stopSheet(host, owner)); return true;
        case 'start': {
          // Every stop still to come or running, or one would be left behind.
          const stops = ofKind(heldBy(host.child(owner).control).orders, 'stop-fun').filter((o) => Date.parse(o.what.to) > options.now());
          void senderOf(owner).start(stops.map((o) => () => host.call('takeBack', { childId: owner, orderId: o.id }))).then(() => host.refresh());
          return true;
        }
        case 'take-back': quick(owner, () => host.call('takeBack', { childId: owner, orderId: order })); return true;
        case 'press-again': void senderOf(owner).again().then(() => host.refresh()); return true;
        case 'open-site': sheets.open(openSiteSheet(host, owner)); return true;
        case 'give-back': { const said = drawn.get(owner + ' ' + pressed.dataset.row); if (said) giveBack(owner, said); return true; }
        // Neither reaches backwards: what has been counted stays as it was.
        case 'fun-from-now': {
          const [id, to] = [newId(), endOfDay(host.child(owner).control.day, options.timeZone())];
          void giver(owner).start([() => host.call('press', { childId: owner, id, press: { kind: 'open-site', site: { domain: pressed.dataset.site!, path: null }, as: 'just-play', to } })]).then(() => host.refresh());
          return true;
        }
        case 'put-on-list': sheets.open(sitesSheet(host, { url: pressed.dataset.site!, childId: owner, kind: null })); return true;
        case 'give-back-again': void giver(owner).again().then(() => host.refresh()); return true;
        case 'yes': {
          if (asked?.ask.kind !== 'time') return true;
          const { minutes } = asked.ask;
          give(askId, asked.child.childId, minutes, askId, askId, () => host.call('answerAsk', { askId, says: 'yes', note: null, minutes, open: null }));
          return true;
        }
        case 'yes-but': if (asked) sheets.open(asked.ask.kind === 'time' ? giveSheet(host, asked.child.childId, { minutes: asked.ask.minutes, askId }) : openSiteSheet(host, asked.child.childId, asked.ask)); return true;
        case 'no': if (asked) sheets.open(sayNoSheet(host, asked.child.childId, asked.ask)); return true;
        case 'ask-again': void senderOf(askId).again().then(() => settle(askId)); return true;
        // The first limits of all are for everyone, whichever child's button it was. The sheet says so, and lets a parent choose one child.
        case 'limits': sheets.open(limitsSheet(host, children.length > 1 && children.every((c) => newestRules(c.control) === null) ? everyone : owner, edits)); return true;
        case 'codes': sheets.open(codesSheet(host, owner, laptop)); return true;
        case 'sites': sheets.open(sitesSheet(host)); return true;
        case 'apps': sheets.open(appsSheet(host)); return true;
        case 'search': sheets.open(searchSheet(host, owner)); return true;
        case 'look-rest': restOf.add(owner); options.changed(); return true;
        case 'what': sheets.open(sessionSheet(host, { childId: owner, deviceId: laptop, from: Date.parse(from), to: Date.parse(to),
          day: () => options.day(owner) ?? null, notes: () => notes.get(owner) ?? null,
          look: (key) => { const day = options.day(owner); if (day) options.look(day, laptop, key); } })); return true;
        default: return false;
      }
    },
  };
}
export type Control = ReturnType<typeof createControl>;
