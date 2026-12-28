import { ApiError, localNow, type Call, type Policy } from '@prototype/contract';
import { Clash, createActions, Problem } from './actions.ts';
import { home } from './home.ts';
import { html, show } from './html.ts';
import { childNow, pauseEnd } from './model.ts';
import { isOneDay, planInScope, planNameOn, type Scope } from './plan.ts';
import { sheetView } from './sheets.ts';
import { homeworkWarning, readTypedSite, siteName, startsWithPart } from './sites.ts';
import type { AnswerSheet, DaySheet, Sheet, SitesSheet, State, Weekday, WeekSheet } from './state.ts';
import { addDays, iso } from './time.ts';

const refreshMs = 5000;
const isRead = new Set<string>(['overview', 'getPolicy', 'day']);
/** After this long without news, a version number is not enough to say that nothing changed. */
const staleMs = 30_000;
/** Long enough to see that what was under your thumb has moved. */
const settleMs = 400;

/** Draws the parent page and keeps it current. The caller supplies a signed-in client. */
export function startParentApp(options: { root: HTMLElement; call: Call; banner?: string; onSignedOut?: () => void; onSignOut?: () => void }): { refresh: () => Promise<void>; stop: () => void } {
  const { root } = options;
  // A server that takes the call and never answers would otherwise stop the page for good, with nothing said.
  const call = ((name, input, signal) => options.call(name, input, signal ?? AbortSignal.timeout(isRead.has(name) ? 10_000 : 15_000))) as Call;
  root.innerHTML = '<div data-part="banner"></div><div data-part="home"></div><div class="notice" role="status" aria-live="polite"></div><dialog aria-labelledby="sheet-title"></dialog>';
  const [bannerEl, homeEl, noticeEl, dialog] = [...root.children] as [HTMLElement, HTMLElement, HTMLElement, HTMLDialogElement];
  if (options.banner) show(bannerEl, html`<p class="banner">${options.banner}</p>`);

  const state: State = {
    overview: null, policies: new Map(), days: new Map(), now: iso(Date.now()), outOfTouch: null,
    answering: null, sheet: null, notice: null, canSignOut: options.onSignOut !== undefined,
  };
  const listening = new AbortController();
  const { signal } = listening;
  let heardAt = 0;
  let round = 0;
  let stopped = false;
  let shiftedAt = -Infinity;
  let layout = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;

  // ---------- Drawing ----------

  /** Never throws: the next look, and every button, depends on this one finishing. */
  function draw(): void {
    try { paint(); } catch (error) {
      console.error(error);
      show(noticeEl, html`<p class="bad">Part of this page could not be shown. What you see may be out of date.</p>`);
    }
  }
  function paint(): void {
    if (state.overview) state.now = iso(Date.parse(state.overview.serverTime) + performance.now() - heardAt);
    show(homeEl, home(state));
    // A new question pushes everything down. A tap already on its way must not land on whatever took its place.
    const now = [...homeEl.querySelectorAll<HTMLElement>('.request, .lost, .pair')].map((el) => (el.dataset['key'] ?? '') + '@' + el.offsetTop).join();
    if (now !== layout) { if (layout && !dialog.open) shiftedAt = performance.now(); layout = now; }
    show(noticeEl, state.notice ? html`<p class="${state.notice.bad ? 'bad' : ''}">${state.notice.text}</p>` : html``);
    // The side matters: Juniper's sheet opens on Juniper's side of a wide screen.
    const index = state.sheet && 'childId' in state.sheet ? state.overview?.children.findIndex((c) => c.childId === (state.sheet as { childId: string }).childId) : 1;
    dialog.className = index === 0 ? 'from-left' : 'from-right';
    show(dialog, sheetView(state));
    if (state.sheet && !dialog.open) dialog.showModal();
    if (!state.sheet && dialog.open) dialog.close();
  }
  function tell(text: string, bad = false): void {
    state.notice = { text, bad };
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { state.notice = null; draw(); }, bad ? 15_000 : 7000);
  }
  function pauseOn(childId: string) {
    const child = state.overview!.children.find((c) => c.childId === childId)!;
    return childNow(child, state.policies.get(childId)!, state.now).pause;
  }
  function isPaused(childId: string): boolean {
    const pause = pauseOn(childId);
    return pause !== null && pause.doing !== 'unpausing';
  }
  function open(sheet: Sheet): void { state.sheet = sheet; state.notice = null; draw(); }
  function close(): void {
    state.sheet = null;
    draw();
    // An answered request takes its button away, and focus would fall to the top of the document.
    if (document.activeElement === document.body) root.querySelector('h1')?.focus();
  }

  // ---------- Keeping current ----------

  async function refresh(): Promise<void> {
    const mine = ++round;
    // A server put back from a backup uses the same version numbers again.
    const inTouch = state.outOfTouch === null && performance.now() - heardAt < staleMs;
    try {
      const overview = await call('overview', {});
      const loaded = await Promise.all(overview.children.map(async (c) => {
        const held = state.policies.get(c.childId);
        return {
          id: c.childId,
          policy: inTouch && held?.version === c.policyVersion ? held : await call('getPolicy', { childId: c.childId }),
          day: await call('day', { childId: c.childId, localDate: c.leisureToday.localDate }),
        };
      }));
      if (mine !== round) return;
      heardAt = performance.now();
      state.overview = overview;
      state.outOfTouch = null;
      for (const { id, policy, day } of loaded) { state.policies.set(id, policy); state.days.set(id, day); }
    } catch (error) {
      if (mine !== round) return;
      if (error instanceof ApiError && error.code === 'unauthorised' && options.onSignedOut) { stop(); options.onSignedOut(); return; }
      console.error(error);
      state.outOfTouch ??= state.overview?.serverTime ?? state.now;
    }
    draw();
  }
  async function loop(): Promise<void> {
    if (!document.hidden) await refresh();
    if (!stopped) timer = setTimeout(() => void loop(), refreshMs);
  }
  const onVisible = (): void => { if (!document.hidden) void refresh(); };

  // ---------- Sending ----------

  const actions = createActions({
    call, now: () => state.now, policy: (childId) => state.policies.get(childId)!,
    leftSeconds: (childId) => {
      const child = state.overview!.children.find((c) => c.childId === childId)!;
      return child.leisureAllowanceSeconds - child.leisureToday.seconds;
    },
    pausedUntil: (childId) => pauseEnd(pauseOn(childId)),
  });
  const explain = (error: unknown): string =>
    error instanceof ApiError && error.code !== 'internal' ? error.message + '.' : 'No answer from the home server. Press the button again: the same thing cannot count twice.';

  /** Keeps the sheet and everything typed in it if sending fails. */
  async function submit(sheet: Sheet, work: () => Promise<string | null>): Promise<void> {
    if (sheet.busy) return;
    sheet.busy = true;
    sheet.error = null;
    draw();
    try {
      const done = await work();
      await refresh(); // first, so whatever is opened next starts from what was just saved
      sheet.busy = false;
      if (done !== null) { tell(done); if (state.sheet === sheet) close(); }
      draw();
      return;
    } catch (error) {
      console.error(error);
      sheet.busy = false;
      if (error instanceof Clash && sheet.kind === 'week') sheet.base = error.fresh;
      sheet.error = error instanceof Problem ? error.message : explain(error);
      if (state.sheet !== sheet) tell(sheet.error, true);
    }
    await refresh();
  }

  function sendAnswer(sheet: AnswerSheet): Promise<string> {
    const { request, childId, url } = sheet;
    const note = sheet.note.trim() || null;
    if (request && sheet.saying === 'no') return actions.refuse(childId, request.id, note);
    if (request?.kind === 'time') return actions.approveTime(ownerOf(sheet), childId, request.id, sheet.minutes, note, sheet.unpause && isPaused(childId));
    const answer = { url: url!, part: sheet.part, category: sheet.category, lasting: sheet.lasting };
    return request ? actions.approveSite(ownerOf(sheet), childId, request.id, answer, note) : actions.allowSite(sheet, childId, answer);
  }
  /** One question has one set of ids, however many times its buttons or its sheet are used. */
  const questions = new Map<string, object>();
  function ownerOf(sheet: AnswerSheet): object {
    const id = sheet.request?.id;
    if (!id) return sheet;
    if (!questions.has(id)) questions.set(id, {});
    return questions.get(id)!;
  }

  async function addSite(sheet: SitesSheet): Promise<null> {
    const typed = readTypedSite(sheet.typed);
    if (!typed.ok) throw new Problem(typed.problem);
    sheet.done = await actions.addHomeworkSite(sheet.childIds, sheet.part && typed.part ? typed.part : typed.whole);
    sheet.typed = '';
    return null;
  }

  async function showDay(sheet: DaySheet, localDate: string): Promise<void> {
    Object.assign(sheet, { localDate, view: null, error: null });
    draw();
    if (localDate === today(sheet.childId)) return;
    try {
      const view = await call('day', { childId: sheet.childId, localDate });
      if (sheet.localDate === localDate) sheet.view = view;
    } catch (error) {
      console.error(error);
      if (sheet.localDate === localDate) sheet.error = explain(error);
    }
    draw();
  }

  async function quickAnswer(id: string, change: Partial<AnswerSheet>): Promise<void> {
    const asked = state.overview?.openRequests.find((r) => r.request.id === id);
    if (!asked || state.answering) return;
    state.answering = id;
    draw();
    try { tell(await sendAnswer({ ...newAnswer(asked.childId, asked.request, null, 'yes'), ...change })); }
    catch (error) { console.error(error); tell(error instanceof Problem ? error.message : explain(error), true); }
    state.answering = null;
    await refresh();
    if (document.activeElement === document.body) root.querySelector('h1')?.focus();
  }

  // ---------- What a tap does ----------

  const fresh = { error: null, busy: false };
  const today = (childId: string): string => localNow(state.now, state.policies.get(childId)!.timeZone).localDate;
  const newAnswer = (childId: string, request: AnswerSheet['request'], url: string | null, saying: 'yes' | 'no'): AnswerSheet => {
    const address = request?.kind === 'site' ? request.url : url;
    const site = address === null ? null : readTypedSite(address);
    const part = site?.ok === true && startsWithPart(state.policies.get(childId)!, site);
    const careful = site?.ok === true && homeworkWarning(part && site.part ? site.part : site.whole) !== null;
    return {
      ...fresh, kind: 'answer', childId, request, url: address, saying, note: '', part, category: 'homework', lasting: careful ? 'hour' : 'today',
      minutes: request?.kind === 'time' ? request.minutes : 0, unpause: true,
    };
  };
  const newSites = (childIds: string[], typed = ''): SitesSheet => ({ ...fresh, kind: 'sites', childIds, typed, part: false, removing: null, done: null });
  const everyone = (): string[] => state.overview!.children.map((c) => c.childId);
  const weekFor = (childId: string, base: Policy, scope: Scope): WeekSheet =>
    ({ ...fresh, kind: 'week', childId, base, scope, plan: structuredClone(planInScope(base, scope)!), movedDays: [] });

  const taps: Record<string, (data: DOMStringMap) => void> = {
    'open-pause-all': () => open({ ...fresh, kind: 'pause', childIds: everyone(), minutes: 30, note: '' }),
    'open-pause': ({ child }) => open({ ...fresh, kind: 'pause', childIds: [child!], minutes: 30, note: '' }),
    'open-time': ({ child }) => open({ ...fresh, kind: 'time', childId: child!, minutes: 15, unpause: true }),
    'open-day': ({ child }) => open({ ...fresh, kind: 'day', childId: child!, localDate: today(child!), view: null }),
    'move-day': ({ days }) => { const sheet = state.sheet; if (sheet?.kind === 'day') void showDay(sheet, addDays(sheet.localDate, Number(days))); },
    'open-week': ({ child }) => {
      const base = state.policies.get(child!)!;
      const localDate = today(child!);
      const name = planNameOn(base, localDate); // the one in force today, which in the holidays is not the school one
      open(weekFor(child!, base, isOneDay(name) ? { kind: 'date', localDate } : { kind: 'plan', name }));
    },
    'open-laptop': ({ child }) => open({ ...fresh, kind: 'laptop', childId: child!, code: null }),
    'open-sites': () => open(newSites(everyone())),
    'open-allow': ({ child, url }) => open(newAnswer(child!, null, url!, 'yes')),
    'open-answer': ({ id, saying }) => {
      const asked = state.overview!.openRequests.find((r) => r.request.id === id);
      if (asked) open(newAnswer(asked.childId, asked.request, null, saying === 'no' ? 'no' : 'yes'));
    },
    'quick-time': ({ id }) => void quickAnswer(id!, { unpause: false }),
    refuse: ({ id }) => void quickAnswer(id!, { saying: 'no' }),
    'sign-out': () => options.onSignOut?.(),
    'quick-site': ({ id, category }) => void quickAnswer(id!, { category: category === 'leisure' ? 'leisure' : 'homework' }),
    unpause: ({ child }) => void actions.unpause(child!)
      .then((said) => tell(said), (error: unknown) => { console.error(error); tell(explain(error), true); })
      .then(refresh),
    close,
    'make-homework': ({ site }) => { if (state.sheet?.kind === 'day') open(newSites([state.sheet.childId], site)); },
    say: ({ text }) => { if (state.sheet?.kind === 'answer') { state.sheet.note = text!; draw(); } },
    'remove-site': ({ site }) => {
      const typed = readTypedSite(site!);
      if (state.sheet?.kind !== 'sites' || !typed.ok) return;
      state.sheet.removing = typed.part ?? typed.whole;
      draw();
    },
    'really-remove': ({ who }) => {
      const sheet = state.sheet;
      if (sheet?.kind !== 'sites' || !sheet.removing) return;
      const match = sheet.removing;
      void submit(sheet, async () => {
        sheet.done = await actions.removeHomeworkSite(who!.split(' '), match);
        sheet.removing = null;
        return null;
      });
    },
    less: () => changePlan((p) => { p.leisureMinutes = Math.max(0, p.leisureMinutes - 15); }),
    more: () => changePlan((p) => { p.leisureMinutes = Math.min(1440, p.leisureMinutes + 15); }),
    'add-window': ({ kind }) => changePlan((p) => { windowsOf(p, kind!).push({ from: '16:00', to: '18:00' }); }),
    'drop-window': ({ kind, index }) => changePlan((p) => { windowsOf(p, kind!).splice(Number(index), 1); }),
  };
  const windowsOf = (plan: WeekSheet['plan'], kind: string): WeekSheet['plan']['leisureWindows'] =>
    (kind === 'leisure' ? plan.leisureWindows : plan.homeworkWindows);
  function changePlan(change: (plan: WeekSheet['plan']) => void): void {
    if (state.sheet?.kind !== 'week') return;
    change(state.sheet.plan);
    draw();
  }

  function changed(input: HTMLInputElement): void {
    const sheet = state.sheet;
    if (!sheet) return;
    const { name, value, checked } = input;
    sheet.error = null;
    if (sheet.kind === 'time') {
      if (name === 'minutes') sheet.minutes = Number(value);
      if (name === 'unpause') sheet.unpause = checked;
    } else if (sheet.kind === 'pause') {
      if (name === 'until') sheet.minutes = value === 'open' ? null : Number(value);
      if (name === 'who') sheet.childIds = pickWho(sheet.childIds, value, checked);
      if (name === 'note') sheet.note = value;
    } else if (sheet.kind === 'answer') {
      if (name === 'saying') sheet.saying = value as AnswerSheet['saying'];
      if (name === 'note') sheet.note = value;
      if (name === 'minutes') sheet.minutes = Number(value);
      if (name === 'category') sheet.category = value as AnswerSheet['category'];
      if (name === 'lasting') sheet.lasting = value as AnswerSheet['lasting'];
      if (name === 'part') sheet.part = value === 'part';
      if (name === 'unpause') sheet.unpause = checked;
    } else if (sheet.kind === 'sites') {
      if (name === 'site') { sheet.typed = value; sheet.done = null; sheet.removing = null; const typed = readTypedSite(value); sheet.part = typed.ok && typed.part !== null; }
      if (name === 'part') sheet.part = value === 'part';
      if (name === 'who') sheet.childIds = pickWho(sheet.childIds, value, checked);
    } else if (sheet.kind === 'week') changedWeek(sheet, name, value, checked);
    draw();
  }
  /** Kept in the page's order, whichever was ticked last. */
  const pickWho = (childIds: string[], id: string, on: boolean): string[] => everyone().filter((c) => (c === id ? on : childIds.includes(c)));
  function changedWeek(sheet: WeekSheet, name: string, value: string, checked: boolean): void {
    if (name === 'scope' || name === 'only-day') {
      const edited = sheet.movedDays.length > 0 || JSON.stringify(sheet.plan) !== JSON.stringify(planInScope(sheet.base, sheet.scope));
      const localDate = today(sheet.childId);
      const scope: Scope = name === 'only-day' ? { kind: 'weekday', day: value as Weekday }
        : value === 'date' ? { kind: 'date', localDate }
        : value === 'weekday' ? { kind: 'weekday', day: localNow(state.now, sheet.base.timeZone).weekday } : { kind: 'plan', name: value.slice(5) };
      if (edited) sheet.error = 'Save this before looking at other days, or close to drop the changes.';
      else state.sheet = weekFor(sheet.childId, sheet.base, scope);
    }
    if (name === 'day') sheet.movedDays = checked ? [...sheet.movedDays, value as Weekday] : sheet.movedDays.filter((d) => d !== value);
    if (name === 'homework-any') sheet.plan.homeworkWindows = value === 'any' ? [{ from: '00:00', to: '24:00' }] : [{ from: '07:00', to: '19:00' }];
    const [kind, end, index] = name.split('-');
    const list = kind === 'leisure' || kind === 'homework' ? windowsOf(sheet.plan, kind) : [];
    const slot = list[Number(index)];
    if (slot && end === 'from') slot.from = value;
    // A clock input cannot say 24:00, and an end at 00:00 can only mean midnight tonight.
    if (slot && end === 'to') slot.to = value === '00:00' ? '24:00' : value;
  }

  root.addEventListener('click', (event) => {
    // detail is 0 for a keyboard press, which goes to what has focus and not to a place on the glass.
    if (event.detail > 0 && !dialog.open && performance.now() - shiftedAt < settleMs) return;
    if (event.target === dialog && state.sheet?.kind !== 'week') { close(); return; }
    const button = (event.target as Element).closest<HTMLElement>('[data-do]');
    if (button) taps[button.dataset['do']!]!(button.dataset);
  }, { signal });
  root.addEventListener('input', (event) => { if (event.target instanceof HTMLInputElement) changed(event.target); }, { signal });
  root.addEventListener('submit', (event) => {
    event.preventDefault();
    const sheet = state.sheet;
    if (sheet?.kind === 'time') void submit(sheet, () => actions.giveTime(sheet, sheet.childId, sheet.minutes, sheet.unpause && isPaused(sheet.childId)));
    if (sheet?.kind === 'laptop') void submit(sheet, async () => { sheet.code = await call('createEnrolmentCode', { childId: sheet.childId }); return null; });
    if (sheet?.kind === 'pause') void submit(sheet, () => actions.pause(sheet.childIds, sheet.minutes, sheet.note.trim() || null, sheet));
    if (sheet?.kind === 'answer') void submit(sheet, () => sendAnswer(sheet));
    if (sheet?.kind === 'week') void submit(sheet, () => actions.setHours(sheet.childId, sheet.base, sheet.scope, sheet.plan, sheet.movedDays));
    if (sheet?.kind === 'sites') void submit(sheet, () => addSite(sheet));
  }, { signal });
  dialog.addEventListener('close', () => { if (state.sheet) close(); });
  document.addEventListener('visibilitychange', onVisible);
  draw();
  void loop();
  function stop(): void {
    round++; // whatever is on its way back is no longer wanted
    stopped = true;
    listening.abort(); // or the next person to sign in on this page would press every button twice
    clearTimeout(timer);
    clearTimeout(noticeTimer);
    document.removeEventListener('visibilitychange', onVisible);
  }
  return { refresh, stop };
}
