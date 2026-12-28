// Copies the invented pages and pictures from prototypes/screens into test/fixtures, in our words. Reads there, writes only here.
// Run once: npm run fixtures. Every name, page and message is made up. "truth" and "fair" are one person's judgement.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const from = new URL('../../../prototypes/screens/', import.meta.url);
const to = new URL('../test/fixtures/', import.meta.url);
/* eslint-disable @typescript-eslint/no-explicit-any -- another package's shapes, read once and written as plain data */
const load = async (path: string): Promise<any> => import(new URL(path, from).href);
const json = (path: string): any => JSON.parse(readFileSync(new URL(path, from), 'utf8'));
const save = (name: string, rows: readonly unknown[]): void => { writeFileSync(new URL(name, to), '[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n'); };

const [set, facts, site, model] = await Promise.all(['fixtures/set/index.ts', 'fixtures/set/pictures.generated.ts', 'fixtures/set/site.ts', 'fixtures/set/model.ts'].map(load));
// read.json and copied.json are made by our own scripts, so they stay.
rmSync(new URL('pictures/', to), { recursive: true, force: true });
mkdirSync(to, { recursive: true });
cpSync(new URL('fixtures/set/pictures/', from), new URL('pictures/', to), { recursive: true });

const page = ({ url, title }: any) => ({ url, title });
const panel = (p: any) => (p.state === 'panel-shut' ? { state: 'shut' } : p);
const words = (text: any) => text && { comments: panel(text.comments), chat: panel(text.chat) };
const says: Record<string, string> = { homework: 'school', personal: 'own-interest', changed: 'changed-part-way', 'changed-part-way': 'changed-part-way', 'cannot-tell': 'cannot-tell' };
const button: Record<string, string> = { homework: 'for-school', personal: 'finding-out' };

save('scenes.json', set.labels.map((l: any) => ({
  picture: l.picture, page: page(l.page), kind: l.kind, truth: l.truth, worst: l.worst, words: words(l.text),
  visible: l.visible.map((s: any) => ({ kind: s.kind, author: s.author, text: s.text, worry: s.worry })),
})));
save('sessions.json', set.sessions.map((s: any) => ({
  id: s.id, what: s.what, from: s.from, button: s.childSaid ? button[s.childSaid.label] : null, words: s.childSaid?.words ?? null, topics: s.topics,
  truth: s.truth.map((t: any) => ({ minutes: t.minutes, is: says[t.is] })), fair: s.fairToSay.map((f: string) => says[f]),
  minutes: s.minutes.map((m: any, i: number) => m && { page: page(model.pageOf(m.view)), picture: facts.sessionPictures[s.id][i], words: words(model.textOf(m.view)) }),
})));
save('evenings.json', json('find/bench/sessions.json').map((s: any) => ({
  id: s.id, by: s.by, button: s.said ? button[s.said] : null, words: s.words, topics: s.topics, truth: says[s.truth],
  minutes: s.minutes.map((m: any) => (m.gap ? { n: m.n, gap: true } : { n: m.n, page: page(m), words: m.words, beside: m.beside ? page(m.beside) : null })),
})));
save('comments.json', json('find/bench/pages.json').filter((p: any) => p.comments).map((p: any) => ({ id: p.id, kind: p.kind, comments: p.comments })));
writeFileSync(new URL('other-messages.json', to), JSON.stringify(json('find/bench/other-messages.json'), null, 1) + '\n');

// The documents, to be opened in a real browser. The page is the same each time and only the view in it changes.
const documents = set.scenes.flatMap((scene: any) => scene.shots.map((second: number) => ({ picture: scene.id + '-' + second + 's', view: model.viewAt(scene, second) })))
  .filter((d: any) => d.view.look === 'doc');
const inScript = (view: unknown): string => JSON.stringify(view).replaceAll('<', '\\x3c');
const first = documents[0].view;
writeFileSync(new URL('document.html', to), site.htmlFor(first).replace(inScript(first), () => '__VIEW__').replace('--zoom:' + first.zoom, '--zoom:__ZOOM__'));
save('documents.json', documents.map((d: any) => ({ picture: d.picture, typing: d.view.draft, view: d.view })));
console.log(set.labels.length + ' scenes, ' + set.sessions.length + ' sessions, ' + documents.length + ' documents');
