// The child's page. Part of the laptop's extension, so it needs no sign-in, and shows pictures the laptop has not sent yet.
import { readSettings } from '../../capture/src/settings.ts';
import { openShelf } from '../../capture/src/shelf-db.ts';
import { connect, postTo } from './api.ts';
import { h } from './dom.ts';
import { start } from './page.ts';
import { waitingOn } from './waiting.ts';

const root = document.querySelector<HTMLElement>('#app')!;
const sorry = (words: string): void => root.replaceChildren(h('p', { class: 'empty' }, words));

async function open(): Promise<void> {
  const settings = await readSettings();
  if (!settings) { sorry('This laptop is not set up yet. It is not your fault.'); return; }
  const shelf = await openShelf();
  const waiting = waitingOn(shelf);
  connect({
    post: (name, input) => postTo(settings.server, settings.laptopKey, name, input),
    waiting: waiting.events,
    waitingPicture: waiting.picture,
  });
  await start(root, 'myHome');
}
open().catch((error: unknown) => { sorry('Your pictures did not load. Try again later, or ask a grown-up. The toolbar button shows any still on this laptop.'); console.error(error); });
