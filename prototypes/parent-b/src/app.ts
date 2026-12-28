import { ApiError, localNow, PolicyDraft, type Call, type Grant, type Policy } from '@prototype/contract';
import { home, planLabel } from './home.ts';
import { html, show } from './html.ts';
import { draftOf, timeGrants } from './model.ts';
import { sheetView } from './sheets.ts';
import { homeworkRules, isHelpSite, readTypedSite, siteName, withoutRule, withRule } from './sites.ts';
import type { AnswerSheet, PauseSheet, Sheet, SitesSheet, State, TimeSheet, Weekday, WeekSheet } from './state.ts';
import { endOfDay, iso } from './time.ts';

const refreshMs = 5000;
const hour = 3_600_000;

/** Draws the parent page and keeps it current. The caller supplies a signed-in client: how parents sign in is not designed. */
export function startParentApp(options: { root: HTMLElement; call: Call; banner?: string }): { refresh: () => Promise<void>; stop: () => void } {
  const { root, call } = options;
  root.innerHTML = '<div data-part="banner"></div><div data-part="home"></div><div class="notice" role="status" aria-live="polite"></div><dialog aria-labelledby="sheet-title"></dialog>';
  const [bannerEl, homeEl, noticeEl, dialog] = [...root.children] as [HTMLElement, HTMLElement, HTMLElement, HTMLDialogElement];
  if (options.banner) show(bannerEl, html`<p class="banner">${options.banner}</p>`);

  const state: State = {
    overview: null, policies: new Map(), days: new Map(), now: iso(Date.now()), outOfTouch: null,
    waiting: new Map(), answering: null, sheet: null, notice: null,
  };
  let heardAt = 0;
  let round = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;

  // ---------- Drawing ----------

  function draw(): void {
    if (state.overview) state.now = iso(Date.parse(state.overview.serverTime) + performance.now() - heardAt);
    show(homeEl, home(state));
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
    try {
      const overview = await call('overview', {});
      const loaded = await Promise.all(overview.children.map(async (c) => {
        const held = state.policies.get(c.childId);
        return {
          id: c.childId,
          policy: held?.version === c.policyVersion ? held : await call('getPolicy', { childId: c.childId }),
          day: await call('day', { childId: c.childId, localDate: c.leisureToday.localDate }),
        };
      }));
      if (mine !== round) return;
      heardAt = performance.now();
      state.overview = overview;
      state.outOfTouch = null;
      for (const { id, policy, day } of loaded) { state.policies.set(id, policy); state.days.set(id, day); }
      for (const child of overview.children) {
        const want = state.waiting.get(child.childId);
        if (want && child.devices.every((d) => d.locked === (want === 'pause'))) state.waiting.delete(child.childId);
      }
    } catch (error) {
      if (mine !== round) return;
      console.error(error);
      state.outOfTouch ??= state.overview?.serverTime ?? state.now;
    }
    draw();
  }
  async function loop(): Promise<void> {
    if (!document.hidden) await refresh();
    timer = setTimeout(() => void loop(), refreshMs);
  }
  const onVisible = (): void => { if (!document.hidden) void refresh(); };

  // ---------- Sending ----------

  const nameOf = (childId: string): string => state.policies.get(childId)?.childName ?? 'your child';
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
      sheet.busy = false;
      if (done !== null) { tell(done); if (state.sheet === sheet) close(); }
    } catch (error) {
      console.error(error);
      sheet.busy = false;
      sheet.error = error instanceof Problem ? error.message : explain(error);
      if (state.sheet !== sheet) tell(sheet.error, true);
    }
    await refresh();
  }

  /** Edits the newest policy. If someone saved in between, tries again on theirs unless they touched the same thing. */
  async function editPolicy(childId: string, edit: (draft: PolicyDraft) => PolicyDraft, clash: (fresh: Policy) => string | null = () => null): Promise<void> {
    for (let attempt = 0; ; attempt++) {
      const fresh = await call('getPolicy', { childId });
      const problem = clash(fresh);
      if (problem) throw new Problem(problem);
      try {
        await call('savePolicy', { childId, baseVersion: fresh.version, draft: PolicyDraft.parse(edit(draftOf(fresh))) });
        return;
      } catch (error) {
        if (!(error instanceof ApiError && error.code === 'conflict') || attempt === 2) throw error;
      }
    }
  }

  /** Grants already sent for a sheet, so trying again after a failure repeats the same ids and cannot give time twice. */
  const heldGrants = new WeakMap<object, { minutes: number; grants: Grant[] }>();
  function grantsFor(owner: object, childId: string, minutes: number): Grant[] {
    const held = heldGrants.get(owner);
    if (held?.minutes === minutes) return held.grants;
    const grants = timeGrants(state.policies.get(childId)!, state.now, minutes);
    heldGrants.set(owner, { minutes, grants });
    return grants;
  }

  async function giveTime(sheet: TimeSheet): Promise<string> {
    const { childId, minutes } = sheet;
    const expiresAt = iso(endOfDay(state.now, state.policies.get(childId)!.timeZone));
    for (const grant of grantsFor(sheet, childId, minutes)) {
      await call('sendCommand', { childId, deviceId: null, expiresAt, body: { type: 'grant', grant } });
    }
    const paused = state.waiting.get(childId) === 'pause' || state.overview!.children.find((c) => c.childId === childId)!.devices.some((d) => d.locked);
    if (paused && sheet.unpause) await unlock(childId);
    return `${nameOf(childId)} has ${minutes} more minutes.`;
  }
  async function unlock(childId: string): Promise<void> {
    await call('sendCommand', { childId, deviceId: null, expiresAt: iso(Date.parse(state.now) + 12 * hour), body: { type: 'unlock' } });
    state.waiting.set(childId, 'unpause');
  }
  async function pause(sheet: PauseSheet): Promise<string> {
    if (sheet.childIds.length === 0) throw new Problem('Choose at least one child.');
    const until = sheet.minutes === null ? null : iso(Date.parse(state.now) + sheet.minutes * 60_000);
    const done: string[] = [];
    for (const childId of [...sheet.childIds]) {
      try {
        await call('sendCommand', { childId, deviceId: null, expiresAt: until ?? iso(Date.parse(state.now) + 12 * hour), body: { type: 'lock', until, note: null } });
      } catch (error) {
        if (done.length === 0) throw error;
        throw new Problem(`Pause sent for ${done.join(' and ')}, but not for ${nameOf(childId)}. Try again.`);
      }
      state.waiting.set(childId, 'pause');
      done.push(nameOf(childId));
      sheet.childIds = sheet.childIds.filter((id) => id !== childId);
    }
    return `Pause sent to ${done.join(' and ')}.`;
  }

  async function sendAnswer(sheet: AnswerSheet): Promise<string> {
    const { request, childId } = sheet;
    const base = { requestId: request.id, note: sheet.note.trim() || null };
    if (sheet.saying === 'no') {
      await call('decide', { ...base, outcome: 'declined', grants: [], addRule: null });
      return `Told ${nameOf(childId)} not this time.`;
    }
    if (request.kind === 'time') {
      await call('decide', { ...base, outcome: 'approved', grants: grantsFor(sheet, childId, sheet.minutes), addRule: null });
      return `${nameOf(childId)} has ${sheet.minutes} more minutes.`;
    }
    const site = readTypedSite(request.url);
    if (!site.ok) throw new Problem(site.problem);
    const match = sheet.part && site.part ? site.part : site.whole;
    const { category, lasting } = sheet;
    const id = crypto.randomUUID();
    if (lasting === 'always') await call('decide', { ...base, outcome: 'approved', grants: [], addRule: { id, match, category } });
    else {
      const until = lasting === 'hour' ? Date.parse(state.now) + hour : endOfDay(state.now, state.policies.get(childId)!.timeZone);
      await call('decide', { ...base, outcome: 'approved', addRule: null, grants: [{ id, issuedAt: state.now, kind: 'site', match, category, from: state.now, until: iso(until) }] });
    }
    return `${siteName(match)} is allowed for ${nameOf(childId)}${{ hour: ' for an hour', today: ' today', always: ' from now on' }[lasting]}.`;
  }

  async function saveWeek(sheet: WeekSheet): Promise<string> {
    const { childId, planName, plan, movedDays } = sheet;
    for (const w of [...plan.leisureWindows, ...plan.homeworkWindows]) {
      if (!w.from || !w.to) throw new Problem('Fill in both times for each set of hours.');
      if (w.from >= w.to) throw new Problem(`${w.from} to ${w.to} ends before it starts. For overnight hours, add one up to 00:00 and one from 00:00.`);
    }
    const days = Object.fromEntries(movedDays.map((d) => [d, planName]));
    const relevant = (p: Policy): string => JSON.stringify([p.plans[planName], movedDays.map((d) => p.week[d])]);
    await editPolicy(childId, (draft) => ({ ...draft, plans: { ...draft.plans, [planName]: plan }, week: { ...draft.week, ...days } }), (fresh) => {
      if (relevant(fresh) === relevant(sheet.base)) return null;
      const theirs = fresh.plans[planName];
      sheet.base = fresh;
      return `Someone else changed this plan while you were editing${theirs ? `, to ${theirs.leisureMinutes} min of leisure` : ''}. Save again to replace theirs with yours.`;
    });
    return `${nameOf(childId)}'s ${planLabel(planName).toLowerCase()} plan is saved.`;
  }

  async function addSite(sheet: SitesSheet): Promise<null> {
    const typed = readTypedSite(sheet.typed);
    if (!typed.ok) throw new Problem(typed.problem);
    const match = sheet.part && typed.part ? typed.part : typed.whole;
    const childIds = sheet.both ? state.overview!.children.map((c) => c.childId) : [sheet.childId];
    if (childIds.some((id) => isHelpSite(state.policies.get(id)!, match))) throw new Problem('Help sites are always open and never recorded. There is nothing to add.');
    const done: string[] = [];
    for (const childId of childIds) {
      try { await editPolicy(childId, (draft) => withRule(draft, { id: crypto.randomUUID(), match, category: 'homework' })); }
      catch (error) {
        if (done.length === 0) throw error;
        throw new Problem(`Added for ${done.join(' and ')}, but not for ${nameOf(childId)}. Try again.`);
      }
      done.push(nameOf(childId));
    }
    sheet.done = `${siteName(match)} now counts as homework for ${done.join(' and ')}.`;
    sheet.typed = '';
    return null;
  }

  async function quickAnswer(id: string, change: Partial<AnswerSheet>): Promise<void> {
    const asked = state.overview?.openRequests.find((r) => r.request.id === id);
    if (!asked || state.answering) return;
    state.answering = id;
    draw();
    try { tell(await sendAnswer({ ...newAnswer(asked.childId, asked.request, 'yes'), ...change })); }
    catch (error) { console.error(error); tell(error instanceof Problem ? error.message : explain(error), true); }
    state.answering = null;
    await refresh();
    if (document.activeElement === document.body) root.querySelector('h1')?.focus();
  }

  // ---------- What a tap does ----------

  const fresh = { error: null, busy: false };
  const newAnswer = (childId: string, request: AnswerSheet['request'], saying: 'yes' | 'no'): AnswerSheet => ({
    ...fresh, kind: 'answer', childId, request, saying, note: '', part: false, category: 'homework', lasting: 'today',
    minutes: request.kind === 'time' ? request.minutes : 0,
  });
  const newSites = (childId: string, typed = ''): SitesSheet =>
    ({ ...fresh, kind: 'sites', childId, typed, part: typed.includes('/'), both: false, removing: null, done: null });
  const weekFor = (childId: string, base: Policy, planName: string): WeekSheet =>
    ({ ...fresh, kind: 'week', childId, base, planName, plan: structuredClone(base.plans[planName]!), movedDays: [] });

  const taps: Record<string, (data: DOMStringMap) => void> = {
    'open-pause-all': () => open({ ...fresh, kind: 'pause', childIds: state.overview!.children.map((c) => c.childId), minutes: null }),
    'open-pause': ({ child }) => open({ ...fresh, kind: 'pause', childIds: [child!], minutes: null }),
    'open-time': ({ child }) => open({ ...fresh, kind: 'time', childId: child!, minutes: 15, unpause: true }),
    'open-day': ({ child }) => open({ ...fresh, kind: 'day', childId: child! }),
    'open-week': ({ child }) => {
      const base = state.policies.get(child!)!;
      open(weekFor(child!, base, base.week.mon));
    },
    'open-sites': ({ child }) => open(newSites(child!)),
    'open-answer': ({ id, saying }) => {
      const asked = state.overview!.openRequests.find((r) => r.request.id === id);
      if (asked) open(newAnswer(asked.childId, asked.request, saying === 'no' ? 'no' : 'yes'));
    },
    'quick-time': ({ id }) => void quickAnswer(id!, {}),
    'quick-site': ({ id, category }) => void quickAnswer(id!, { category: category === 'leisure' ? 'leisure' : 'homework' }),
    unpause: ({ child }) => void unlock(child!)
      .then(() => tell(`Unpause sent to ${nameOf(child!)}.`), (error: unknown) => { console.error(error); tell(explain(error), true); })
      .then(refresh),
    close,
    'make-homework': ({ site }) => { if (state.sheet?.kind === 'day') open(newSites(state.sheet.childId, site)); },
    'remove-site': ({ id }) => {
      const sheet = state.sheet;
      if (sheet?.kind !== 'sites') return;
      if (sheet.removing !== id) { sheet.removing = id!; draw(); return; }
      const rule = homeworkRules(state.policies.get(sheet.childId)!).find((r) => r.id === id);
      void submit(sheet, async () => {
        await editPolicy(sheet.childId, (draft) => withoutRule(draft, id!));
        sheet.removing = null;
        sheet.done = rule ? `${siteName(rule.match)} no longer counts as homework for ${nameOf(sheet.childId)}.` : null;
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
      if (name === 'who') sheet.childIds = checked ? [...sheet.childIds, value] : sheet.childIds.filter((id) => id !== value);
    } else if (sheet.kind === 'answer') {
      if (name === 'saying') sheet.saying = value as AnswerSheet['saying'];
      if (name === 'note') sheet.note = value;
      if (name === 'minutes') sheet.minutes = Number(value);
      if (name === 'category') sheet.category = value as AnswerSheet['category'];
      if (name === 'lasting') sheet.lasting = value as AnswerSheet['lasting'];
      if (name === 'part') sheet.part = value === 'part';
    } else if (sheet.kind === 'sites') {
      if (name === 'site') { sheet.typed = value; sheet.done = null; const typed = readTypedSite(value); sheet.part = typed.ok && typed.part !== null; }
      if (name === 'part') sheet.part = value === 'part';
      if (name === 'both') sheet.both = checked;
    } else if (sheet.kind === 'week') changedWeek(sheet, name, value, checked);
    draw();
  }
  function changedWeek(sheet: WeekSheet, name: string, value: string, checked: boolean): void {
    if (name === 'plan') {
      const edited = sheet.movedDays.length > 0 || JSON.stringify(sheet.plan) !== JSON.stringify(sheet.base.plans[sheet.planName]);
      if (edited) sheet.error = 'Save this plan before looking at another, or close to drop the changes.';
      else state.sheet = weekFor(sheet.childId, sheet.base, value);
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
    if (event.target === dialog && state.sheet?.kind !== 'week') { close(); return; }
    const button = (event.target as Element).closest<HTMLElement>('[data-do]');
    if (button) taps[button.dataset['do']!]!(button.dataset);
  });
  root.addEventListener('input', (event) => { if (event.target instanceof HTMLInputElement) changed(event.target); });
  root.addEventListener('submit', (event) => {
    event.preventDefault();
    const sheet = state.sheet;
    if (sheet?.kind === 'time') void submit(sheet, () => giveTime(sheet));
    if (sheet?.kind === 'pause') void submit(sheet, () => pause(sheet));
    if (sheet?.kind === 'answer') void submit(sheet, () => sendAnswer(sheet));
    if (sheet?.kind === 'week') void submit(sheet, () => saveWeek(sheet));
    if (sheet?.kind === 'sites') void submit(sheet, () => addSite(sheet));
  });
  dialog.addEventListener('close', () => { if (state.sheet) close(); });
  document.addEventListener('visibilitychange', onVisible);
  draw();
  void loop();
  return { refresh, stop: () => { clearTimeout(timer); clearTimeout(noticeTimer); document.removeEventListener('visibilitychange', onVisible); } };
}

/** Words written for the parent, as opposed to a fault. */
class Problem extends Error {}
