# What Leftajar can delete

23 December 2026. Line counts are a snapshot: `leftajar/` is still being joined.

**PROVEN** = I ran it or checked the files on a desktop computer. **DOCUMENTED** = a file in the project says so. **GUESS** = my judgement. Nothing here has run on a Chromebook.

## The answer

1. **Delete now:** four unused folders. Nothing a child or parent touches changes.
2. **Set aside after this round of work:** most of `docs/`.
3. **Ask a parent, then do not ship:** most of the 0.2 control machinery. One rule, one sweep and one cover do the daily job. A 42-line trial passed 15 checks in Chromium.
4. **Do not prune 0.1.** It is small and it has passed in the test machine. Cutting tidy bits out would cost that proof.

## 1. Delete now

| Delete | Size | Why nobody misses it | How it was checked |
|---|---|---|---|
| `leftajar-next/{contract,rules,enforce,control,parent,find,merge}` and the root package files beside them (keep `DEPLOY-PLAN.md`) | 491 tracked files, about 12,200 lines of code | Older second copies of `leftajar-next/trial/` (DOCUMENTED, docs/INDEX.md). The old contract reaches into `leftajar/` (`contract/src/v01.ts` line 5), which is about to be replaced | PROVEN: a clone of `trial/` on its own passes all 15 type checks. No `.ts` or `.json` file in it (lock file aside) names a path outside it to these folders |
| `leftajar/deploy/` and its three tests (`deploy`, `deploy-copies`, `family-ingress`) | 594 + 123 lines | It is a set-up that nothing needs. It asks for tunnel credentials, and the project decided on no Cloudflare tunnel for now | PROVEN: deleted in a clone, then 11 type checks ok, and `server/test` plus the install tests passed (20 files, 98 tests). |
| `prototypes/` (first move any notes worth keeping to `docs/`) | 1,041 tracked files, 295 MB on disk | Throwaway trials | PROVEN: nothing in `leftajar/`, `leftajar-next/trial` or `tools` names `prototypes/`. Documents link to the note, so fix those links |
| `docs/research/` | 22 files, 2,988 lines | `docs/findings/` is the same set plus one file | PROVEN: `diff -rq` reports only `findings/owner-fact.md` |

The unused `deploy/` folder has already cost work: of 225 saved patches, 8 edit it (PROVEN: C4, C6, C7, C8, RT12, S22, TU8, two-RT4; C7 edits nothing else).

**To keep from it:** two checks are worth having, pointed at whichever set-up is used: the server is given exactly the settings it reads, and the example household is one it accepts. Move `household.example.json`, and remove the INSTALL.md sentence about `deploy/` together with the line in `release/test/install-evening.test.ts` that asserts it. I have not made those edits or tested the move.

## 2. Set aside

`docs/` holds 999 Markdown files and 191,985 lines. The shipped source of the joined 0.1 is 5,530 lines, not counting tests and scripts (both PROVEN by count). That is about 35 lines of prose for each line that runs. The last attempt died of unproven stories.

When the current waves finish, take `legacy/`, `ideas/`, `future/`, `contest/`, `platform/` and `topics/` out of the working tree. Git keeps them. Keep `swarm/STATE.md`, `knowledge/`, the spec tables in use, `design-v3.md` and `FIRST-CHROMEBOOK.md`. Links into the removed folders will break, which is the cost. Whether to do it is for the project to decide.

## 3. The smallest 0.2

No child has used 0.2. A family on Family Link stays there until it is proven, so every line of it still has to earn a Chromebook test. This is the cheap moment to have less of it.

### Exact behaviour

Per child, one form on the parent's page:

- fun minutes for a school day and for other days;
- the time fun closes, for each;
- homework sites (never counted) and blocked sites;
- two buttons: **Stop fun** (until cleared or 04:00) and **15 more minutes** (today).

On the laptop:

- **Counting.** 0.1 already takes a picture each minute. If the front page in it is a fun page, add one minute. So minutes used equals the number of pictures with a fun page in front, and a parent can check any total by looking. A film beside the page in front is not counted.
- **The child sees** the rules, the minutes used and left, and the closing time.
- **Shut** means: stopped, or past closing time, or minutes used up.
- **One rule.** A help site: always open, never counted, no script of ours put in it. Otherwise a blocked site: covered. Otherwise, when shut, anything not homework: covered. No settings received: nothing is stopped.
- **One sweep.** Every tab, when its address changes, when settings change, and every 30 seconds.
- **One cover.** It lies over the page, leaves full screen, pauses video and mutes the tab. Nothing is closed, so half-written work stays.
- **One warning** notification with 5 minutes left (clear the old one first, or it will not pop up again).
- **Delivery.** Settings and buttons ride in the one-minute heartbeat reply, as one optional field. No held-open call and no second protocol.
- **Unlisted sites.** Keep today's behaviour in one small function, with its one "this is for school" button, until `context/DESIGN.md` exists. Listed homework never uses fun time.

### What that leaves out, against the built trial

| Left out | Size now (lines, PROVEN by count) |
|---|---|
| Extension control layer and rules engine | 1,801 + 499 |
| Server control: orders, asks, claims, notes, held-open check-in, counted-time sync (1,031 in `control/`, less 184 for search, picture reading and flags) | 847 |
| Parent and child control sheets and cards (a little of this is 0.3) | up to 1,782 |
| New contract shapes | up to 841 |

Some of this returns in smaller form: the settings form, its storage, the counter, the warning and the school button. GUESS: 400 to 600 lines in place of about 5,500. Only the sweep and cover are built.

**Built but unreachable.** `raiseFlag`, `flagPicture` and `sawFlag` have contract shapes, server code and tests, but no page or extension file calls them (PROVEN by search of `trial/parent/src` and `trial/extension/src`). Several saved `two-` patches test or mend them. `design-v3.md` line 91 wants a "Someone was horrible to me" button. So either build the button or remove the three calls. As it stands nobody can press it. I have not tried the removal.

### Evidence

PROVEN in headless Playwright Chromium 151 on a desktop computer, made-up sites, the 42-line worker below. All passed:

- fun covered when minutes run out, at closing time, and when blocked; homework and help left open, help even when it is on the blocked list; no script injected into the help page;
- more time uncovers it with the typed words still there;
- a new page, and a `history.pushState` move from `/bitesize` to `/games` and back, are seen;
- a page with `default-src 'none'` is still covered;
- full screen is left and the cover is on top; video stays paused even when the page calls `play()`; the tab is muted;
- a page served by a site's own service worker is covered;
- with our worker stopped, the next page wakes it and is covered;
- a new fun page was covered within 134 ms of being asked for.

It needs no new permission: 0.1's manifest already has `tabs`, `scripting`, `alarms`, `storage` and `<all_urls>` (PROVEN).

The added heartbeat field is safe in both directions (PROVEN with 0.1's own `HeartbeatReply`): 0.1 reads a reply that carries it, and a new laptop that declares it as `.optional().catch(undefined)` still gets `newestVersion` when the field is rubbish. So bad settings cannot stop an update.

### What it gives up

- **If our worker is broken, rather than asleep, nothing shuts.** The trial has a deadline inside the page and a saved block list in Chrome. This has neither. It fails open.
- **Keys still reach a covered page** (PROVEN, measured). A streamed game could be played blind.
- **A page's own script can remove the cover** until the next sweep (PROVEN: still bare after 500 ms).
- A game framed inside a homework page stays open and uncounted.
- **`data:` pages are left alone** (PROVEN). `blob:` pages and odd spellings such as `..%2F` are not handled.
- Buttons take up to a minute, not seconds, and need home Wi-Fi, as now.
- No "ask for more" button. A child asks out loud. A child used to Family Link's request button would miss this.
- Whole minutes by sample. Two laptops would not share one pot. A clock set back would dodge closing time unless the server's time is used, and it has stopped our alarms before (DOCUMENTED, must-fix.md).
- It replaces tested code with new code that must be tested.

If a parent wants shutting to survive a broken worker, do not take this: keep the trial's two extra layers. That is the real choice.

## 0.3: two more cuts

- **Guesses at school work and "look at these first"** (`find/src` suggest, look, marks, word lists, text: 427 lines). The project decided that context decides, and software never takes time. Until a method is shown to work, show the pictures. GUESS that nobody misses it.
- **Reading words inside pictures** (131 lines, plus Tesseract in the server image, `server/Dockerfile` line 15). Search over copied document messages still works. **Somebody may miss it:** words in other sites' pictures would not be found. Ask a parent first.

## Do not delete

- "Keep this" and "Lock this away", not yet built. The project decided on no real child until they exist.
- The separate updates program, the picture sealing, release undo and staged channels. Small, decided or already proven.
- Help-site rules. Every copy that survives must keep them.

## Cost, order and proof

| Step | My time | Proof | Undo |
|---|---|---|---|
| Section 1 | under 30 minutes (GUESS) | `npm run check` in `trial/` and `leftajar/`; `git grep` for the removed paths | `git revert` |
| Section 2 | under 15 minutes (GUESS) | link check on what stays | `git revert` |
| Section 3 | some hours (GUESS) | the script below; then in the ChromeOS test machine: a full-screen stream, sleep, restart, clock set back, an update while covered, and homework for an hour with 0 fun minutes | keep `trial/` until it passes |

Order: section 1 once the joiner has finished with `leftajar/`, then ask about section 3 before anybody spends test-machine time on the trial's control layer.

## Rerun the trial

Put `manifest.json` and `worker.js` in `ext/`, `run.mjs` beside it, then `node run.mjs`.

`ext/manifest.json`

```json
{
 "manifest_version": 3,
 "name": "shut probe",
 "version": "1",
 "permissions": [
  "tabs",
  "scripting",
  "storage",
  "alarms"
 ],
 "host_permissions": [
  "<all_urls>"
 ],
 "background": {
  "service_worker": "worker.js"
 }
}
```

`ext/worker.js`

```js
// The whole of enforcement: one rule, one sweep, one cover.
const HELP = ['childline.test'];
const listed = (u, list) => list.some((entry) => {
  const [host, ...rest] = entry.split('/'), path = '/' + rest.join('/');
  return (u.hostname === host || u.hostname.endsWith('.' + host)) && (rest.length === 0 || u.pathname === path || u.pathname.startsWith(path + '/'));
});
const shut = (s, now) => s.stop || now >= s.shutAt || s.used >= s.funMinutes;
function allowed(url, s, now = Date.now()) {
  let u; try { u = new URL(url); } catch { return true; }
  if (!/^https?:$/.test(u.protocol) || listed(u, HELP) || !s) return true;   // help always; no rules yet: stop nothing
  if (listed(u, s.blocked)) return false;
  return !shut(s, now) || listed(u, s.homework);
}
function cover(on) {                                                          // runs in the page, keeps what was typed
  const ID = 'leftajar-cover';
  let c = document.getElementById(ID);
  if (!on) { if (c) { c.remove(); if (document.body) document.body.inert = false; } return; }
  if (!window.__leftajar) window.__leftajar = document.addEventListener('play', (e) => { if (document.getElementById(ID)) e.target.pause(); }, true) ?? true;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  for (const m of document.querySelectorAll('video,audio')) m.pause();
  if (!c) {
    c = document.createElement('div'); c.id = ID; c.popover = 'manual';
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;z-index:2147483647;background:#123;color:#fff;font:24px sans-serif;text-align:center';
    c.textContent = 'Fun time is over. Your page is kept underneath.';
    document.documentElement.append(c);
  }
  try { if (!c.matches(':popover-open')) c.showPopover(); } catch {}
  if (document.body) document.body.inert = true;
}
async function apply(tab) {
  const { s } = await chrome.storage.local.get('s');
  const url = tab.url ?? '', on = !allowed(url, s), mine = tab.mutedInfo?.extensionId === chrome.runtime.id;
  let help = false; try { help = listed(new URL(url), HELP); } catch {}
  if (on !== !!tab.mutedInfo?.muted && (on || mine)) await chrome.tabs.update(tab.id, { muted: on }).catch(() => {});
  if (help) return;                                                           // no script of ours in a help page
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: cover, args: [on], injectImmediately: true }).catch(() => {});
}
const sweep = async () => { for (const tab of await chrome.tabs.query({})) await apply(tab); };
chrome.tabs.onUpdated.addListener((_id, change, tab) => { if (change.url || change.status) apply(tab); });
chrome.storage.onChanged.addListener(sweep);
chrome.alarms.create('sweep', { periodInMinutes: 0.5 });
chrome.alarms.onAlarm.addListener(sweep);
```

`run.mjs`

```js
import { chromium } from '/path/to/leftajar-next/node_modules/playwright/index.mjs';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
const ext = new URL('./ext', import.meta.url).pathname;
const video = `<video autoplay muted></video><script>{const k=document.createElement('canvas'),d=k.getContext('2d'),v=document.querySelector('video');let n=0;setInterval(()=>{d.fillStyle=n++%2?'red':'blue';d.fillRect(0,0,300,150)},100);v.srcObject=k.captureStream(10);v.play()}</script>`;
const server = createServer((q, r) => {
  if (q.url === '/sw.js') return r.writeHead(200, { 'content-type': 'text/javascript' }).end("addEventListener('install',()=>skipWaiting());addEventListener('activate',e=>e.waitUntil(clients.claim()));addEventListener('fetch',e=>e.respondWith(new Response('<title>from cache</title><h1>cached game</h1>',{headers:{'content-type':'text/html'}})))");
  const head = { 'content-type': 'text/html' };
  if (q.url === '/strict') head['content-security-policy'] = "default-src 'none'";
  r.writeHead(200, head).end('<title>page</title><h1>page</h1><input id="t">' + (q.url === '/video' ? video + '<button onclick="document.documentElement.requestFullscreen()">full</button>' : ''));
});
await new Promise((d) => server.listen(0, '127.0.0.1', d));
const port = server.address().port, at = (host, path = '/') => 'http://' + host + ':' + port + path;
const profile = mkdtempSync(tmpdir() + '/s22-');
const context = await chromium.launchPersistentContext(profile, { channel: 'chromium', headless: true, args: [
  '--disable-extensions-except=' + ext, '--load-extension=' + ext, '--host-resolver-rules=MAP *.test 127.0.0.1',
  '--unsafely-treat-insecure-origin-as-secure=' + at('cached.test').slice(0, -1)] });
let worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
const rules = (s) => worker.evaluate((s) => chrome.storage.local.set({ s }), s);
const base = { stop: false, shutAt: Date.now() + 36e5, funMinutes: 60, used: 0, homework: ['school.test', 'mixed.test/bitesize'], blocked: ['bad.test', 'childline.test'] };
const wait = (ms) => new Promise((d) => setTimeout(d, ms));
const covered = (p) => p.evaluate(() => !!document.getElementById('leftajar-cover'));
const becomes = async (p, want) => { const t = Date.now(); while (Date.now() - t < 3000) { if (await covered(p) === want) return true; await wait(20); } return false; };
let failed = 0;
const check = (name, ok, note = '') => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (note ? '  (' + note + ')' : '')); };
const open = async (url) => { const p = await context.newPage(); await p.goto(url); return p; };

const fun = await open(at('fun.test')), school = await open(at('school.test')), help = await open(at('childline.test')), bad = await open(at('bad.test'));
await wait(500);
check('1 no rules saved: nothing covered', !(await covered(fun)) && !(await covered(bad)));
await rules(base); 
check('2 open evening: fun open, blocked site covered', await becomes(bad, true) && !(await covered(fun)));
check('3 a help site wins over the blocked list', !(await covered(help)));
await fun.fill('#t', 'half typed story');
await rules({ ...base, used: 60 });
check('4 minutes used up: fun covered', await becomes(fun, true));
check('5 homework and help stay open', !(await covered(school)) && !(await covered(help)));
await worker.evaluate(() => { self.seen = []; const f = chrome.scripting.executeScript.bind(chrome.scripting); chrome.scripting.executeScript = (o) => { self.seen.push(o.target.tabId); return f(o); }; });
await rules({ ...base, used: 61 }); await wait(500);
const ids = await worker.evaluate(async () => ({ seen: self.seen, help: (await chrome.tabs.query({})).find((x) => x.url.includes('childline.test')).id }));
check('15 no script is put in the help page', ids.seen.length > 0 && !ids.seen.includes(ids.help));
await rules({ ...base, used: 60, funMinutes: 75 });
check('6 more time: uncovered, typed words kept', await becomes(fun, false) && await fun.inputValue('#t') === 'half typed story');
await rules({ ...base, shutAt: Date.now() - 1 });
check('7 closing time shuts too', await becomes(fun, true));
const t0 = Date.now(); const next = await open(at('other.test'));
check('8 a new fun page while shut is covered', await becomes(next, true), (Date.now() - t0) + ' ms including the page load');
const mixed = await open(at('mixed.test', '/bitesize/fractions'));
await wait(300); const before = await covered(mixed);
await mixed.evaluate(() => history.pushState({}, '', '/games/one'));
const moved = await becomes(mixed, true);
await mixed.evaluate(() => history.pushState({}, '', '/bitesize/maths'));
check('9 a move inside a page is seen, both ways', !before && moved && await becomes(mixed, false));
const strict = await open(at('strict.test', '/strict'));
check('10 a page with a strict content policy is covered', await becomes(strict, true) && await strict.evaluate(() => document.getElementById('leftajar-cover').getBoundingClientRect().height > 100));
await rules(base);
const film = await open(at('film.test', '/video'));
await wait(500); await film.click('button'); await wait(500);
const was = await film.evaluate(() => [!!document.fullscreenElement, document.querySelector('video').paused]);
await rules({ ...base, stop: true });
await becomes(film, true); await wait(500);
const now = await film.evaluate(() => [!!document.fullscreenElement, document.querySelector('video').paused, document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.id]);
check('11 full screen is left and the cover is on top', was[0] && !now[0] && now[2] === 'leftajar-cover', JSON.stringify({ was, now }));
await film.evaluate(() => document.querySelector('video').play().catch(() => {}));
await wait(300);
const muted = await worker.evaluate(async (u) => (await chrome.tabs.query({})).find((x) => x.url === u)?.mutedInfo, at('film.test', '/video'));
check('12 video is paused, stays paused, tab muted', now[1] && await film.evaluate(() => document.querySelector('video').paused) && muted?.muted === true);
await rules(base);
const cached = await open(at('cached.test'));
await cached.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; });
await wait(500);
await rules({ ...base, stop: true });
await cached.goto(at('cached.test', '/again'));
check('13 a page served from a site\'s own service worker is covered', await cached.title() === 'from cache' && await becomes(cached, true));
const cdp = await context.newCDPSession(fun);
const { targetInfos } = await cdp.send('Target.getTargets');
const sw = targetInfos.find((x) => x.type === 'service_worker' && x.url.startsWith('chrome-extension://'));
await cdp.send('Target.closeTarget', { targetId: sw.targetId });
await wait(1000);
const dead = !(await cdp.send('Target.getTargets')).targetInfos.some((x) => x.targetId === sw.targetId);
const late = await open(at('late.test'));
check('14 our worker stopped, then a new fun page: it wakes and covers', dead && await becomes(late, true), 'old worker gone: ' + dead);
await rules(base);
const game = await open(at('game.test'));
await game.evaluate(() => { window.keys = 0; addEventListener('keydown', () => keys++); });
await rules({ ...base, stop: true }); await becomes(game, true);
await game.keyboard.press('a');
console.log('GAP keys still heard by a covered page:', await game.evaluate(() => keys));
await game.evaluate(() => document.getElementById('leftajar-cover').remove()); await wait(500);
console.log('GAP a page that removes the cover is still bare after 500 ms:', !(await covered(game)));
const data = await context.newPage(); await data.goto('data:text/html,<h1>game</h1>'); await wait(500);
console.log('GAP a data: page is left alone:', !(await covered(data)));
console.log(failed ? failed + ' FAILED' : 'ALL PASSED', context.browser()?.version() ?? '');
await context.close(); server.close(); rmSync(profile, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
```
