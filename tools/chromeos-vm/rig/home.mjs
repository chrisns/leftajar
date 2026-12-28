// home.mjs code|day|over|pics DIR [n]|keep PICTUREID NOTE|lock PICTUREID|ui DIR   : asks the lab's family server as Alex, or presses the real page
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const L = process.env.LAB_DIR, O = 'http://127.0.0.1:8080', pass = readFileSync(L + '/stage/passphrase.txt', 'utf8').trim();
const [what, ...a] = process.argv.slice(2);
let cookie = '';
const call = async (n, b) => { const r = await fetch(O + '/api/' + n, { method: 'POST', headers: { 'content-type': 'application/json', origin: O, cookie }, body: JSON.stringify(b) }); const s = r.headers.get('set-cookie'); if (s) cookie = s.split(';')[0]; const t = await r.text(); if (!r.ok) throw new Error(n + ' ' + r.status + ' ' + t.slice(0, 200)); return JSON.parse(t); };
await call('signIn', { name: 'Alex', passphrase: pass });
const over = await call('overview', {}); const childId = over.children[0].childId;
const hm = (t) => t.slice(5, 19).replace('T', ' ');
if (what === 'code') console.log((await call('makePairingCode', { childId })).code);
if (what === 'over') console.log(JSON.stringify(over, null, 1));
const days = async () => { const d = await call('day', { childId, localDate: null }); const all = [d]; for (const x of d.days) if (x !== d.localDate) all.push(await call('day', { childId, localDate: x })); return all; };
if (what === 'day') { for (const d of await days()) { console.log('DAY', d.localDate, 'today', d.today, 'putAway', d.putAway, 'kept', JSON.stringify(d.kept)); for (const l of d.laptops) { console.log(l.name); for (const m of l.minutes) console.log(' ', hm(m.at), m.otherAppInFront ? 'OTHERAPP' : '', m.windows.map((w) => w.pictured ? `[${w.page.title} | ${w.page.url} | ${w.picture.id ?? ''}${w.pictureId ?? ''}]` : '[not pictured]').join(' ')); for (const g of l.gaps) console.log('  gap', hm(g.from), hm(g.to), g.reason); } } }
if (what === 'pics') { mkdirSync(a[0], { recursive: true }); const n = Number(a[1] ?? 1); let i = 0; for (const d of await days()) for (const l of d.laptops) for (const m of l.minutes) for (const [k, w] of m.windows.entries()) if (w.pictured) { if (i++ % n) continue; const r = await fetch(`${O}/api/picture/${w.picture.id}/full`, { headers: { cookie } }); const f = `${a[0]}/${m.at.slice(0, 19).replaceAll(':', '')}-${k}.jpg`; if (r.ok && !existsSync(f)) writeFileSync(f, Buffer.from(await r.arrayBuffer())); else if (!r.ok) console.log('no', w.picture.id, r.status); } console.log(i, 'pictures held'); }
if (what === 'open') for (const id of a) for (const s of ['full', 'small']) console.log(id, s, (await fetch(`${O}/api/picture/${id}/${s}`, { headers: { cookie } })).status);
if (['keep', 'lock', 'ui'].includes(what)) {
  const { chromium } = createRequire(import.meta.dirname + '/../../../leftajar/package.json')('playwright');
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage(); p.setDefaultTimeout(15000);
  try {
    await p.goto(O + '/'); await p.getByLabel('Your name').fill('Alex'); await p.getByLabel('Passphrase').fill(pass); await p.getByRole('button', { name: 'Sign in' }).click();
    const shots = a[0]; mkdirSync(shots, { recursive: true }); const shot = (n) => p.screenshot({ path: `${shots}/${n}.png`, fullPage: false });
    await p.waitForTimeout(4000); await shot(what + '-0-home');
    if (what === 'ui') { await p.screenshot({ path: `${shots}/ui-full.png`, fullPage: true }); }
    else {
      await p.getByRole('button', { name: new RegExp(a[1]) }).first().click(); await p.waitForTimeout(1500); await shot(what + '-1-picture');
      await p.getByRole('button', { name: what === 'keep' ? 'Keep this' : 'Lock this away' }).click(); await p.waitForTimeout(1200); await shot(what + '-2-asked'); console.log(await p.locator('dialog[open]').last().innerText());
      if (what === 'keep') await p.getByLabel('What happened').fill(a[2] ?? 'Unkind words in the game.');
      await p.getByRole('button', { name: what === 'keep' ? 'Keep' : 'Lock it away', exact: true }).click(); await p.waitForTimeout(2500); await shot(what + '-3-done'); console.log('---\n' + await p.locator('dialog[open]').last().innerText());
    }
  } finally { await b.close(); }
}
