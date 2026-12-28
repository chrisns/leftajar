import * as L from './lib.ts';
import { writeFileSync } from 'node:fs';
const [c, ...a] = process.argv.slice(2);
if (c === 'list') for (const t of await L.list()) console.log(t.id, t.type, t.url, '|', t.title);
if (c === 'open') console.log(await L.openTab(a[0]!));
if (c === 'ev') console.log(JSON.stringify(await L.ev(a[0]!, a[1]!), null, 1));
if (c === 'day') { const t = await L.parent(), d = await L.call(t, 'day', { childId: 'nell', localDate: '2026-12-22' }); writeFileSync(L.W + '/day.json', JSON.stringify(d, null, 1)); for (const e of d.events) console.log(e.minute.slice(11, 16), e.takenAt.slice(17, 23), 'got', e.receivedAt.slice(11, 19), e.note ?? '', e.windows.map((w: any) => w.shown ? (w.front ? '*' : '') + w.shown.page.title + ' [' + w.shown.text?.comments.state + '/' + w.shown.text?.chat.state + ']' : 'GREY').join(' | '), '| also', e.alsoOpen.map((o: any) => o.page.title + (o.onScreen ? '(on screen)' : '')).join(', ')); }
if (c === 'pics') { const t = await L.parent(), d = await L.call(t, 'day', { childId: 'nell', localDate: '2026-12-22' }); for (const e of d.events) if (e.minute.slice(11, 16) >= a[0]! && e.minute.slice(11, 16) <= a[1]!) for (const [i, p] of e.pictures.entries()) writeFileSync(L.W + '/shots/p-' + e.minute.slice(11, 16).replace(':', '') + '-' + i + '.jpg', Buffer.from((await L.call(t, 'picture', { childId: 'nell', pictureId: p.id })).base64, 'base64')); }
