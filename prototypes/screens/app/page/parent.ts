// The parents' page: sign in, unlock if needed, then the day.
import { connect, postTo, Refused } from './api.ts';
import { h } from './dom.ts';
import { start } from './page.ts';

const root = document.querySelector<HTMLElement>('#app')!;
const KEPT = 'leftajar-sitting';
/** This tab only, and gone when it shuts. The server ends a sitting after 15 quiet minutes. */
let token = sessionStorage.getItem(KEPT);

/** One box to fill in. Comes back when the server has accepted it. */
function ask(title: string, why: string, label: string, name: string, send: (typed: string) => Promise<unknown>): Promise<void> {
  return new Promise((done) => {
    const box = h('input', { type: 'password', name, required: true, autocomplete: 'current-password' });
    const problem = h('p', { class: 'warn', role: 'alert', hidden: true });
    root.replaceChildren(h('form', { class: 'gate', on: { submit: (e) => {
      e.preventDefault();
      send(box.value.trim()).then(() => done(), (error: unknown) => { problem.hidden = false; problem.textContent = error instanceof Error ? error.message : 'That did not work.'; });
    } } }, h('h1', {}, title), h('p', { class: 'soft' }, why), h('label', { class: 'field' }, h('span', {}, label), box), problem, h('button', { class: 'main' }, 'Go on')));
    box.focus();
  });
}
const signIn = (): Promise<void> => ask('Leftajar', 'Each parent has their own, so your child can see which of you looked.', 'Your sign-in secret', 'secret', async (secret) => {
  token = (await postTo('', null, 'signIn', { secret }) as { token: string }).token;
  sessionStorage.setItem(KEPT, token);
});
const unlock = (): Promise<void> => ask('Unlock the pictures', 'Needed once after the home server restarts.', 'The pictures passphrase', 'passphrase', (passphrase) => postTo('', token, 'unlock', { passphrase }));

connect({
  waiting: async () => [], waitingPicture: async () => null,
  async post(name, input) {
    try { return await postTo('', token, name, input); } catch (error) {
      if (error instanceof Refused && error.code === 'who-are-you') { token = null; sessionStorage.removeItem(KEPT); void open(); }
      throw error;
    }
  },
});

async function open(): Promise<void> {
  document.querySelectorAll('dialog').forEach((box) => box.remove());
  for (;;) {
    if (!token) await signIn();
    try { await start(root, 'home'); return; } catch (error) {
      if (error instanceof Refused && error.code === 'who-are-you') { if (token) continue; return; } // Already being asked.
      if (error instanceof Refused && error.code === 'locked') { await unlock(); continue; }
      root.replaceChildren(h('p', { class: 'empty', role: 'alert' }, 'This page could not load. ' + (error instanceof Error ? error.message : '')));
      return;
    }
  }
}
void open();
