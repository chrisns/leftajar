// The practice page. The only data here is invented, and the server is a stand-in inside the page.
import { day as answeredDay, pictureNameOf } from '#fixtures';
import { drawingBytes } from '../practice/drawings.ts';
import { fixturePractice, practiceServer } from '../practice/server.ts';
import { practiceDays, wholeScreenDays } from '../practice/days.ts';
import { App } from './app.ts';
import { button, h, redraw } from './dom.ts';
import { page } from './home.ts';
import { momentView } from './moment.ts';

const choice = new URLSearchParams(location.search);
const scene = choice.get('scene') ?? 'evening';
const days = scene === 'evening' || scene === 'late' ? practiceDays() : scene === 'whole-screen' ? wholeScreenDays() : scene === 'answered' ? [fixturePractice(answeredDay, pictureNameOf)] : null;
if (!days) throw new Error('No such scene: ' + scene);
const server = practiceServer(drawingBytes, days, choice.get('as') ?? (scene === 'answered' ? 'Mal' : 'Jo'));
if (scene === 'late') server.playHasClosed = true;
const failing = choice.get('fail');
if (failing) server.failWrites = (route) => route === failing;

const app = new App(server.api, server.household);
const root = document.querySelector<HTMLElement>('#page')!;
const moment = document.querySelector<HTMLDialogElement>('#moment')!;
const notes = document.querySelector<HTMLElement>('#note')!;

let fading: number | undefined;
app.draw = () => {
  redraw(root, [
    h('div', { class: 'practice' }, h('span', {}, 'Practice. Nothing is saved.'),
      ['Jo', 'Mal'].map((name) => button('As ' + name, () => {
        server.signInAs(name);
        app.stay.clear(); app.uncovered.clear(); app.note = null; app.moment = null;
        void app.load();
      }, { 'aria-pressed': String(app.home.me === name), 'data-key': 'as ' + name }))),
    ...page(app),
  ]);
  if (app.children.length > 0) momentView(app, moment);
  // Messages must be seen above an open dialog, so they live in whichever layer is on top.
  (moment.open ? moment : document.body).append(notes);
  clearTimeout(fading);
  // Good news fades, and the page itself shows it too. Bad news stays until it is read.
  if (app.note && !app.note.bad) fading = window.setTimeout(() => { app.note = null; notes.replaceChildren(); }, 6000);
  notes.replaceChildren(...(app.note ? [h('p', { class: app.note.bad ? 'bad' : '' }, app.note.text), button('OK', () => { app.note = null; app.draw(); }, { class: 'quiet' })] : []));
};
void app.load();
