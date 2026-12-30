import { sayCallRules } from '@leftajar/contract';
import { button, el, helpLine, root } from './dom.ts';
import { readSaved } from './state.ts';

/** What stands in place of a call that a parent has not allowed. It never says that the child did wrong. */
void readSaved().catch(() => null).then((saved) => {
  const callRules = saved?.callRules ?? null;
  const card = el('section', '', 'card');
  const list = el('ul');
  list.append(...(callRules ? sayCallRules(callRules) : ['Ask a grown-up when calls are open.']).map((line) => el('li', line)));
  card.append(el('h2', 'When calls are open'), list);
  root().replaceChildren(el('h1', 'This call is not open now'), el('p', 'Your grown-ups chose which calls work here, and when. You have not done anything wrong.'), card,
    el('p', 'Need it for a lesson, or to talk to someone? Ask a grown-up. They can change it.'), helpLine(saved?.helpLine ?? null) ?? '',
    button('My pictures', () => { location.href = 'day.html'; }));
});
