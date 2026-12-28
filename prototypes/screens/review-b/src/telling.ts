// "Someone was horrible to me". Words from docs/topics/screens-child.md, section 9. Nothing is sent or stored before "Yes, tell them".
import { minuteOf, type CaptureEvent, type Flag } from '#contract';
import { childOf, type App } from './app.ts';
import { call, newId } from './api.ts';
import { button, h, sheet } from './dom.ts';
import { childFlagWords, timeOf } from './model.ts';
import { screenOf } from './screen.ts';

type What = keyof typeof childFlagWords;
const youngWords: Partial<Record<What, string>> = { 'someone-was-horrible': 'Someone was mean', 'saw-something-upsetting': 'I saw a scary thing', 'something-else': 'Something else' };
const danger = (): HTMLElement => h('p', { class: 'soft' }, 'In danger now? Call 999.');

export function startTelling(app: App, picked: CaptureEvent | null): void {
  const { me: who, grown } = app.household;
  if (who.role !== 'child') throw new Error('Only the child can tell');
  const young = childOf(app, who.childId).reader === 'younger';
  const kinds = young ? youngWords : childFlagWords;
  sheet('What happened?', (shut) => [
    h('div', { class: 'choices' }, (Object.keys(kinds) as What[]).map((what) => button(kinds[what]!, () => { shut(); picked || young ? ask(app, what, picked) : pick(app, what); }))),
    danger(), h('p', { class: 'soft' }, 'Nothing is sent yet. ' + (picked ? 'The picture from ' + timeOf(picked.minute) + ' goes with it.' : '') + (young ? ' ' + grown + ' will help.' : '')),
  ], { class: 'child' });
}

function pick(app: App, what: What): void {
  const childId = app.household.me.role === 'child' ? app.household.me.childId : '';
  const recent = app.days.get(childId)!.events.filter((e) => e.pictures.length > 0).slice(-12).reverse();
  sheet('Is it in one of these?', (shut) => [
    button('No, or I am not sure', () => { shut(); ask(app, what, null); }, { class: 'main' }),
    h('div', { class: 'grid' }, recent.map((e) => h('button', { type: 'button', class: 'tile', on: { click: () => { shut(); ask(app, what, e); } } },
      h('span', { class: 'shots' }, screenOf(app, childId, e, { lazy: true })), h('span', { class: 'cap' }, h('b', {}, timeOf(e.minute)))))),
  ], { class: 'child' });
}

function ask(app: App, what: What, picked: CaptureEvent | null): void {
  const { grown } = app.household;
  sheet('Shall we tell ' + grown + '?', (shut) => [
    h('p', {}, 'They will see this. They will look at your pictures from around then.'),
    h('div', { class: 'choices' },
      button('Yes, tell them', () => { shut(); void send(app, what, picked, newId()); }, { class: 'main' }),
      button('Not now', shut), button('I want to tell someone else', () => { shut(); someoneElse(); })),
    danger(),
  ], { class: 'child' });
}

export const someoneElse = (): HTMLDialogElement => sheet('You can tell someone else', (shut) => [
  h('p', {}, 'Tell a teacher or a grown-up you trust. Or call Childline on 0800 1111. It is free.'),
  h('a', { class: 'press', href: 'https://www.childline.org.uk/', rel: 'noreferrer', target: '_blank' }, 'Go to Childline'), button('Shut this page', shut), danger(),
], { class: 'child' });

/** Says "We told" only after the home server has answered. The same id is used again, so trying twice tells once. */
async function send(app: App, what: What, picked: CaptureEvent | null, id: string): Promise<void> {
  const { grown } = app.household;
  let flag: Flag;
  try {
    flag = await call('tellParents', { id, minute: minuteOf(app.now()), what, pictureId: picked?.pictures[0]?.id ?? null });
  } catch {
    sheet('That did not send', (shut) => [
      h('p', {}, 'It is not your fault. Go and tell ' + grown + ' yourself.'),
      button('Try again', () => { shut(); void send(app, what, picked, id); }, { class: 'main' }), button('OK', shut),
    ], { class: 'child' });
    return;
  }
  // The flag belongs to the day of the picture, or to today. The child may be looking at another day.
  const day = app.days.get(flag.childId);
  if (day && (picked ? picked.localDate === day.localDate : flag.minute.startsWith(day.localDate))) day.flags.push(flag);
  app.render();
  sheet('We told ' + grown, (shut) => [
    h('p', {}, what === 'did-something-i-regret' ? 'Telling us was the right thing. We will help you put it right.'
      : what === 'asked-for-photo-or-secret' ? 'You are not in trouble. Do not send anything else.'
      : 'This is not your fault. You do not need to write back.'),
    h('p', {}, h('b', {}, 'Go and find them now.')), button('OK', shut, { class: 'main' }), danger(),
  ], { class: 'child' });
}
