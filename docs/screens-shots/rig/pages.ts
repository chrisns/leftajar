// Serves the invented pages over HTTPS for the VM. Every address in the VM is sent here, so nothing reaches a real site.
import { createServer } from 'node:https';
import { appendFileSync, readFileSync } from 'node:fs';
import { evening } from '/earlier-project/prototypes/screens/fixtures/set/evening.ts';
import * as pages from '/earlier-project/prototypes/screens/fixtures/set/pages.ts';
import { htmlFor } from '/earlier-project/prototypes/screens/fixtures/set/site.ts';
import type { View } from '/earlier-project/prototypes/screens/fixtures/set/model.ts';
const views = new Map<string, View>();
const add = (v: unknown): void => { if (v && typeof v === 'object' && 'url' in v && 'look' in v) { if (!views.has((v as View).url)) views.set((v as View).url, v as View); } };
for (const a of evening.acts) if ('view' in a) add(a.view); // what the evening opens comes first
for (const group of [pages.doc, pages.read, pages.find, pages.watch, pages.play, pages.work, pages.other, pages.never]) Object.values(group).forEach(add);
const FRAME = 'https://accounts.google.com/invented-frame';
// As Google does, a document carries a hidden sign-in frame. The same words as fixtures/set/site.ts, which does not export them.
const html = (v: View): string => htmlFor(v).replace('document.currentScript.remove()', () => (v.look === 'doc' ? "{const f=document.createElement('iframe');f.style.display='none';f.src='" + FRAME + "';document.documentElement.append(f)}" : '') + 'document.currentScript.remove()');
createServer({ key: readFileSync('/tmp/screens-vm2/tls.key'), cert: readFileSync('/tmp/screens-vm2/tls.crt') }, (q, r) => {
  const url = 'https://' + q.headers.host + q.url, v = views.get(url);
  const known = v ? html(v) : url === FRAME ? '<title>frame</title>' : null;
  if (!known && !/favicon/.test(url)) appendFileSync('/tmp/screens-vm2/stray.log', new Date().toISOString() + ' ' + q.method + ' ' + url.slice(0, 120) + '\n');
  r.writeHead(known ? 200 : 404, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(known ?? 'not here');
}).listen(28444, '127.0.0.1', () => console.log('pages', views.size));
