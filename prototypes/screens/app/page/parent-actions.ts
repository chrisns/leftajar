import type { Day, Flag, Hold, StoredEvent } from '#contract';
import { childOf, type App } from './app.ts';
import { call, newId } from './api.ts';
import { button, h, oops, sheet, toast } from './dom.ts';
import { childFlagWords, dayName, timeOf } from './model.ts';

export type Spot = { childId: string; day: Day; event: StoredEvent };

const field = (label: string, input: HTMLElement): HTMLElement => h('label', { class: 'field' }, h('span', {}, label), input);

export function flagThis(app: App, { childId, day, event }: Spot, after: () => void): void {
  sheet('Flag ' + timeOf(event.minute), (shut) => {
    const send = (reason: string): void => {
      void call('flag', { id: newId(), childId, deviceId: event.deviceId, minute: event.minute, reason }).then((flag) => { day.flags.push(flag); shut(); after(); toast('Flagged. ' + childOf(app, childId).name + ' can see it.'); }, oops);
    };
    const own = h('input', { type: 'text', maxlength: '300', placeholder: 'Something else' });
    return [
      h('p', {}, 'A marker for you both to find it again. ' + childOf(app, childId).name + ' sees it too, with these words.'),
      h('div', { class: 'choices' }, ['Unkind words', 'Talk about this together', 'Ask what this is'].map((r) => button(r, () => send(r)))),
      h('form', { class: 'row', on: { submit: (e) => { e.preventDefault(); if (own.value.trim()) send(own.value.trim()); } } }, own, h('button', {}, 'Flag')),
    ];
  });
}

export function keepThis(app: App, { childId, day, event }: Spot, after: () => void): void {
  const note = h('input', { type: 'text', maxlength: '300', required: true, placeholder: 'Linden wrote this. School told at 17:00.' });
  const review = h('input', { type: 'date', required: true, value: laterDate(app, 14), min: laterDate(app, 1), max: laterDate(app, 90) });
  const name = childOf(app, childId).name;
  sheet('Keep ' + timeOf(event.minute), (shut) => h('form', { on: { submit: (e) => {
    e.preventDefault();
    void call('keep', { id: newId(), childId, deviceId: event.deviceId, minute: event.minute, note: note.value, reviewOn: review.value }).then((hold) => { day.holds.push(hold); shut(); after(); toast('Kept until you look again on ' + dayName(hold.reviewOn) + '.'); }, oops);
  } } },
    h('p', {}, 'Keeps the pictures from ten minutes before to five after. ' + name + ' will see that you kept them, so talk today.'),
    h('p', {}, 'Not for a naked or sexual picture of anyone under 18. For that, go back and press Lock this away.'),
    field('What happened, and who was told. Facts only.', note), field('Look at this again on', review),
    h('div', { class: 'row end' }, button('Cancel', shut, { class: 'quiet' }), h('button', { class: 'main' }, 'Keep'))));
}
const laterDate = (app: App, days: number): string => new Date(Date.parse(app.now()) + days * 86_400_000).toISOString().slice(0, 10);

/** Keep for longer, or let go. The child sees either. */
export function changeKeep(app: App, day: Day, hold: Hold): void {
  const longer = laterDate(app, 28);
  const swap = (now: Hold, words: string): void => { day.holds[day.holds.findIndex((x) => x.id === now.id)] = now; app.render(); toast(words); };
  sheet('Kept until you look again on ' + dayName(hold.reviewOn), (shut) => [
    h('p', {}, day.childName + ' can see what you choose.'),
    h('div', { class: 'choices' },
      button('Keep until ' + dayName(longer), () => void call('renewKeep', { childId: day.childId, holdId: hold.id, reviewOn: longer }).then((x) => { shut(); swap(x, 'Kept for longer.'); }, oops), { disabled: hold.reviewOn >= longer }),
      button('Let them go. They are deleted after ' + day.choices.keepDays + ' days, like any other. Older ones go at once', () => void call('releaseKeep', { childId: day.childId, holdId: hold.id }).then((x) => { shut(); swap(x, 'Let go.'); }, oops))),
    button('Close', shut, { class: 'quiet' }),
  ]);
}

/** Wording follows docs/topics/screens-custody.md, section 6C. */
export function lockThis(app: App, { childId, event }: Spot, after: () => void): void {
  const shown = event.windows.find((w) => w.front && w.shown)?.shown ?? event.windows.find((w) => w.shown)?.shown;
  if (!shown) return;
  sheet('Lock this away', (shut) => [
    h('p', {}, 'Only for a naked or sexual picture of anyone under 18, including one your child took or one made by a computer.'),
    h('p', {}, 'It locks every picture of this page from this sitting. Nobody can open them again here, and it cannot be undone.'),
    h('p', {}, 'From then on that page is never pictured again, so nothing written there later will be seen here.'),
    h('div', { class: 'row end' }, button('Cancel', shut, { class: 'quiet' }), button('Lock it away', () => {
      void call('lockAway', { id: newId(), childId, pictureId: shown.pictureId }).then(async (lock) => {
        shut(); after(); await app.reload();
        whatNext(lock.address, lock.pictures);
      }).catch(oops);
    }, { class: 'danger' })),
  ]);
}
export const whatNext = (address: string, pictures: number): HTMLDialogElement => sheet(pictures + (pictures === 1 ? ' picture' : ' pictures') + ' locked away', (shut) => [
  h('ol', { class: 'numbered' },
    h('li', {}, 'Do not copy it, photograph it or send it to anyone. Do not delete it yet.'),
    h('li', {}, 'Call the police today. 999 if a child is in danger now, otherwise 101. Ask if it should be kept, collected or deleted.'),
    h('li', {}, 'Take the laptop offline and turn it off. Do not reset it.'),
    h('li', {}, 'Tell your child they are not in trouble and that you will help.')),
  h('p', { class: 'soft' }, 'That page is not pictured from now on. If it is a document or chat your child still uses, look at it together.'),
  h('p', { class: 'soft' }, 'If it was on a public website, this is the address for a report to the Internet Watch Foundation. Do not open it again.'),
  h('p', { class: 'address' }, address), button('Done', shut, { class: 'main' }),
]);

/** What a parent reads before the pictures when a child has asked for them. From docs/topics/screens-child.md, section 7. */
export function beforeYouTalk(app: App, childId: string, day: Day, flag: Flag, show: () => void): void {
  if (flag.raisedBy.who !== 'child') return;
  const name = childOf(app, childId).name;
  if (!flag.seen) void call('sawFlag', { childId, flagId: flag.id }).then((seen) => { day.flags[day.flags.indexOf(flag)] = seen; app.household.unopened = app.household.unopened.filter((f) => f.flagId !== flag.id || f.childId !== childId); app.render(); }, oops);
  sheet(name + ': ' + childFlagWords[flag.raisedBy.what].toLowerCase().replace(/^i /, 'I '), (shut) => [
    h('p', {}, h('b', {}, 'Go to ' + name + ' first. '), 'Start with “I am glad you told me.”'),
    h('ul', { class: 'plain' },
      h('li', {}, 'If someone is in danger now, call 999.'),
      h('li', {}, 'Tell the other parent. Agree who talks.'),
      h('li', {}, 'You will see one moment, not what came before it.'),
      h('li', {}, 'Do not write in the document or reply as ' + name + '.'),
      h('li', {}, name + ' keeps the laptop.')),
    h('p', { class: 'soft' }, 'The pictures around it are kept, so there is no rush to look.'),
    h('div', { class: 'row end' }, button('Close', shut, { class: 'quiet' }), button('Show me the pictures', () => { shut(); show(); }, { class: 'main' })),
  ]);
}
