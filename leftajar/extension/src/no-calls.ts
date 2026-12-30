import { sayCallRules } from '@leftajar/contract';
import { button, el, root } from './dom.ts';
import { readSaved } from './state.ts';

/** What stands in place of a call that a parent has not allowed. It never says that the child did wrong. */
const childline = el('p', 'Want to talk to someone else? Call Childline on 0800 1111, or go to ');
const link = Object.assign(el('a', 'childline.org.uk'), { href: 'https://www.childline.org.uk/', target: '_blank', rel: 'noopener noreferrer' });
childline.append(link, '. It is free.');

void readSaved().then(({ callRules }) => callRules, () => null).then((callRules) => {
  const card = el('section', '', 'card');
  const list = el('ul');
  list.append(...(callRules ? sayCallRules(callRules) : ['Ask a grown-up when calls are open.']).map((line) => el('li', line)));
  card.append(el('h2', 'When calls are open'), list);
  root().replaceChildren(el('h1', 'This call is not open now'), el('p', 'Your grown-ups chose which calls work here, and when. You have not done anything wrong.'), card,
    el('p', 'Need it for a lesson, or to talk to someone? Ask a grown-up. They can change it.'), childline,
    button('My pictures', () => { location.href = 'day.html'; }));
});
