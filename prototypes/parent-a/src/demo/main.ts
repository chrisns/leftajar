import { h } from '../dom.ts';
import { startParentApp } from '../index.ts';
import { scenario, scenarios, type ScenarioName } from './scenarios.ts';
import { createFake } from './server.ts';

// The only page built from this directory. There is none for a real server: parents have no way to sign in to one yet.
const asked = new URLSearchParams(location.search).get('scenario') ?? 'afternoon';
if (!Object.hasOwn(scenarios, asked)) throw new Error('No scenario called ' + asked);
const fake = createFake(scenario(asked as ScenarioName));
const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('The page has no #app');

root.before(h('details', { class: 'demo' }, h('summary', {}, 'Demo with an invented family'),
  h('p', {}, 'Nothing leaves this page and a reload starts again. Try another moment:'),
  h('nav', { 'aria-label': 'Demo moments' }, Object.entries(scenarios).map(([name, label]) =>
    h('a', { href: '?scenario=' + name, 'aria-current': name === asked ? 'page' : null }, label))),
  h('label', { class: 'tick' }, h('input', { type: 'checkbox', onchange: (e) => fake.setOffline((e.target as HTMLInputElement).checked) }), 'Pretend home cannot be reached')));
startParentApp({ call: fake.call, root });
Object.assign(window, { fake });
