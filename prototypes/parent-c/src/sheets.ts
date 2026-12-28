import { siteMatches, type BlockReason, type Category, type DayPlan, type OpenCategory, type ParentCommand } from '@prototype/contract';
import { h, icon } from './dom.ts';
import { giveTime, openUntil, readSite, saySite, siteGrant, siteNotes, sortWindows, windowProblem, withoutRule, withRule, type WindowKind } from './plan.ts';
import type { Request, Store } from './store.ts';
import { DAY, minutesInto, sayClock, sayDuration, STEP, toClock, toInstant, toMinutes } from './time.ts';

const newId = (): string => crypto.randomUUID();

/** One native dialog: it traps focus, closes on Escape and gives focus back. */
function openSheet(title: string, body: (close: () => void) => (Node | string | null)[]): void {
  const heading = h('h2', { id: 'sheet-title', tabindex: -1 }, title);
  const dialog = h('dialog', { class: 'sheet', 'aria-labelledby': 'sheet-title' });
  const close = (): void => dialog.close();
  dialog.append(h('div', { class: 'sheet-head' }, heading,
    h('button', { class: 'round', 'aria-label': 'Close', on: { click: close } }, icon('close'))));
  dialog.append(...body(close).filter((n) => n !== null));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  heading.focus();
}

/** Radio buttons that look like chips. Arrow keys and screen readers get them for free. */
function choose<T>(legend: string, options: { label: string; value: T }[], start: T, onChange: (value: T) => void): HTMLElement {
  const group = newId();
  return h('fieldset', { class: 'chips' }, h('legend', {}, legend), h('div', {}, ...options.map(({ label, value }) => {
    const input = h('input', { type: 'radio', name: group, checked: value === start, on: { change: () => onChange(value) } });
    return h('label', { class: 'chip' }, input, h('span', {}, label));
  })));
}
const field = (label: string, input: HTMLElement): HTMLElement => h('label', { class: 'field' }, h('span', {}, label), input);
const noteBox = (): HTMLInputElement => h('input', { type: 'text', maxlength: 300, autocomplete: 'off' });
const noteOf = (input: HTMLInputElement): string | null => input.value.trim() || null;

/** A main button that cannot be pressed twice while it works. */
function action(store: Store, label: string, className: string, run: () => Promise<boolean>, close: () => void): HTMLButtonElement {
  const button = h('button', { class: className, on: { click: async () => {
    button.disabled = true;
    const good = await run();
    if (good) return close();
    button.disabled = false;
    // The page behind a dialog cannot be read or pressed, so a failure is said in here.
    button.closest('dialog')?.querySelector('.failed')?.remove();
    if (!store.notice?.bad) return;
    (button.closest('.pair, li') ?? button).before(h('p', { class: 'warn failed', role: 'alert' }, icon('alert'), store.notice.text));
    store.clearNotice();
  } } }, label);
  return button;
}

// ---------- Time ----------

function preview(store: Store, childId: string, minutes: number): string {
  const left = store.leftSeconds(childId);
  const gift = giveTime(store.policyOf(childId), store.now(), left, minutes, newId);
  const hours = gift.opensUntil !== null ? `Play will stay open until ${sayClock(gift.opensUntil)}.` : `Play still ends at ${sayClock(gift.closesAt)}.`;
  return `${sayDuration(Math.floor(left / 60))} left becomes ${sayDuration(gift.leftAfter)}. ${hours}`;
}

export function timeSheet(store: Store, childId: string): void {
  const { name } = store.childOf(childId);
  openSheet(`More play for ${name}`, (close) => {
    let minutes = 15;
    const words = h('p', { class: 'outcome', 'aria-live': 'polite' }, preview(store, childId, minutes));
    const button = action(store, `Give ${minutes} min`, 'main', () => {
      const { grants } = giveTime(store.policyOf(childId), store.now(), store.leftSeconds(childId), minutes, newId);
      return store.command([childId], grants.map((grant): ParentCommand => ({ type: 'grant', grant })), `${name} has ${sayDuration(minutes)} more play today`);
    }, close);
    return [
      choose('How long', [10, 15, 30, 45, 60].map((m) => ({ label: sayDuration(m), value: m })), minutes, (m) => {
        minutes = m;
        words.textContent = preview(store, childId, m);
        button.textContent = `Give ${sayDuration(m)}`;
      }),
      words, button,
    ];
  });
}

export const approveTime = (store: Store, { childId, request }: Request, minutes: number, note: string | null): Promise<boolean> => {
  const { grants } = giveTime(store.policyOf(childId), store.now(), store.leftSeconds(childId), minutes, newId);
  return store.decide({ requestId: request.id, outcome: 'approved', note, grants, addRule: null }, `${store.childOf(childId).name} has ${sayDuration(minutes)} more play today`);
};

export function requestSheet(store: Store, asked: Request): void {
  const { childId, request } = asked;
  const { name } = store.childOf(childId);
  const refuse = (note: HTMLInputElement, close: () => void): HTMLElement => action(store, 'Not this time', 'quiet', () =>
    store.decide({ requestId: request.id, outcome: 'declined', note: noteOf(note), grants: [], addRule: null }, `Told ${name} not this time`), close);
  const why = h('blockquote', {}, request.reason ? `"${request.reason}"` : 'No reason given');

  if (request.kind === 'time') {
    openSheet(`${name} asks for ${sayDuration(request.minutes)}`, (close) => {
      let minutes = request.minutes;
      const note = noteBox();
      const words = h('p', { class: 'outcome', 'aria-live': 'polite' }, preview(store, childId, minutes));
      const yes = action(store, `Yes, ${sayDuration(minutes)}`, 'main', () => approveTime(store, asked, minutes, noteOf(note)), close);
      const options = [...new Set([5, 10, 15, 30, request.minutes])].sort((a, b) => a - b);
      return [why,
        choose('How long', options.map((m) => ({ label: sayDuration(m), value: m })), minutes, (m) => {
          minutes = m;
          words.textContent = preview(store, childId, m);
          yes.textContent = `Yes, ${sayDuration(m)}`;
        }),
        words, field(`A note for ${name} (optional)`, note), h('div', { class: 'pair' }, refuse(note, close), yes)];
    });
    return;
  }

  const read = readSite(request.url, 'whole');
  openSheet(`${name} asks for a site`, (close) => {
    const note = noteBox();
    const address = h('p', { class: 'address' }, request.url.replace(/^https?:\/\//, ''));
    if (!read.ok) return [address, why, h('p', { class: 'warn' }, read.problem), field(`A note for ${name} (optional)`, note), refuse(note, close)];
    let category: 'homework' | 'leisure' = 'homework';
    let length: 'hour' | 'today' | 'always' = 'today';
    const words = h('p', { class: 'outcome', 'aria-live': 'polite' });
    const tell = (): void => {
      const when = { hour: 'for the next hour', today: 'until midnight', always: 'from now on' }[length];
      words.textContent = `All of ${read.match.domain} opens ${when}. ${category === 'homework' ? 'It never uses play time.' : 'It uses play time, in play hours.'}`;
    };
    tell();
    const yes = action(store, 'Yes, open it', 'main', () => {
      const policy = store.policyOf(childId);
      return store.decide({
        requestId: request.id, outcome: 'approved', note: noteOf(note),
        grants: length === 'always' ? [] : [siteGrant(policy, store.now(), read.match, category, length === 'hour' ? 60 : 'today', newId)],
        addRule: length === 'always' ? { id: newId(), match: read.match, category } : null,
      }, `${read.match.domain} is open for ${name}`);
    }, close);
    return [address, why,
      choose('Count it as', [{ label: 'Homework', value: 'homework' as const }, { label: 'Play', value: 'leisure' as const }], category, (c) => { category = c; tell(); }),
      choose('For how long', [{ label: 'An hour', value: 'hour' as const }, { label: 'Today', value: 'today' as const }, { label: 'Always', value: 'always' as const }],
        length, (l) => { length = l; tell(); }),
      words, field(`A note for ${name} (optional)`, note), h('div', { class: 'pair' }, refuse(note, close), yes)];
  });
}

// ---------- Pause ----------

export function pauseSheet(store: Store, childIds: string[]): void {
  const who = childIds.map((id) => store.childOf(id).name).join(' and ');
  openSheet(`Pause ${who}`, (close) => {
    let minutes: number | null = 30;
    const note = noteBox();
    note.placeholder = 'Dinner is ready';
    const quiet = childIds.filter((id) => store.childOf(id).devices.every(store.isSilent)).map((id) => store.childOf(id).name);
    return [
      choose<number | null>('For how long', [{ label: '15 min', value: 15 }, { label: '30 min', value: 30 }, { label: '1 hr', value: 60 }, { label: 'Until I resume', value: null }],
        minutes, (m) => { minutes = m; }),
      field('Say why, on their screen (optional)', note),
      h('p', { class: 'outcome' }, 'Everything stops, homework too. Help sites such as Childline stay open.'),
      quiet.length ? h('p', { class: 'warn' }, icon('alert'), `${quiet.join(' and ')}'s laptop is not answering, so it may not stop.`) : null,
      action(store, 'Pause now', 'main', () => store.command(childIds, [{
        type: 'lock', note: noteOf(note), until: minutes === null ? null : toInstant(Date.parse(store.now()) + minutes * 60_000),
      }], `Pause sent to ${who}`), close),
    ];
  });
}

// ---------- Hours, without dragging ----------

export function hoursSheet(store: Store, childId: string, title: string): void {
  const plan = structuredClone(store.planOnScreen(childId));
  openSheet(title, (close) => {
    const problem = h('p', { class: 'warn', role: 'alert', hidden: true });
    const lists = h('div', { class: 'hours' });
    const minutes = h('input', { type: 'number', min: 0, max: 1440, step: 5, inputmode: 'numeric', value: plan.leisureMinutes });
    const draw = (focus?: string): void => {
      lists.replaceChildren(list('leisureWindows', 'Play hours'), list('homeworkWindows', 'Homework hours'));
      if (focus) lists.querySelector<HTMLElement>(focus)?.focus();
    };
    const list = (kind: WindowKind, name: string): HTMLElement => h('fieldset', {}, h('legend', {}, name),
      ...plan[kind].map((w, i) => h('div', { class: 'hours-row' },
        clockSelect(`${name} start`, w.from, false, (v) => { w.from = v; }), h('span', {}, 'to'), clockSelect(`${name} end`, w.to, true, (v) => { w.to = v; }),
        h('button', { class: 'round', 'aria-label': `Remove ${name.toLowerCase()} ${w.from} to ${w.to}`, on: { click: () => { plan[kind].splice(i, 1); draw(`.add-${kind}`); } } }, icon('close')))),
      plan[kind].length === 0 ? h('p', { class: 'faint' }, kind === 'leisureWindows' ? 'No play' : 'No homework hours, so homework sites are shut') : null,
      plan[kind].length < 10 ? h('button', { class: `text add-${kind}`, on: { click: () => { plan[kind].push(freeHour(plan, kind)); draw(`.add-${kind}`); } } }, icon('plus'), 'Add hours') : null);
    draw();
    return [
      field(store.view === 'today' ? 'Play today, in minutes' : 'Play each day, in minutes', minutes), lists, problem,
      h('button', { class: 'main', on: { click: () => {
        const amount = Number(minutes.value);
        const trouble = windowProblem(plan.leisureWindows) ?? windowProblem(plan.homeworkWindows) ??
          (minutes.value === '' || !Number.isInteger(amount) || amount < 0 || amount > 1440 ? 'Play time must be a whole number of minutes, up to 1440.' : null);
        problem.hidden = trouble === null;
        problem.textContent = trouble;
        if (trouble !== null) return;
        close();
        store.editPlan(childId, { leisureMinutes: amount, leisureWindows: sortWindows(plan.leisureWindows), homeworkWindows: sortWindows(plan.homeworkWindows) });
      } } }, 'See it on the timeline'),
    ];
  });
}
/** A one-hour gap after the last window, or before the first when the day is full. */
function freeHour(plan: DayPlan, kind: WindowKind): DayPlan[WindowKind][number] {
  const last = Math.max(0, ...plan[kind].map((w) => toMinutes(w.to)));
  const from = last === 0 ? 16 * 60 : Math.min(last + STEP, DAY - 60);
  return { from: toClock(from), to: toClock(from + 60) };
}
function clockSelect(label: string, value: string, end: boolean, onChange: (value: string) => void): HTMLElement {
  const times = new Set([value]);
  for (let m = end ? STEP : 0; m <= (end ? DAY : DAY - STEP); m += STEP) times.add(toClock(m));
  const select = h('select', { 'aria-label': label }, ...[...times].sort().map((t) => h('option', { value: t, selected: t === value }, sayClock(toMinutes(t)))));
  select.addEventListener('change', () => onChange(select.value));
  return select;
}

// ---------- Looking back ----------

const reasons: Record<BlockReason, string> = {
  blocked: 'blocked site', ask: 'needs a yes', 'outside-hours': 'outside hours', 'no-time-left': 'no play left', locked: 'laptop was paused',
};
const words: Record<OpenCategory, string> = { homework: 'Homework', leisure: 'Play', always: 'Always open' };

export function daySheet(store: Store, childId: string): void {
  const { name } = store.childOf(childId);
  const day = store.dayOf(childId);
  const { timeZone, retentionDays } = store.policyOf(childId);
  openSheet(`${name} today`, (close) => {
    if (!day) return [h('p', {}, 'Today could not be loaded.')];
    const total = Math.max(1, day.seconds.homework, day.seconds.leisure, day.seconds.always);
    const mins = (seconds: number): string => sayDuration(Math.round(seconds / 60));
    const at = (instant: string): string => sayClock(minutesInto(instant, timeZone));
    const events = [
      ...day.spans.map((s) => ({ when: s.startedAt, node: h('li', {}, h('time', {}, at(s.startedAt)),
        h('div', {}, h('b', {}, s.tab.title), h('small', {}, h('i', { class: 'swatch ' + s.category }), `${words[s.category]}, ${mins(s.activeSeconds)}, ${new URL(s.tab.url).hostname.replace(/^www\./, '')}`))) })),
      ...day.blocked.map((b) => ({ when: b.at, node: h('li', {}, h('time', {}, at(b.at)),
        h('div', {}, h('b', {}, b.tab.title), h('small', {}, icon('stop'), `Stopped: ${reasons[b.reason]}`),
          b.reason === 'ask' && !openNow(store, childId, b.tab.url)
            ? h('button', { class: 'text', on: { click: () => { close(); siteSheet(store, b.tab.url, childId); } } }, icon('homework'), 'Make this homework') : null)) })),
    ].sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
    return [
      h('dl', { class: 'totals' }, ...(['homework', 'leisure', 'always'] as const).map((c) => h('div', {},
        h('dt', {}, words[c]), h('dd', {}, mins(day.seconds[c])), h('i', { class: 'bar ' + c, style: `width:${(day.seconds[c] / total) * 100}%` })))),
      events.length ? h('ol', { class: 'events' }, ...events.map((e) => e.node)) : h('p', { class: 'faint' }, 'Nothing recorded yet.'),
      h('p', { class: 'faint' }, `${name} can see this list too. It is deleted after ${retentionDays} days. Help sites are never recorded, so a gap means nothing by itself.`),
    ];
  });
}
const openNow = (store: Store, childId: string, url: string): boolean => {
  const policy = store.policyOf(childId);
  const open = (c: Category): boolean => c === 'homework' || c === 'always';
  return policy.rules.some((r) => open(r.category) && siteMatches(r.match, url)) ||
    policy.grants.some((g) => g.kind === 'site' && Date.parse(g.until) > Date.parse(store.now()) && siteMatches(g.match, url));
};

// ---------- Homework sites ----------

export function siteSheet(store: Store, startUrl = '', onlyChild: string | null = null): void {
  openSheet('Homework sites', (close) => {
    let part: 'whole' | 'part' = 'whole';
    let who: string | null = onlyChild;
    const input = h('input', { type: 'text', inputmode: 'url', autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false', value: startUrl.replace(/^https?:\/\//, ''), placeholder: 'example.org' });
    const words = h('div', { class: 'outcome', 'aria-live': 'polite' });
    const partBox = h('div', {});
    const ids = (): string[] => (who === null ? store.children.map((c) => c.childId) : [who]);
    const button = action(store, 'Add homework site', 'main', async () => {
      const read = readSite(input.value, part);
      if (!read.ok) { words.replaceChildren(h('p', {}, read.problem)); input.focus(); return false; }
      const names = ids().map((id) => store.childOf(id).name).join(' and ');
      return store.changePolicy(ids(), (draft) => withRule(draft, read.match, 'homework', newId()), `${saySite(read.match)} is homework for ${names}`);
    }, close);
    const tell = (): void => {
      const whole = readSite(input.value, 'whole');
      const exact = readSite(input.value, 'part');
      const hasPath = exact.ok && exact.match.path !== null;
      if (!hasPath) part = 'whole';
      partBox.replaceChildren(...(hasPath && whole.ok ? [choose('How much of it',
        [{ label: `All of ${whole.match.domain}`, value: 'whole' as const }, { label: 'Only ' + exact.match.path, value: 'part' as const }], part, (p) => { part = p; notes(); })] : []));
      notes();
    };
    const notes = (): void => {
      const read = readSite(input.value, part);
      if (!input.value.trim()) return words.replaceChildren(h('p', {}, 'Homework sites never use play time.'));
      if (!read.ok) return words.replaceChildren(h('p', {}, read.problem));
      const perChild = ids().map((id) => ({ name: store.childOf(id).name, notes: siteNotes(store.policyOf(id), read.match) }));
      const lines = [...new Set(perChild.flatMap(({ name, notes: own }) => own.map((note) =>
        (perChild.every((other) => other.notes.includes(note)) ? note : `${name}: ${note}`))))];
      words.replaceChildren(h('p', {}, `${saySite(read.match)} will never use play time.`), ...lines.map((l) => h('p', {}, l)));
    };
    input.addEventListener('input', tell);
    tell();
    const list = h('ul', { class: 'sites' });
    const drawList = (): void => {
      const sites = new Map<string, { match: { domain: string; path: string | null }; ids: string[] }>();
      for (const { childId } of store.children) for (const r of store.policyOf(childId).rules) {
        if (r.category !== 'homework') continue;
        const known = sites.get(saySite(r.match)) ?? { match: r.match, ids: [] };
        known.ids.push(childId);
        sites.set(saySite(r.match), known);
      }
      list.replaceChildren(...[...sites].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, site]) => h('li', {}, h('div', {}, h('b', {}, name),
        h('small', {}, site.ids.length === store.children.length ? 'Everyone' : site.ids.map((id) => store.childOf(id).name).join(', '))),
        action(store, 'Remove', 'text', async () => {
          await store.changePolicy(site.ids, (draft) => withoutRule(draft, site.match), `${name} is no longer homework`);
          drawList();
          return false;
        }, close))));
    };
    drawList();
    return [
      field('Web address', input), partBox,
      choose<string | null>('Who for', [{ label: 'All', value: null }, ...store.children.map((c) => ({ label: c.name, value: c.childId }))], who, (w) => { who = w; notes(); }),
      words, button, h('h3', {}, 'Already homework'), list,
    ];
  });
}

/** What the child can do at this moment, in a few words. */
export function sayNow(store: Store, childId: string): string {
  const policy = store.policyOf(childId);
  const until = openUntil(policy, store.today(childId).localDate, store.minute(childId));
  return until === null ? 'play is shut' : `play open to ${sayClock(until)}`;
}
