import { localNow, weekdays, type DayPlan, type Policy, type PolicyDraft, type Weekday, type Window } from '@prototype/contract';
import type { App } from './app.ts';
import { explain, h } from './dom.ts';
import { ChangedElsewhere, editPolicy, setWeek } from './edits.ts';
import { allDay, planProblem, planWord } from './plan.ts';
import { dayName, iso } from './time.ts';

const dayWords: Record<Weekday, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
const valueOf = (event: Event): string => (event.target as HTMLInputElement | HTMLSelectElement).value;

export function weekPage(app: App, start: Policy): HTMLElement[] {
  let seen = start;
  let next: Pick<PolicyDraft, 'plans' | 'week'> = structuredClone({ plans: start.plans, week: start.week });
  const root = h('div', {});
  const today = localNow(iso(app.now()), start.timeZone);
  const special = start.calendar.find((e) => e.from <= today.localDate && today.localDate <= e.to);
  const inUse = special?.plan ?? start.week[today.weekday];
  const problem = h('p', { class: 'problem', role: 'alert', hidden: true });
  const save = h('button', { class: 'primary', type: 'submit', disabled: true }, 'Save changes');

  const changed = (): void => {
    save.disabled = JSON.stringify(next) === JSON.stringify({ plans: seen.plans, week: seen.week });
    problem.hidden = true;
    save.parentElement?.classList.toggle('waiting', !save.disabled);
  };

  function windowsField(title: string, windows: Window[], extra: Window): HTMLElement {
    const box = h('div', { class: 'hours', role: 'group', 'aria-label': title });
    const fill = (): void => {
      const rows = windows.map((w, i) => h('div', { class: 'row' },
        h('input', { type: 'time', 'aria-label': title + ' start', value: w.from, oninput: (e) => { w.from = valueOf(e); changed(); } }), 'to',
        h('input', { type: 'time', 'aria-label': title + ' end', value: w.to === '24:00' ? '00:00' : w.to, oninput: (e) => { w.to = valueOf(e) === '00:00' ? '24:00' : valueOf(e); changed(); } }),
        h('button', { type: 'button', class: 'plain', 'aria-label': `Remove ${title.toLowerCase()}, line ${i + 1}`, onclick: () => { windows.splice(i, 1); fill(); changed(); } }, '×')));
      box.replaceChildren(h('p', { class: 'label' }, title), ...rows,
        h('button', { type: 'button', class: 'link', hidden: windows.length >= 10, onclick: () => { windows.push({ ...extra }); fill(); changed(); } }, windows.length ? 'Add more hours' : 'Add hours'));
    };
    fill();
    return box;
  }
  function homeworkField(plan: DayPlan): HTMLElement {
    const box = h('div', {});
    const fill = (): void => {
      const any = allDay(plan.homeworkWindows);
      const flip = (): void => {
        plan.homeworkWindows = [any ? { from: '07:00', to: '19:00' } : { from: '00:00', to: '24:00' }];
        fill();
        box.querySelector('input')?.focus();
        changed();
      };
      box.replaceChildren(h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: any, onchange: flip }), h('span', {}, 'Homework at any time')),
        ...(any ? [] : [windowsField('Homework hours', plan.homeworkWindows, { from: '07:00', to: '19:00' })]));
    };
    fill();
    return box;
  }
  function planFields(name: string): HTMLElement | null {
    const plan = next.plans[name];
    if (!plan) return null;
    const minutes = h('input', { type: 'number', id: 'minutes-' + name, min: 0, max: 1440, inputmode: 'numeric', value: plan.leisureMinutes, oninput: () => { plan.leisureMinutes = minutes.valueAsNumber; changed(); } });
    const step = (by: number) => (): void => {
      plan.leisureMinutes = Math.min(1440, Math.max(0, (plan.leisureMinutes || 0) + by));
      minutes.value = String(plan.leisureMinutes);
      changed();
    };
    return h('fieldset', { class: 'plan', id: 'plan-' + name }, h('legend', {}, planWord(name)),
      name === inUse ? h('p', { class: 'quiet' }, 'In use today, so changes apply straight away.') : null,
      h('label', { for: 'minutes-' + name }, 'Play time in minutes'),
      h('div', { class: 'stepper' }, h('button', { type: 'button', 'aria-label': '5 minutes less', onclick: step(-5) }, '−'), minutes,
        h('button', { type: 'button', 'aria-label': '5 minutes more', onclick: step(5) }, '+')),
      windowsField('Play hours', plan.leisureWindows, { from: '16:00', to: '18:00' }), homeworkField(plan));
  }
  function draw(): void {
    const names = Object.keys(next.plans);
    const weekly = new Set(Object.values(next.week));
    const others = names.filter((name) => !weekly.has(name));
    root.replaceChildren(h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); void submit(); } },
      names.filter((name) => weekly.has(name)).map(planFields),
      others.length ? h('details', { class: 'others' }, h('summary', {}, 'Holidays and other days'), others.map(planFields)) : null,
      h('fieldset', { class: 'plan' }, h('legend', {}, 'Which days'), h('div', {}, weekdays.map((day) => h('div', { class: 'day' },
        h('label', { for: 'day-' + day }, dayWords[day]),
        h('select', { id: 'day-' + day, onchange: (e) => { next.week[day] = valueOf(e); changed(); } },
          names.map((name) => h('option', { value: name, selected: next.week[day] === name }, planWord(name)))))))),
      h('div', { class: 'save' }, problem, save)));
    changed();
  }
  async function submit(): Promise<void> {
    const wrong = Object.entries(next.plans).map(([name, plan]) => planProblem(name, plan)).find((p) => p !== null);
    problem.hidden = !wrong;
    problem.textContent = wrong ?? '';
    if (wrong) return;
    save.disabled = true;
    try {
      seen = await editPolicy(app.call, seen.childId, setWeek(seen, structuredClone(next)));
      changed();
      app.say(seen.childName + '’s week is saved.');
      document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    } catch (error) {
      save.disabled = false;
      problem.hidden = false;
      problem.textContent = error instanceof ChangedElsewhere ? error.message + ' Go back to today, then open this page again to see their version.' : explain(error);
    }
  }
  draw();
  return [
    h('nav', {}, h('a', { href: '#' }, '← Back to today')),
    h('header', { class: 'top' }, h('h1', { tabindex: -1 }, start.childName + '’s week'),
      special ? h('p', { class: 'stale' }, `${special.label}: the “${planWord(special.plan)}” plan is in use until the end of ${dayName(special.to)}. Changes to the week start after that.`)
        : h('p', {}, 'Unused play time does not carry over.')), root,
  ];
}
