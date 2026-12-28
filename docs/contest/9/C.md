# Away from home

23 December 2026. "Away" means the laptop cannot reach the home server: a trip, a friend's Wi-Fi, no Wi-Fi, or the server is off. The laptop cannot tell these apart.

Labels: PROVEN = seen in a test run for this file (made-up Chrome in vitest, or headless Chromium on a desktop computer; never a Chromebook). DOCUMENTED = read in a primary source. GUESS = not checked.

## 1. The answer

Build nothing new for the trip itself. Keep taking pictures, keep them on the laptop, send them on return, as 0.1 already does. Then make four things true:

1. The child can see every picture that is waiting. Today they see the newest 30.
2. Being away looks ordinary, not broken. Today it is a red alarm.
3. Nothing opens or shuts because home is out of reach (a child can switch Wi-Fi off). Only a parent's dated decision changes the limits (0.2).
4. New versions wait. There is an emergency route through Google's settings, written down and not set up unless needed.

No server change, no contract change, no new permission, no tunnel. A patch for 0.1 and one for the 0.2 lab copy are in the appendix.

## 2. Exact behaviour

The child's view, the warning mark, the update and the 0.2 rows are tested (section 4). Room, sending and the parent page are read from the code (DOCUMENTED).

| Thing | Away | Back home |
|---|---|---|
| Pictures | Taken each minute as usual. Stored on the laptop. No warning mark on the sign | Sent oldest first, true times |
| Room | 7 days, 3,000 pictures or 300 MB of text (600 MB in the newer `leftajar/`). Oldest go first | |
| Child opens My pictures | Calm note, then every waiting minute, any waiting day, full size on a press | The usual page |
| Page already open when home goes | Keeps the day it had, calm note, "open this page again". A press on "Day before" then shows what is waiting, or says nothing is | |
| Parent page | "No word" for that laptop. A parent who is also away cannot open the page at all | Pictures fill in |
| Updates | The installed version keeps running | Chrome updates as usual |
| 0.2 limits | Saved rules and counts go on. Homework never shuts. Each day gets its own fun time | Counts go home |
| 0.2 ask for time or a site | "Kept, but not sent yet. This laptop cannot reach home from here. You can go and ask them now." | Sent |
| 0.2 holiday | A parent writes a date in Google's settings: no time limits up to the end of that day, at most 31 days ahead. Shut sites stay shut. The child is told once. Pictures carry on | Ends by itself, or when the date is removed |

Words the child sees (0.1): "This laptop cannot reach home just now. That is fine. These pictures are waiting on it, and you can see every one. They go home when the laptop is back there. If one waits too long, or the laptop fills up, the oldest are deleted."

## 3. Faults in what is there now

Each can be repeated with `node extension/scripts/away.ts <label> <folder>` (the script is in appendix A and runs against the unpatched code as it is). It joins a real build in Chromium to a made-up home, takes home away, puts 840 waiting minutes on the laptop (five days of 120, today 240, pictures of about 88 KB), and opens My pictures with home refusing, then with home silent.

| 0.1 then (an earlier copy) | Seen |
|---|---|
| Waiting minutes the child can see | **30 of 840**, one day only. PROVEN |
| Words | Red alarm: "We cannot get your pictures right now. It is not your fault." PROVEN |
| The promise on the same page | "Your grown-ups can see the pictures. So can you, all of them." Away, that is false |

The cause is `extension/src/day.ts`: `shelf.newest(deviceId, 30)`. `leftajar/` has the same line. ACCEPTED-GAPS G18 mentions "up to 30" as a gap nobody has agreed. It does not say that it breaks the printed promise.

Also in the 0.2 lab copy (`leftajar-next/trial`), shown by running the new tests against its current code (section 4):

| 0.2 lab copy today | Seen (made-up Chrome) |
|---|---|
| A network that never answers | Records "Talking to home: signal timed out", which the shut-page cover shows the child as "For a grown-up: ...". PROVEN that it is recorded; the cover line is from `enforce/our-page.ts` |
| Child asks for time or a site out of reach | Told "Asked. The answer will pop up here." It cannot. PROVEN |
| Holiday | No way to lift limits without home (G40). The three tests for the new setting fail, as they must |

## 4. Evidence

**0.1 patch** (on an earlier copy of 0.1; `patch --dry-run` also applies cleanly to `leftajar/`, where it was not run):

| Check | Result |
|---|---|
| Child's view, 840 waiting, home refusing and then silent | **840 of 840**, six days, "Day before" walks them, full size opens. Calm note, no alarm. PROVEN |
| A page left open when home goes | Calm note instead of the red alarm; "Day before" then shows the laptop's view (`extension/scripts/stale.ts`, where the queue was empty, so it said nothing was waiting). PROVEN |
| A fortnight offline, 2 hours a day, an update on day 4 (`trip.test.ts`) | Queue levels off at 848. 483 waiting before and after the update, still joined. 846 arrive, in order, the oldest 7.0 days old, none left. No warning mark on the sign. PROVEN in the made-up Chrome; the update is injected there |
| `npm run typecheck`; `extension`, `parent` and `release` tests | Clean; **137 of 137** pass. PROVEN |

**0.2 patch** (on a copy of `leftajar-next/trial`; applies to it today). It does not carry the calm words or the red-alarm fix: they come from the 0.1 patch when 0.2 is merged onto it, and where both change `day.ts` and the shelf, the merge keeps one: typecheck clean, **449 of 449** tests in `extension`, `parent`, `release`, `rules` and `contract` pass. PROVEN. The new ones show a fortnight out of reach (each day its own fun time, homework never shut, no update asked for until home answers), a holiday date that works with no home, ends by itself and ignores a mistyped one, and rules that cannot be read.

**Platform**

| Claim | Label | Source (all read 23 December 2026) |
|---|---|---|
| `unlimitedStorage` exempts an extension's database from quota and eviction. We already ask for it | DOCUMENTED | https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies |
| Chrome looks for updates at start and every few hours, without the extension asking | DOCUMENTED | https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle |
| Settings from Google reach the extension read-only, so a child cannot write a holiday date | DOCUMENTED | https://developer.chrome.com/docs/extensions/reference/api/storage |
| A change in Google's console usually takes minutes, up to 24 hours. It needs internet, not home | DOCUMENTED | https://support.google.com/chrome/a/answer/2657289 |
| With `override_update_url` on, updates come from the address in policy, not the one in the package | DOCUMENTED, and seen for installs and updates in our ChromeOS VM (docs/platform/5.md) | https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/extension_management.cc . Note: Google's help page for the setting lists Windows, Mac and Linux only: https://support.google.com/chrome/a/answer/9867568 |
| Changing that address does not reinstall an installed extension, so waiting pictures and the join survive | DOCUMENTED from source (same ID, same location: "already installed"). **Not tried** | https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/external_provider_manager.cc |

## 5. Updating with no route home

The parent decided that updates wait, and that is right for almost every trip. **The cheapest protection is a rule: publish no new version in the three days before going away.** It costs nothing.

One case is left: a version that turns out broken while the laptop is away, or a home server that stays dead. Do not press Remove in the console: that uninstalls, and the waiting pictures go with it. Instead:

1. `npm run promote -- spare`, later `npm run undo -- <good version> spare` (`spare` added to `channels` in `release/settings.json`). This gives the older code under a newer number. Do it after the last release, or the number will not be above what the laptop has.
2. Put `staged/spare/update.xml` and the `.crx` on any static https host. Change the one address inside `update.xml`. The signed package is byte for byte the same.
3. Console, the child's unit, the extension's row: set Installation URL to the new `update.xml`.
4. When home is back, set the address back. The next ordinary release is numbered above the spare, so no laptop is stuck.

`release/test/spare.test.ts` (appendix A) shows steps 1, 2 and 4 with a throwaway key (PROVEN). Step 3 on a Chromebook is not proven. Steps 1 and 2 need the release computer and its signing key, so they cannot be done from a phone. I would **not** prepare or host a spare routinely: it is a second public place to look after for a rare event. The package is checked to hold no names before release, but publishing it anywhere is a parent's choice.

## 6. Costs

| | |
|---|---|
| 0.1 source | 4 files, 60 lines added, 30 removed, plus tests and two check scripts |
| 0.2 source | about 160 added, 46 removed, including one new setting (`limitsOffUntil`) and an optional `npm run spare` |
| Money, hardware, accounts | None. A static host only if the emergency route is ever used |
| Laptop | Opening a day reads that day's minutes one at a time and keeps only small pictures in memory. With 840 waiting and 240 on the day, first pictures in 0.26 s (home refusing) or 1.7 s (home silent; 1.5 s of that is the wait before giving up on it), script memory 13 to 16 MB. PROVEN on a desktop computer only, with pictures of 88 KB |
| Parent | One date in the console before a long holiday, if wanted. Open the laptop and sign the child in soon after getting home |

## 7. How to prove it on real hardware

Pretend child, real Chromebook. About an hour.

1. Wi-Fi off, restart, sign in (offline sign-in with a force-installed extension is not proven; TEST-PLAN RD1).
2. Use it 40 minutes. Open My pictures: 40 minutes there, calm words, no mark on the sign. Fails if any are missing.
3. Wi-Fi on. All 40 reach the parent page at their true times. Note how long they take.
4. 0.2: with home blocked but the internet up, set a holiday date in the console. Time how long until a shut game opens. Remove it and time again.
5. Emergency route, once, on the trial unit: home blocked, two pictures waiting, change Installation URL to a second address with a higher version. Pass: new version within a day, still joined, pictures still waiting.
6. A hotel-style Wi-Fi sign-in page while fun is shut (0.2): see the last point below.

## 8. What it gives up

- **A fortnight away loses the first week.** The laptop keeps at most 7 days, whatever the household sets. The server refuses anything older than the household keeps (7 by default), so the parent sees nothing for those days, not even "Picture lost".
- **Late pictures are short lived.** The server deletes by the time taken. Back from a week away, the first day's pictures have hours left. Keeping them from arrival instead would break what the child was told, so I would not.
- **Parents see nothing during the trip.** No tunnel, by their choice.
- **More on show at an unlocked laptop:** up to 7 days of waiting pictures, not 30 minutes. That is what My pictures already shows at home. It still has no lock (G18).
- Away, the child sees what is waiting, not what has already gone home.
- A home that is only slow (over 1.5 s) with pictures waiting shows "cannot reach home" until it answers. A server that answers with an error still shows the alarm.
- After "Day before" on a stale page with nothing waiting, the day buttons go until home is back or the page is opened again.
- The page cannot say whether the laptop is away or home is off. A grown-up learns of a dead server from the parent page, not from the child's.
- A holiday date lifts all time limits. There is no "30 more minutes" and no opening one site without home. It is typed as 2027-07-26 in a JSON box. Policy can lag a day.
- Two laptops away can each give a day's fun (G32, unchanged).
- **0.2, not fixed:** with fun shut, a Wi-Fi sign-in page on an unlisted address is shut too (PROVEN in the made-up Chrome: `SEEN: a Wi-Fi sign-in page is shut`). A child stranded at night might not get online. ChromeOS may sign in to such networks in a window that extensions do not touch; that is a GUESS until step 6. A holiday date is the only remedy here.
- A nearly full Chromebook can clear the files of people who are signed out (INSTALL.md step 5), waiting pictures included.

## Appendix A: patch for 0.1

Against an earlier copy of 0.1. From inside that folder: `patch -p1`. Includes both check scripts and the tests.

```diff
--- a/extension/scripts/away.ts	1970-01-01 00:00:00.000000000 +0000
+++ b/extension/scripts/away.ts
@@ -0,0 +1,101 @@
+
+import { mkdtempSync, rmSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join as path } from 'node:path';
+import { buildExtension } from './build.ts';
+import { join, openBrowser, pause, Receiver, until, worker } from './rig.ts';
+const [label, shots] = process.argv.slice(2) as [string, string];
+const work = mkdtempSync(path(tmpdir(), 'leftajar-away-'));
+const { directory } = await buildExtension({ out: path(work, 'built'), updateUrl: null });
+const receiver = new Receiver();
+await receiver.start();
+const context = await openBrowser(directory, path(work, 'profile'));
+try {
+  await join(context, receiver);
+  const w = await worker(context);
+  const home = new URL('.', w.url()).href;
+  await pause(2500);
+  // A page left open while the laptop leaves home.
+  const open = await context.newPage();
+  await open.goto(home + 'day.html');
+  await until('home day', 30, async () => (await open.locator('.day').count()) > 0);
+  await receiver.stop();
+  await open.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
+  await pause(2500);
+  console.log(label, 'left open, then home goes: alarm', JSON.stringify(await open.locator('.alarm').allInnerTexts()), 'status', JSON.stringify(await open.locator('[role=status]').allInnerTexts()), 'day still shown', await open.locator('.day').count());
+  await open.evaluate(() => (document.querySelector('[data-do=date]') as HTMLButtonElement).click());
+  await pause(2500);
+  console.log(label, 'left open, then "Day before": heading', JSON.stringify(await open.locator('nav.date h2').allInnerTexts()), 'status', JSON.stringify(await open.locator('[role=status]').allInnerTexts()), 'alarm', (await open.locator('.alarm').count()));
+  await open.close();
+  const seed = await context.newPage();
+  await seed.goto(home + 'setup.html');
+  // A trip: five days of two hours, then today with four. Every picture about 100 KB, with a small one.
+  const seeded = await seed.evaluate(async () => {
+    const { joined } = await chrome.storage.local.get('joined') as { joined: { deviceId: string } };
+    const draw = async (wide: number, high: number, quality: number): Promise<string> => {
+      const c = new OffscreenCanvas(wide, high), d = c.getContext('2d')!;
+      for (let i = 0; i < 260; i += 1) { d.fillStyle = 'hsl(' + (i * 47 % 360) + ' 70% 55%)'; d.fillRect(i * 97 % wide, i * 61 % high, 40, 22); d.fillStyle = '#111'; d.fillText('castle ' + i, i * 97 % wide, i * 61 % high); }
+      const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg', quality })).arrayBuffer());
+      let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s);
+    };
+    const [full, small] = [await draw(1280, 720, 0.6), await draw(240, 135, 0.5)];
+    const db = await new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('leftajar'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
+    const now = Date.now();
+    let n = 0;
+    for (let day = 5; day >= 0; day -= 1) {
+      const t = db.transaction(['minutes', 'waiting'], 'readwrite');
+      const many = day === 0 ? 240 : 120;
+      for (let i = many; i > 0; i -= 1) {
+        const at = now - day * 86_400_000 - i * 60_000, id = 'trip-' + day + '-' + i;
+        t.objectStore('minutes').put({ id, at: new Date(at).toISOString(), screens: [], otherAppInFront: false, windows: [{ pictured: true, source: { kind: 'window', windowId: 1, area: { left: 0, top: 0, width: 1366, height: 768 }, front: true }, page: { url: 'https://docs.google.com/document/d/castles/edit', title: 'Castles' }, picture: { id: 'p-' + id, takenAt: new Date(at).toISOString(), mime: 'image/jpeg', full, small } }] });
+        t.objectStore('waiting').put({ id, deviceId: joined.deviceId, at, pictures: 1, characters: full.length + small.length, tries: 0 });
+        n += 1;
+      }
+      await new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); });
+    }
+    db.close();
+    return { n, fullKB: Math.round(full.length / 1000), smallKB: Math.round(small.length / 1000) };
+  });
+  await seed.close();
+  console.log(label, 'waiting on the laptop:', JSON.stringify(seeded));
+  const look = async (how: string): Promise<void> => {
+    const page = await context.newPage();
+    const cdp = await context.newCDPSession(page);
+    await cdp.send('Performance.enable');
+    const began = Date.now();
+    await page.goto(home + 'day.html');
+    await until('pictures', 30, async () => (await page.locator('.strip').count()) > 0);
+    const took = Date.now() - began;
+    await pause(1200);
+    const count = async (): Promise<number> => {
+      const more = page.locator('[data-do=more]');
+      if (await more.count()) await more.first().click();
+      return (await page.locator('.strip h4 small').allTextContents()).reduce((sum, t) => sum + Number.parseInt(t, 10), 0);
+    };
+    if (shots) await page.screenshot({ path: path(shots, label + '-' + how + '.png') });
+    const found: Record<string, number> = { today: await count() };
+    const dates = await page.locator('[data-do=date]').evaluateAll((all) => all.map((x) => (x as HTMLElement).dataset['date'] ?? ''));
+    // Walk back a day at a time, by the page's own button.
+    // By the heading, because made-up days can look alike. The first button is "Day before".
+    for (let n = 0; n < 8; n += 1) {
+      const back = page.locator('[data-do=date]').first();
+      if (await back.isDisabled()) break;
+      const before = await page.locator('nav.date h2').innerText();
+      await back.click();
+      await until('the day before', 10, async () => (await page.locator('nav.date h2').innerText()) !== before);
+      await pause(300);
+      found[await page.locator('nav.date h2').innerText()] = await count();
+    }
+    const { metrics } = await cdp.send('Performance.getMetrics');
+    console.log(label, how, 'first pictures after', took, 'ms; seen by day', JSON.stringify(found), 'total', Object.values(found).reduce((a, b) => a + b, 0), 'date buttons', JSON.stringify(dates), 'heap MB', Math.round(metrics.find((m) => m.name === 'JSHeapUsedSize')!.value / 1e6));
+    console.log(label, how, 'alarm:', JSON.stringify(await page.locator('.alarm').allInnerTexts()), 'status:', JSON.stringify(await page.locator('[role=status]').allInnerTexts()));
+    const shot = page.locator('[data-do=open]').first();
+    if (await shot.count()) { await shot.click(); await pause(1000); console.log(label, how, 'opened large:', await page.locator('img[data-picture$="/full"]').first().evaluate((i) => (i as HTMLImageElement).naturalWidth).catch(String)); }
+    await page.close();
+  };
+  await look('refused');
+  receiver.silent = true;
+  await receiver.start();
+  await look('silent');
+} finally { await context.close(); await receiver.stop().catch(() => undefined); rmSync(work, { recursive: true, force: true }); }
+process.exit(0);
--- a/extension/scripts/stale.ts	1970-01-01 00:00:00.000000000 +0000
+++ b/extension/scripts/stale.ts
@@ -0,0 +1,35 @@
+import { mkdtempSync, rmSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join as path } from 'node:path';
+import { buildExtension } from './build.ts';
+import { join, openBrowser, pause, Receiver, until, worker } from './rig.ts';
+const work = mkdtempSync(path(tmpdir(), 'leftajar-stale-'));
+const { directory } = await buildExtension({ out: path(work, 'built'), updateUrl: null });
+const receiver = new Receiver();
+await receiver.start();
+const context = await openBrowser(directory, path(work, 'profile'));
+try {
+  await join(context, receiver);
+  const home = new URL('.', (await worker(context)).url()).href;
+  await pause(2500);
+  const open = await context.newPage();
+  // The made-up home knows only today. Give it a day before, so the button can be pressed.
+  await open.route('**/api/myDay', async (route) => {
+    const answer = await route.fetch();
+    const day = await answer.json() as { today: string; days: string[] };
+    const before = new Date(Date.parse(day.today) - 86_400_000).toISOString().slice(0, 10);
+    await route.fulfill({ response: answer, json: { ...day, days: [day.today, before] } });
+  });
+  await open.goto(home + 'day.html');
+  await until('home day', 30, async () => (await open.locator('[data-do=date]:not([disabled])').count()) > 0);
+  await open.unroute('**/api/myDay');
+  await receiver.stop();
+  await open.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
+  await pause(2500);
+  const say = async (when: string): Promise<void> => console.log(when, JSON.stringify({ heading: await open.locator('nav.date h2').allInnerTexts(), status: await open.locator('[role=status]').allInnerTexts(), alarms: await open.locator('.alarm').count() }));
+  await say('home gone, page left open:');
+  await open.locator('[data-do=date]').first().click();
+  await pause(2500);
+  await say('after "Day before":');
+} finally { await context.close(); await receiver.stop().catch(() => undefined); rmSync(work, { recursive: true, force: true }); }
+process.exit(0);
--- a/extension/src/day.ts
+++ b/extension/src/day.ts
@@ -1,4 +1,4 @@
-import { createClient, fetchPicture, localDate, type Call, type DayView, type Minute } from '@leftajar/contract';
+import { createClient, fetchPicture, localDate, type Call, type DayView, type Minute, type MinuteUpload, type PictureSize } from '@leftajar/contract';
 import { startChildPage } from '@leftajar/parent';
 import { connection } from './address.ts';
 import { DatabaseShelf } from './shelf-database.ts';
@@ -14,35 +14,52 @@
   const link = { ...to, fetch: ourFetch };
   const client = createClient(link);
   const call: Call = (name, input) => client(name, input, AbortSignal.timeout(20_000));
-  /** Pictures still on this laptop, by id. */
-  const here = new Map<string, { full: string; small: string | null }>();
+  /** Pictures still on this laptop, by id: the small one, and the minute that holds the full one. */
+  const here = new Map<string, { minute: string; small: string | null }>();
+  const shelf = new DatabaseShelf();
 
+  /** The page asks again each minute. What is read once is not read again. */
+  const read = new Map<string, Minute>();
+  const slim = (m: MinuteUpload): Minute => ({ ...m, windows: m.windows.map((w) => {
+    if (!w.pictured) return w;
+    const { id, takenAt, small } = w.picture;
+    here.set(id, { minute: m.id, small });
+    return { ...w, picture: { id, takenAt, hasSmall: small !== null } };
+  }) });
+  async function keptHere(id: string, size: PictureSize): Promise<string | null> {
+    const found = here.get(id);
+    if (!found || size === 'small') return found?.small ?? null;
+    const window = (await shelf.minute(found.minute))?.windows.find((w) => w.pictured && w.picture.id === id);
+    return window?.pictured ? window.picture.full : null;
+  }
+
   async function whenAway(wanted: string | null): Promise<DayView | null> {
     const { keptDays } = saved;
-    const shelf = new DatabaseShelf();
-    const [waiting, unsent] = [(await shelf.newest(deviceId, 30)).reverse(), await shelf.gaps(deviceId, 500)];
-    const oldest = waiting[0];
-    if (keptDays === null || !oldest) return null;
+    const [waiting, unsent] = [await shelf.times(deviceId), await shelf.gaps(deviceId, 2000)];
+    if (keptDays === null || !waiting[0]) return null;
     // The household's, so that the times do not change when home answers. This laptop's may be another, or not set up yet.
     const timeZone = saved.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
     const today = localDate(new Date(Date.now() + saved.clockOffsetMs).toISOString(), timeZone);
-    const days = [...new Set(waiting.map((m) => localDate(m.at, timeZone)))].reverse();
+    const dayOf = (at: number): string => localDate(new Date(at).toISOString(), timeZone);
+    const days = [...new Set(waiting.map((m) => dayOf(m.at)))].reverse();
     const shown = wanted ?? today;
-    const minutes = waiting.filter((m) => localDate(m.at, timeZone) === shown).map((m): Minute => ({ ...m, windows: m.windows.map((w) => {
-      if (!w.pictured) return w;
-      const { id, takenAt, full, small } = w.picture;
-      here.set(id, { full, small });
-      return { ...w, picture: { id, takenAt, hasSmall: small !== null } };
-    }) }));
+    const minutes: Minute[] = [];
+    // One at a time: a day can hold hundreds of full pictures, and only the small ones stay in memory.
+    for (const { id: minute } of waiting.filter((m) => dayOf(m.at) === shown)) {
+      const m = read.get(minute) ?? await shelf.minute(minute).then((found) => found && slim(found));
+      if (!m) continue;
+      read.set(minute, m);
+      minutes.push(m);
+    }
     // Missed minutes count here too, or this would look like one unbroken run.
-    const gaps = unsent.filter((g) => Date.parse(g.to) > Date.parse(oldest.at) && localDate(g.from, timeZone) === shown).map(({ from, to, reason }) => ({ from, to, reason }));
+    const gaps = unsent.filter((g) => Date.parse(g.to) > waiting[0]!.at && localDate(g.from, timeZone) === shown).map(({ from, to, reason }) => ({ from, to, reason }));
     return { childName, localDate: shown, today, days, timeZone, keptDays, laptops: [{ deviceId, name: 'This laptop', minutes, gaps }] };
   }
 
   startChildPage({
     root: document.getElementById('app')!, call, whenAway,
     loadPicture: async (id, size) => {
-      const kept = here.get(id)?.[size];
+      const kept = await keptHere(id, size);
       return kept ? new Blob([Uint8Array.from(atob(kept), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }) : fetchPicture(link, id, size, AbortSignal.timeout(20_000));
     },
   });
--- a/extension/src/shelf-database.ts
+++ b/extension/src/shelf-database.ts
@@ -113,12 +113,11 @@
   count(deviceId: string): Promise<number> {
     return this.#step('readonly', async (stores) => (await this.#waiting(stores, deviceId)).length);
   }
-  newest(deviceId: string, most: number): Promise<MinuteUpload[]> {
-    return this.#step('readonly', async (stores) => {
-      const wanted = (await this.#waiting(stores, deviceId)).toSorted((a, b) => b.at - a.at).slice(0, most);
-      const found = await Promise.all(wanted.map((w) => done<MinuteUpload | undefined>(stores.minutes.get(w.id))));
-      return found.filter((m) => m !== undefined);
-    });
+  times(deviceId: string): Promise<{ id: string; at: number }[]> {
+    return this.#step('readonly', async (stores) => (await this.#waiting(stores, deviceId)).toSorted((a, b) => a.at - b.at).map(({ id, at }) => ({ id, at })));
+  }
+  minute(id: string): Promise<MinuteUpload | null> {
+    return this.#step('readonly', async ({ minutes }) => await done<MinuteUpload | undefined>(minutes.get(id)) ?? null);
   }
   forgetOthers(deviceId: string): Promise<void> {
     return this.#step('readwrite', async ({ minutes, waiting, gaps }) => {
--- a/extension/src/shelf.ts
+++ b/extension/src/shelf.ts
@@ -16,8 +16,9 @@
   /** A gap that has grown since it was sent stays. */
   removeGaps(sent: readonly Gap[]): Promise<void>;
   count(deviceId: string): Promise<number>;
-  /** Newest first, for the child to see. */
-  newest(deviceId: string, most: number): Promise<MinuteUpload[]>;
+  /** When each waiting minute was, oldest first. Loads no picture. */
+  times(deviceId: string): Promise<{ id: string; at: number }[]>;
+  minute(id: string): Promise<MinuteUpload | null>;
   forgetOthers(deviceId: string): Promise<void>;
   /** The same child's laptop has a new place. What waited for the old one goes to the new. */
   refile(from: string, to: string): Promise<void>;
--- a/extension/test/memory-shelf.ts
+++ b/extension/test/memory-shelf.ts
@@ -32,9 +32,8 @@
   async gaps(deviceId: string, most: number): Promise<Gap[]> { return [...this.kept.values()].filter((g) => g.deviceId === deviceId).slice(0, most).map((g) => g.gap); }
   async removeGaps(sent: readonly Gap[]): Promise<void> { for (const g of sent) if (this.kept.get(g.id)?.gap.to === g.to) this.kept.delete(g.id); }
   async count(deviceId: string): Promise<number> { return this.#of(deviceId).length; }
-  async newest(deviceId: string, most: number): Promise<MinuteUpload[]> {
-    return this.#of(deviceId).toSorted((a, b) => b.at - a.at).slice(0, most).map((w) => this.minutes.get(w.id)!.minute);
-  }
+  async times(deviceId: string): Promise<{ id: string; at: number }[]> { return this.#of(deviceId).toSorted((a, b) => a.at - b.at).map(({ id, at }) => ({ id, at })); }
+  async minute(id: string): Promise<MinuteUpload | null> { return this.minutes.get(id)?.minute ?? null; }
   async forgetOthers(deviceId: string): Promise<void> {
     for (const [id, m] of this.minutes) if (m.waiting.deviceId !== deviceId) this.minutes.delete(id);
     for (const [id, g] of this.kept) if (g.deviceId !== deviceId) this.kept.delete(id);
--- a/extension/test/parts.test.ts
+++ b/extension/test/parts.test.ts
@@ -28,7 +28,7 @@
   expect(ids([win(1, 5000, 0, 400, 400)], [1], [])).toEqual([1]);
 });
 
-it('has a stand-in shelf that behaves', async () => { expect(await checkShelf(new MemoryShelf())).toHaveLength(14); });
+it('has a stand-in shelf that behaves', async () => { expect(await checkShelf(new MemoryShelf())).toHaveLength(15); });
 
 it('drops by number, by size and by age, oldest first', () => {
   const day = 86_400_000;
--- a/extension/test/shelf-spec.ts
+++ b/extension/test/shelf-spec.ts
@@ -31,7 +31,8 @@
   is('puts a stubborn one behind the rest', await next(), 'm2');
   await shelf.removeMinute('m2');
   is('counts what is left', await shelf.count('one'), 2);
-  is('shows the newest first', (await shelf.newest('one', 1)).map((m) => m.id), ['m3']);
+  is('lists every one that waits, oldest first', (await shelf.times('one')).map((m) => m.id), ['m1', 'm3']);
+  is('finds one by its id, or nothing', [(await shelf.minute('m3'))?.id, await shelf.minute('gone')], ['m3', null]);
   await shelf.loseMinute('m3', 'failed');
   is('leaves a gap where a minute was lost', await shelf.gaps('one', 5), [{ id: 'lost-m3', from: '2026-12-08T17:03:00.000Z', to: '2026-12-08T17:04:00.000Z', reason: 'failed' }]);
   await shelf.removeGaps(await shelf.gaps('one', 5));
--- a/extension/test/trip.test.ts	1970-01-01 00:00:00.000000000 +0000
+++ b/extension/test/trip.test.ts
@@ -0,0 +1,41 @@
+import { expect, it } from 'vitest';
+import { homework, Laptop } from './laptop.ts';
+
+const days = 24 * 60;
+it('a fortnight with no way home: two hours a day, an update on day 4, then home', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  await l.pass(1);
+  const [arrived, joined] = [l.server.minutes.length, structuredClone(l.saved.joined)];
+  l.online = false;
+  const queue: number[] = [];
+  let checksAway = 0;
+  for (let day = 1; day <= 14; day += 1) {
+    await l.pass(120);
+    expect(l.chrome.badge, 'no warning mark on the sign for being away').not.toBe('!');
+    if (day === 4) {
+      // Chrome looks by itself every five hours or so and at each sign-in. Nothing of ours is asked, and home is not needed.
+      l.chrome.fetchUpdate('0.1.1');
+      await l.worker.settled();
+      l.chrome.killWorker();
+      const before = l.shelf.minutes.size;
+      l.boot();
+      l.chrome.events.onInstalled.emit({ reason: 'update' });
+      await l.worker.settled();
+      console.log('day 4: version', l.chrome.version, 'waiting before and after the update', before, l.shelf.minutes.size);
+      expect([l.chrome.version, l.shelf.minutes.size >= before]).toEqual(['0.1.1', true]);
+      expect(l.saved.joined).toEqual(joined);
+    }
+    queue.push(l.shelf.minutes.size);
+    await l.sleep(days - 120);
+  }
+  checksAway = l.chrome.updateChecks.length;
+  console.log('waiting at the end of each day', queue.join(' '), '; update checks we asked for while away', checksAway, '; notes', JSON.stringify(l.saved.problems.map((p) => p.what)));
+  l.online = true;
+  const back = l.time;
+  await l.pass(20);
+  const times = l.server.minutes.slice(arrived).map((m) => Date.parse(m.at)).filter((t) => t < back);
+  console.log('arrived', times.length, 'oldest', ((back - times[0]!) / 86_400_000).toFixed(1), 'days; in order', times.every((t, i) => i === 0 || t >= times[i - 1]!), '; left', l.shelf.minutes.size);
+  expect(checksAway).toBe(0);
+  expect(l.shelf.minutes.size).toBe(0);
+}, 120_000);
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -11,6 +11,12 @@
   whenAway?: (localDate: string | null) => Promise<DayView | null>;
 };
 
+/** Away from the house, or home is off: the laptop cannot tell which, and neither is a fault. */
+const waitingWords = 'This laptop cannot reach home just now. That is fine. These pictures are waiting on it, and you can see every one. They go home when the laptop is back there. If one waits too long, or the laptop fills up, the oldest are deleted.';
+const nothingWaiting = 'This laptop cannot reach home just now. That is fine. No pictures are waiting on it. You can see the others when it is home.';
+/** For a page that was open when the laptop left home. */
+const staleWords = 'This laptop cannot reach home just now. That is fine. This is how things were when it last could. To see what is waiting on the laptop, open this page again.';
+
 /** The child's own day: the same strips, words and pictures that a parent gets. The extension puts it in its own page. */
 export function startChildPage({ root, call, loadPicture, banner, whenAway }: ChildPage): void {
   const page = document.createElement('div');
@@ -22,6 +28,7 @@
   let date: string | null = null;
   let problem = '';
   let away = false; // `day` holds only what has not been sent
+  let stale = false; // `day` is from home, and home has stopped answering
   let showAll = false;
   let turn = 0;
 
@@ -34,7 +41,8 @@
       <header class="hello"><h1>${day ? `${day.childName}'s pictures` : 'My pictures'}</h1>
         <p>Your laptop takes a picture each minute while you use it. Your grown-ups can see them. These are the same ones.</p></header>
       ${problem && html`<p class="alarm" role="alert">${problem} <button data-do="again">Try again</button></p>`}
-      ${!day && !problem && html`<p class="loading">One moment</p>`}
+      ${(away || stale) && html`<p class="nothing" role="status">${stale ? staleWords : day ? waitingWords : nothingWaiting}</p>`}
+      ${!day && !problem && !away && html`<p class="loading">One moment</p>`}
       ${day && html`${dateBar([day], day)}<section class="day" aria-label="My day">${drawDay(day, { owner: 'me', showAll })}</section>${drawKey()}`}
       <section class="told"><h2>What this laptop does</h2><ul>
         ${[...notice(day?.keptDays ?? null), 'A gap does not mean you did anything wrong.'].map((line) => html`<li>${line}</li>`)}</ul>
@@ -47,23 +55,27 @@
     if (!whenAway || (day && !away)) return;
     const kept = await whenAway(date).catch((error: unknown) => { console.error(error); return null; });
     if (!kept || !stillWanted()) return;
-    [day, away, problem] = [kept, true, why + ' These are the newest ones still waiting to go home.'];
+    [day, away, problem] = [kept, true, why];
     draw();
   }
   async function refresh(): Promise<void> {
     const mine = ++turn;
     let answered = false;
     // Away from the house an address can swallow the question, and it takes twenty seconds to give up.
-    const slow = setTimeout(() => { void showWaiting('Home is slow to answer. It is not your fault.', () => mine === turn && !answered); }, 1500);
+    const slow = setTimeout(() => { void showWaiting('', () => mine === turn && !answered); }, 1500);
     try {
       const next = await call('myDay', { localDate: date });
       if (mine !== turn) return;
-      [day, problem, away] = [next, '', false];
+      [day, problem, away, stale] = [next, '', false, false];
       viewer.refresh(next);
     } catch (error) {
       if (mine !== turn) return;
       console.error(error);
-      problem = error instanceof ApiError && error.code === 'unauthorised'
+      const unreached = error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError');
+      stale = unreached && day !== null && !away;
+      if (stale) problem = '';
+      else if (unreached) [away, problem] = [true, ''];
+      else problem = error instanceof ApiError && error.code === 'unauthorised'
         ? 'This laptop is not joined up any more. Please tell a grown-up.' : 'We cannot get your pictures right now. It is not your fault.';
       await showWaiting(problem, () => mine === turn);
     } finally { answered = true; clearTimeout(slow); }
@@ -76,7 +88,8 @@
       case 'open': if (day) viewer.open(day, pressed.dataset.where!.split('/')[1]!, pressed.dataset.stop!); break;
       case 'find': findInStrip(pressed); break;
       case 'more': showAll = true; draw(); break;
-      case 'date': date = pressed.dataset.date || null; showAll = false; void refresh(); break;
+      // A day from home cannot be turned over while home is out of reach. Show what the laptop has instead.
+      case 'date': if (stale) [day, stale] = [null, false]; date = pressed.dataset.date || null; showAll = false; void refresh(); break;
       case 'again': void refresh(); break;
     }
   });
--- a/release/test/spare.test.ts	1970-01-01 00:00:00.000000000 +0000
+++ b/release/test/spare.test.ts
@@ -0,0 +1,74 @@
+import { generateKeyPairSync } from 'node:crypto';
+import { Release } from '@leftajar/contract';
+import { spawnSync } from 'node:child_process';
+import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join } from 'node:path';
+import { afterEach, beforeEach, describe, expect, test } from 'vitest';
+import { manifestUpdateUrl, problemsIn } from '../src/check-package.ts';
+import { signCrx } from '../src/crx.ts';
+import { createKey, extensionIdOf, readKey } from '../src/key.ts';
+import { NotStaged } from '../src/records.ts';
+import { promote, release, restage, undo, type Workspace } from '../src/release.ts';
+import { openCrx } from '../src/verify.ts';
+import { withVersion, workspace } from '../src/workspace.ts';
+import { zip } from '../src/zip.ts';
+
+let home: string;
+beforeEach(() => {
+  home = mkdtempSync(join(tmpdir(), 'leftajar-release-'));
+  const extensionId = createKey(join(home, 'test.pem'));
+  writeFileSync(join(home, 'names.txt'), '# children\nBartholomew\n');
+  setSettings({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1', 'child-2'], extensionId, signingKey: join(home, 'test.pem'), neverShip: join(home, 'names.txt') });
+});
+afterEach(() => rmSync(home, { recursive: true }));
+
+const setSettings = (changes: object): void => {
+  const path = join(home, 'settings.json');
+  writeFileSync(path, JSON.stringify({ ...(existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}), ...changes }));
+};
+const text = (path: string): string => readFileSync(join(home, path), 'utf8');
+const inChannel = (channel: string) => Release.parse(JSON.parse(text(`staged/${channel}/release.json`)));
+/** Every file and its bytes, to show that a refusal changed nothing. */
+const everything = (): string => JSON.stringify(readdirSync(home, { recursive: true }).map(String).sort()
+  .map((name) => [name, statSync(join(home, name)).isFile() ? readFileSync(join(home, name)).toString('base64') : '']));
+
+const manifest = { manifest_version: 3, name: 'Leftajar', minimum_chrome_version: '140', background: { service_worker: 'background.js' } };
+class Fake implements Workspace {
+  at = '0.1.0';
+  code = 'console.log("first")';
+  extra: Record<string, unknown> = {};
+  broken = false;
+  builds = 0;
+  version(): string { return this.at; }
+  setVersion(version: string): void { this.at = version; }
+  test(): void { if (this.broken) throw new Error('npm run test failed'); }
+  build(): Map<string, Buffer> {
+    this.builds += 1;
+    return new Map([['manifest.json', Buffer.from(JSON.stringify({ ...manifest, version: this.at, ...this.extra }))], ['background.js', Buffer.from(this.code)]]);
+  }
+}
+
+
+test('a spare: the version before last, signed under a newer number, in a folder no laptop follows', () => {
+  const w = new Fake();
+  setSettings({ channels: ['trial', 'child-1', 'child-2', 'spare'] });
+  release(home, w, 'patch'); promote(home, 'child-1');
+  w.code = 'console.log("second")';
+  release(home, w, 'patch'); promote(home, 'child-1');
+  promote(home, 'spare');
+  const made = undo(home, w, '0.1.0', ['spare']);
+  console.log('spare', inChannel('spare').version, 'code of', JSON.stringify(JSON.parse(text('history.json')).releases.at(-1).codeOf), '; child-1', inChannel('child-1').version, '; trial', inChannel('trial').version, '; channels touched', made.channels.join());
+  expect([inChannel('spare').version, inChannel('child-1').version, inChannel('trial').version]).toEqual(['0.1.2', '0.1.1', '0.1.1']);
+  expect(openCrx(readFileSync(join(home, 'staged/spare/leftajar-0.1.2.crx'))).files.get('background.js')!.toString()).toContain('first');
+  // The same signed file from any other address: only update.xml names a place.
+  expect(text('staged/spare/update.xml')).toContain('codebase=');
+  const elsewhere = text('staged/spare/update.xml').replaceAll('https://jar.home.example/update/spare/', 'https://quiet-otter-41.example/');
+  console.log(elsewhere.split('\n')[3]);
+  expect(elsewhere).toContain('codebase="https://quiet-otter-41.example/leftajar-0.1.2.crx"');
+  // The next ordinary release passes it, so a laptop that took the spare is not stuck there.
+  w.code = 'console.log("third")';
+  release(home, w, 'patch');
+  console.log('next release', inChannel('trial').version);
+  expect(inChannel('trial').version).toBe('0.1.3');
+});
```

## Appendix B: patch for the 0.2 lab copy

Against `leftajar-next/trial`. From inside that folder: `patch -p1`.

```diff
diff --git a/extension/src/address.ts b/extension/src/address.ts
--- a/extension/src/address.ts
+++ b/extension/src/address.ts
@@ -2,7 +2,7 @@ import * as z from 'zod';
 import { within } from './small.ts';
 import type { Saved } from './state.ts';
 
-const Managed = z.object({ serverUrl: z.string().optional().catch(undefined), laptopName: z.string().optional().catch(undefined) });
+const Managed = z.object({ serverUrl: z.string().optional().catch(undefined), laptopName: z.string().optional().catch(undefined), limitsOffUntil: z.string().optional().catch(undefined) });
 /**
  * From the family's Google Admin settings. Empty on a laptop that has none. Throws if Chrome does not say: on a computer
  * with its processor full, Chromium left this unanswered for as long as we watched.
diff --git a/extension/src/day.ts b/extension/src/day.ts
--- a/extension/src/day.ts
+++ b/extension/src/day.ts
@@ -1,10 +1,11 @@
-import { createClient, fetchPicture, localDate, type Call, type DayView, type Minute } from '@leftajar/contract';
+import { createClient, fetchPicture, type Call } from '@leftajar/contract';
 import { startChildPage } from '@leftajar/parent';
 import { connection } from './address.ts';
 import { DatabaseShelf } from './shelf-database.ts';
 import { myControls } from './my-controls.ts';
 import { ourFetch } from './small.ts';
 import { readSaved } from './state.ts';
+import { waitingDays } from './waiting-days.ts';
 
 /** My pictures. parent/ draws it, so the child and the parent see one day in the same words. */
 async function start(): Promise<void> {
@@ -15,35 +16,13 @@ async function start(): Promise<void> {
   const link = { ...to, fetch: ourFetch };
   const client = createClient(link);
   const call: Call = (name, input) => client(name, input, AbortSignal.timeout(20_000));
-  /** Pictures still on this laptop, by id. */
-  const here = new Map<string, { full: string; small: string | null }>();
-
-  async function whenAway(wanted: string | null): Promise<DayView | null> {
-    const { keptDays } = saved;
-    const shelf = new DatabaseShelf();
-    const [waiting, unsent] = [(await shelf.newest(deviceId, 30)).reverse(), await shelf.gaps(deviceId, 500)];
-    const oldest = waiting[0];
-    if (keptDays === null || !oldest) return null;
-    // The server knows the household's time zone. Without it, this laptop's will do.
-    const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
-    const today = localDate(new Date(Date.now() + saved.clockOffsetMs).toISOString(), timeZone);
-    const days = [...new Set(waiting.map((m) => localDate(m.at, timeZone)))].reverse();
-    const shown = wanted ?? today;
-    const minutes = waiting.filter((m) => localDate(m.at, timeZone) === shown).map((m): Minute => ({ ...m, windows: m.windows.map((w) => {
-      if (!w.pictured) return w;
-      const { id, takenAt, full, small } = w.picture;
-      here.set(id, { full, small });
-      return { ...w, picture: { id, takenAt, hasSmall: small !== null } };
-    }) }));
-    // Missed minutes count here too, or this would look like one unbroken run.
-    const gaps = unsent.filter((g) => Date.parse(g.to) > Date.parse(oldest.at) && localDate(g.from, timeZone) === shown).map(({ from, to, reason }) => ({ from, to, reason }));
-    return { childName, localDate: shown, today, days, timeZone, keptDays, laptops: [{ deviceId, name: 'This laptop', minutes, gaps }] };
-  }
+  // Without the household's time zone, this laptop's will do.
+  const waiting = saved.keptDays === null ? null : waitingDays(new DatabaseShelf(), { deviceId, childName, keptDays: saved.keptDays, clockOffsetMs: saved.clockOffsetMs, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, now: () => Date.now() });
 
   startChildPage({
-    root: document.getElementById('app')!, call, whenAway, controls: myControls(deviceId),
+    root: document.getElementById('app')!, call, whenAway: async (date) => await waiting?.day(date) ?? null, controls: myControls(deviceId),
     loadPicture: async (id, size) => {
-      const kept = here.get(id)?.[size];
+      const kept = await waiting?.picture(id, size);
       return kept ? new Blob([Uint8Array.from(atob(kept), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }) : fetchPicture(link, id, size, AbortSignal.timeout(20_000));
     },
   });
diff --git a/extension/src/enforce/judge.ts b/extension/src/enforce/judge.ts
--- a/extension/src/enforce/judge.ts
+++ b/extension/src/enforce/judge.ts
@@ -3,6 +3,7 @@ import { usedNow } from '@leftajar/rules';
 import { isAlone, isAtHome, onePage, straightened } from './address.ts';
 import type { Claimed, State } from './state.ts';
 import type { Why } from './cover-words.ts';
+import { isOff, lifted } from './trip.ts';
 
 export type Judged = Omit<Verdict, 'shut'> & { shut: Why | null; /** Asked with this. null when nobody was asked. */ question: Question | null; claim: Claimed | null };
 export type Judge = {
@@ -24,7 +25,11 @@ export function judgeAt(state: State, now: number, decide: Decide): Judge {
   const { data } = state;
   const at = new Date(now).toISOString();
   const zone = data.rules[0]?.timeZone;
-  const rules = zone ? rulesFor(data.rules, playDay(at, zone)) : null;
+  const off = isOff(data.limitsOffUntil, playDay(at, zone ?? 'Europe/London'));
+  const saved = zone ? rulesFor(data.rules, playDay(at, zone)) : null;
+  const rules = saved && off ? lifted(saved) : saved;
+  /** With the limits off, rules we cannot read are no reason to shut anything. */
+  const broken = state.broken && !off;
   const used = zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null;
   const sites = rules?.sites ?? state.salvaged;
   const running = data.claims.filter((c) => c.claim.finishedAt === null);
@@ -44,16 +49,16 @@ export function judgeAt(state: State, now: number, decide: Decide): Judge {
     return { ...verdict, buttons: verdict.site === 'play' && !isAlone(url) ? [] : verdict.buttons, question, claim };
   }
   return {
-    rules, broken: state.broken, sites,
+    rules, broken, sites,
     heldWork: (url) => data.work.some((site) => covers(site, url)),
     of(address) {
       const url = destination(address);
       // First, whatever the rules say and whether or not they work.
       if (readAddress(url).kind === 'system') return without('ours', null);
       if (isHelpSite(url)) return without('help', null);
-      if (!rules && !state.broken) return without(closest(builtInSites, url)?.kind ?? 'neutral', null);
+      if (!rules && !broken) return without(closest(builtInSites, url)?.kind ?? 'neutral', null);
       try {
-        if (state.broken) throw new Error('The saved rules cannot be read');
+        if (broken) throw new Error('The saved rules cannot be read');
         const other = straightened(url);
         return [one(url), ...(other === null ? [] : [one(other)])].reduce((a, b) => (strictness(b) > strictness(a) ? b : a));
       } catch (error) {
diff --git a/extension/src/enforce/link.ts b/extension/src/enforce/link.ts
--- a/extension/src/enforce/link.ts
+++ b/extension/src/enforce/link.ts
@@ -41,7 +41,9 @@ export async function talk(tools: Tools, waitSeconds: number): Promise<'told' |
     tools.sure.now = false;
     // A server from before 0.2. Pictures and updates carry on, and we keep what we hold.
     if (error instanceof ApiError && error.code === 'not-found') return 'old-server';
-    if (!(error instanceof TypeError)) await tools.change((s) => { s.data.trouble = 'Talking to home: ' + plain(error); }); // being away is no trouble
+    // Being away is no trouble. Some networks refuse the address, and others never answer.
+    const away = error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError');
+    if (!away) await tools.change((s) => { s.data.trouble = 'Talking to home: ' + plain(error); });
     return 'away';
   }
 }
diff --git a/extension/src/enforce/my-time.ts b/extension/src/enforce/my-time.ts
--- a/extension/src/enforce/my-time.ts
+++ b/extension/src/enforce/my-time.ts
@@ -2,6 +2,7 @@ import { isHelpSite, playDay, type Ask, type Claim } from '@leftajar/contract';
 import { usedNow } from '@leftajar/rules';
 import type { MyTime } from './messages.ts';
 import type { Asked, Data } from './state.ts';
+import { isOff, lifted } from './trip.ts';
 
 const week = 7 * 24 * 60 * 60_000;
 /** Still waiting for a grown-up. More minutes are asked for today; a site is forgotten at home after a week. Then the child may ask again. */
@@ -15,7 +16,7 @@ export function myTime(data: Data, now: number): MyTime {
   const zone = data.rules[0]?.timeZone;
   const day = playDay(at, zone ?? 'Europe/London');
   return {
-    at, day, rules: data.rules, orders: data.orders, used: zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null,
+    at, day, rules: isOff(data.limitsOffUntil, day) ? data.rules.map(lifted) : data.rules, orders: data.orders, used: zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null,
     asks: data.asks.filter((a) => (a.answer ? playDay(a.answer.at, zone ?? 'Europe/London') === day : isWaiting(a, now, zone ?? 'Europe/London'))).slice(-5).map(({ ask, unsent, answer }) => ({ ask, sent: !unsent, answer })),
   };
 }
diff --git a/extension/src/enforce/state.ts b/extension/src/enforce/state.ts
--- a/extension/src/enforce/state.ts
+++ b/extension/src/enforce/state.ts
@@ -41,6 +41,8 @@ const Shape = z.object({
   grace: z.object({ tab: z.number(), url: z.string(), until: Millis }).nullable().catch(null),
   /** Sites a parent opened as something other than play. An order goes when it is over, and the child's work may still be there. */
   work: list(z.object({ id: Id, domain: z.string(), path: z.string().nullable(), until: Millis })),
+  /** Set in Google's settings by a parent. See trip.ts. */
+  limitsOffUntil: z.string().nullable().catch(null),
   /** For a grown-up mending this. Never says which page. */
   trouble: z.string().nullable().catch(null),
 });
diff --git a/extension/src/enforce/trip.ts b/extension/src/enforce/trip.ts
new file mode 100644
--- /dev/null
+++ b/extension/src/enforce/trip.ts
@@ -0,0 +1,17 @@
+import { addDays, LocalDate, type RulesDraft } from '@leftajar/contract';
+
+/**
+ * "No limits until the end of this day." A parent sets it in Google's settings, which reach the laptop wherever it has internet.
+ * It is a person's decision with an end. That home is out of reach is never a reason to open anything: a child can turn the Wi-Fi off.
+ */
+export const mostDays = 31;
+/** A slip, such as the wrong year, is no date at all. */
+export const isOff = (until: string | null, today: string): boolean =>
+  until !== null && LocalDate.safeParse(until).success && today <= until && until <= addDays(today, mostDays);
+
+/** The family's own rules with the limits lifted. A site the parents shut stays shut. The only place that says what "off" means. */
+export function lifted<R extends RulesDraft>(rules: R): R {
+  const day = { funMinutes: 1440, funOpens: '04:00', laptopOpens: null };
+  const night = { funCloses: '23:59', laptopCloses: null };
+  return { ...rules, unlisted: rules.unlisted === 'ask' ? 'either' : rules.unlisted, days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } };
+}
diff --git a/extension/src/enforce/words.ts b/extension/src/enforce/words.ts
--- a/extension/src/enforce/words.ts
+++ b/extension/src/enforce/words.ts
@@ -26,6 +26,8 @@ export function whenAt(instant: string, now: string, timeZone: string): string {
   const clock = clockAt(instant, timeZone);
   return days === 0 ? clock : days === 1 ? clock + ' tomorrow' : clock + ' on ' + new Date(then).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
 }
+export const limitsOff = (until: string): string => `Your grown-ups have turned the limits off until the end of ${new Date(until).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}. Pictures carry on.`;
+export const limitsBack = 'Your usual limits are back.';
 /** A parent's order, told to the child. */
 export function news({ by, what }: Order, now: string, timeZone: string): string {
   const until = (to: string): string => whenAt(to, now, timeZone);
diff --git a/extension/src/enforce/worker.ts b/extension/src/enforce/worker.ts
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -1,10 +1,10 @@
-import { Ask, Claim, destination, isHelpSite, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
+import { Ask, Claim, destination, isHelpSite, playDay, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
 import { finished, look as readClock, note, timeOf, warn, type Reading } from '@leftajar/rules';
 import { finish, moveAlong, press, sayWhatFor } from './claims.ts';
 import { isAtHome } from './address.ts';
 import { deliver, forPage, type Told } from './deliver.ts';
 import { judgeAt, type Judge, type Judged } from './judge.ts';
-import { askTheTime, sendAsks, sendClaims, talk, type Line } from './link.ts';
+import { addNews, askTheTime, sendAsks, sendClaims, talk, type Line } from './link.ts';
 import { isUsed, look, type OpenTab, type Seen } from './look.ts';
 import type { Act, ForPage, FromOurs, FromPage, Reply, Say, View } from './messages.ts';
 import { keepAsk, keepClaim, myTime } from './my-time.ts';
@@ -12,7 +12,8 @@ import { apply, compile } from './network.ts';
 import { notOpen } from './network-name.ts';
 import { plain, within } from './small.ts';
 import { State } from './state.ts';
-import { warning } from './words.ts';
+import { limitsBack, limitsOff, warning } from './words.ts';
+import { isOff } from './trip.ts';
 import { viewOf } from './view.ts';
 
 export type Deps = {
@@ -21,6 +22,8 @@ export type Deps = {
   line: () => Promise<Line | null>;
   /** The heartbeat's idea of the server's time, used until a check-in says better. */
   serverOffsetMs: () => Promise<number>;
+  /** The date in Google's settings up to which a parent wants no limits, or null. Throws if Chrome does not say. */
+  limitsOffUntil?: () => Promise<string | null>;
   now?: () => number;
   steady?: () => number;
   /** How long home may hold a check-in open. */
@@ -209,6 +212,8 @@ export function startEnforcing(deps: Deps): Enforcer {
   let talking = false;
   let again = false;
   let quietUntil = 0;
+  /** Did the last talk fail to reach home? Used for words only. It must never open or shut anything: a child can turn the Wi-Fi off. */
+  let outOfReach = false;
   /** By the steady clock: when a talk last began, and until when home is taken to be out of reach. */
   let talkedAt = -Infinity;
   let awayUntil = 0;
@@ -235,6 +240,7 @@ export function startEnforcing(deps: Deps): Enforcer {
         const ended = await talk(tools, hold);
         // Asking an old server twice a minute what it cannot know helps nobody.
         if (ended === 'old-server') quietUntil = read().steady + 10 * minute;
+        outOfReach = ended === 'away';
         if (ended === 'away') awayUntil = read().steady + 10_000;
         lookSoon();
         again = ended === 'told' && hold > 0;
@@ -243,6 +249,23 @@ export function startEnforcing(deps: Deps): Enforcer {
     })());
   }
 
+  /** If Chrome will not say, what it said last stands. */
+  async function askGoogle(): Promise<void> {
+    if (!deps.limitsOffUntil) return;
+    const until = await deps.limitsOffUntil().catch(() => undefined);
+    if (until === undefined) return;
+    const changed = await queue(async ({ data }) => {
+      if (until === data.limitsOffUntil) return false;
+      const now = data.clock ? timeOf(readClock(data.clock, read())) : read().wall + await deps.serverOffsetMs();
+      const today = playDay(new Date(now).toISOString(), data.rules[0]?.timeZone ?? 'Europe/London');
+      const [was, is] = [isOff(data.limitsOffUntil, today), isOff(until, today)];
+      data.limitsOffUntil = until;
+      if (data.rules.length > 0 && (was || is)) addNews(data, 'limits-' + (is ? until : 'back-' + today), now, is ? limitsOff(until!) : limitsBack);
+      return true;
+    });
+    if (changed) lookSoon();
+  }
+
   /** From a page in use. Chrome's alarms stop for good when the laptop's clock is put back, and then this is all that is left. */
   function talkIfQuiet(): void { const { steady } = read(); if (steady >= awayUntil && steady - talkedAt > 25_000) talkSoon(); }
 
@@ -263,7 +286,7 @@ export function startEnforcing(deps: Deps): Enforcer {
         break;
       case 'finish': if (j.claim) finish(j.claim, now); said = 'Finished.'; break;
       case 'words': if (j.claim) sayWhatFor(j.claim, what.words); said = 'Thank you.'; break;
-      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).catch(() => undefined)); said = 'Asked. The answer will pop up here.'; break;
+      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).catch(() => undefined)); said = outOfReach ? 'Kept, but not sent yet. This laptop cannot reach home from here. You can go and ask them now.' : 'Asked. The answer will pop up here. You can go and ask them too.'; break;
     }
     await review(s);
     return said;
@@ -318,7 +341,7 @@ export function startEnforcing(deps: Deps): Enforcer {
     answer.then((value) => { reply({ ok: true, value }); }, (error: unknown) => { reply({ ok: false, message: plain(error) }); });
     return true;
   });
-  chrome.alarms.onAlarm.addListener(({ name }) => { if (name === tick || name === next) { lookSoon(); talkSoon(); } });
+  chrome.alarms.onAlarm.addListener(({ name }) => { if (name === tick || name === next) { lookSoon(); talkSoon(); } if (name === tick) background(askGoogle()); });
   chrome.tabs.onActivated.addListener(lookSoon);
   chrome.tabs.onUpdated.addListener((_id, change) => { if (change.url !== undefined || change.audible !== undefined || change.status !== undefined) lookSoon(); });
   chrome.tabs.onRemoved.addListener((id) => { pagesTold.delete(id); lookSoon(); });
@@ -327,7 +350,7 @@ export function startEnforcing(deps: Deps): Enforcer {
   chrome.webNavigation.onHistoryStateUpdated.addListener(({ frameId }) => { if (frameId === 0) lookSoon(); });
   chrome.webNavigation.onReferenceFragmentUpdated.addListener(({ frameId }) => { if (frameId === 0) lookSoon(); });
   chrome.idle.onStateChanged.addListener(lookSoon);
-  const begin = (): void => { lookSoon(); talkSoon(); };
+  const begin = (): void => { background(askGoogle()); lookSoon(); talkSoon(); };
   chrome.runtime.onStartup.addListener(begin);
   chrome.runtime.onInstalled.addListener(begin);
   begin();
diff --git a/extension/src/index.ts b/extension/src/index.ts
--- a/extension/src/index.ts
+++ b/extension/src/index.ts
@@ -1,7 +1,7 @@
 // The service worker. Everything here runs again each time Chrome wakes it, so it only wires the real browser in.
 import { createClient } from '@leftajar/contract';
 import { decide } from '@leftajar/rules';
-import { connection } from './address.ts';
+import { connection, managedSettings } from './address.ts';
 import { startEnforcing, type Enforcer } from './enforce/worker.ts';
 import { shrink } from './shrink.ts';
 import { DatabaseShelf } from './shelf-database.ts';
@@ -23,6 +23,7 @@ try {
       const at = await connection(saved);
       return at && saved.joined ? { deviceId: saved.joined.deviceId, call: createClient({ ...at, fetch: ourFetch }) } : null;
     },
+    limitsOffUntil: async () => (await managedSettings()).limitsOffUntil ?? null,
     serverOffsetMs: async () => (await readSaved()).clockOffsetMs,
   });
 } catch (error) { console.warn('The limits did not start: ' + words(error)); }
diff --git a/extension/src/shelf-database.ts b/extension/src/shelf-database.ts
--- a/extension/src/shelf-database.ts
+++ b/extension/src/shelf-database.ts
@@ -157,6 +157,12 @@ export class DatabaseShelf implements Shelf {
       return found.filter((m) => m !== undefined);
     });
   }
+  times(deviceId: string): Promise<{ id: string; at: number }[]> {
+    return this.#step('readonly', async (stores) => (await this.#waiting(stores, deviceId)).map(({ id, at }) => ({ id, at })).sort((a, b) => a.at - b.at));
+  }
+  one(id: string): Promise<MinuteUpload | null> {
+    return this.#step('readonly', async ({ minutes }) => await done<MinuteUpload | undefined>(minutes.get(id)) ?? null);
+  }
   forgetOthers(deviceId: string): Promise<void> {
     return this.#step('readwrite', async ({ minutes, waiting, gaps, words }) => {
       for (const w of await done<KeptWords[]>(words.getAll())) if (w.deviceId !== deviceId) words.delete(w.id);
diff --git a/extension/src/shelf.ts b/extension/src/shelf.ts
--- a/extension/src/shelf.ts
+++ b/extension/src/shelf.ts
@@ -31,6 +31,9 @@ export type Shelf = {
   count(deviceId: string): Promise<number>;
   /** Newest first, for the child to see. */
   newest(deviceId: string, most: number): Promise<MinuteUpload[]>;
+  /** When each one was, oldest first, without loading a picture. */
+  times(deviceId: string): Promise<{ id: string; at: number }[]>;
+  one(id: string): Promise<MinuteUpload | null>;
   forgetOthers(deviceId: string): Promise<void>;
 };
 
diff --git a/extension/src/waiting-days.ts b/extension/src/waiting-days.ts
new file mode 100644
--- /dev/null
+++ b/extension/src/waiting-days.ts
@@ -0,0 +1,49 @@
+import { localDate, type DayView, type Minute, type MinuteUpload } from '@leftajar/contract';
+import type { Shelf } from './shelf.ts';
+
+type Whose = { deviceId: string; childName: string; keptDays: number; clockOffsetMs: number; /** The household's, once home has said it. */ timeZone: string; now: () => number };
+/**
+ * What has not gone home yet, a day at a time, so that a child and a grown-up can look together with home out of reach.
+ * Full pictures are not held: a day of them is tens of megabytes. Each is fetched when somebody opens it.
+ */
+export function waitingDays(shelf: Shelf, { deviceId, childName, keptDays, clockOffsetMs, timeZone, now }: Whose) {
+  /** Minutes already read, without their full pictures, so that looking again each minute costs only the new one. */
+  const read = new Map<string, MinuteUpload>();
+  const where = new Map<string, string>();
+  const dayOf = (at: number): string => localDate(new Date(at).toISOString(), timeZone);
+
+  async function light(id: string): Promise<MinuteUpload | null> {
+    const kept = read.get(id);
+    if (kept) return kept;
+    const minute = await shelf.one(id);
+    if (!minute) return null;
+    const thin = { ...minute, windows: minute.windows.map((w) => (w.pictured ? { ...w, picture: { ...w.picture, full: '' } } : w)) };
+    for (const w of thin.windows) if (w.pictured) where.set(w.picture.id, id);
+    read.set(id, thin);
+    return thin;
+  }
+  return {
+    async day(wanted: string | null): Promise<DayView | null> {
+      const times = await shelf.times(deviceId);
+      if (times.length === 0) return null;
+      const today = dayOf(now() + clockOffsetMs);
+      const shown = wanted ?? today;
+      const minutes: Minute[] = [];
+      for (const { id } of times.filter((t) => dayOf(t.at) === shown)) {
+        const minute = await light(id);
+        if (minute) minutes.push({ ...minute, windows: minute.windows.map((w) => (w.pictured ? { ...w, picture: { id: w.picture.id, takenAt: w.picture.takenAt, hasSmall: w.picture.small !== null } } : w)) });
+      }
+      // Missed minutes count here too, or this would look like one unbroken run.
+      const gaps = (await shelf.gaps(deviceId, 500)).filter((g) => Date.parse(g.to) > times[0]!.at && localDate(g.from, timeZone) === shown).map(({ from, to, reason }) => ({ from, to, reason }));
+      return { childName, localDate: shown, today, days: [...new Set(times.map((t) => dayOf(t.at)))].reverse(), timeZone, keptDays, laptops: [{ deviceId, name: 'This laptop', minutes, gaps }] };
+    },
+    /** null if it is not here: then home has it. */
+    async picture(id: string, size: 'full' | 'small'): Promise<string | null> {
+      const minuteId = where.get(id);
+      if (minuteId === undefined) return null;
+      const minute = size === 'small' ? read.get(minuteId) : await shelf.one(minuteId);
+      const found = minute?.windows.find((w) => w.pictured && w.picture.id === id);
+      return found?.pictured ? found.picture[size] || null : null;
+    },
+  };
+}
diff --git a/extension/static/managed-schema.json b/extension/static/managed-schema.json
--- a/extension/static/managed-schema.json
+++ b/extension/static/managed-schema.json
@@ -2,6 +2,7 @@
   "type": "object",
   "properties": {
     "serverUrl": { "type": "string", "description": "Address of the home server, https only. Wins over one typed at the laptop." },
-    "laptopName": { "type": "string", "description": "What parents call this laptop. Can be changed when it is joined." }
+    "laptopName": { "type": "string", "description": "What parents call this laptop. Can be changed when it is joined." },
+    "limitsOffUntil": { "type": "string", "description": "For a trip, or when home is broken: no limits up to the end of this day, written 2027-07-26. At most 31 days ahead. Take it out again afterwards." }
   }
 }
diff --git a/extension/test/away.test.ts b/extension/test/away.test.ts
new file mode 100644
--- /dev/null
+++ b/extension/test/away.test.ts
@@ -0,0 +1,33 @@
+import { expect, it } from 'vitest';
+import { homework, Laptop } from './laptop.ts';
+
+const day = 86_400_000;
+it('SEEN: a fortnight out of reach, an hour a day. The last week arrives at its true times, no update is asked for until home answers, then once', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  await l.pass(2);
+  const sent = l.server.minutes.length;
+  l.server.newestVersion = '0.1.1';
+  l.online = false;
+  const left = l.time;
+  let taken = 0;
+  for (let n = 0; n < 14; n += 1) {
+    if (n > 0) await l.sleep(Math.round((left + n * day - l.time) / 60_000));
+    const before = l.shelf.minutes.size;
+    await l.pass(60);
+    taken += l.shelf.minutes.size - before;
+    expect(l.chrome.badge ?? '').not.toBe('!');
+  }
+  expect(l.chrome.updateChecks).toEqual([]);
+  expect(l.saved.problems).toEqual([]);
+  await l.sleep(Math.round((left + 14 * day - l.time) / 60_000));
+  l.online = true;
+  await l.pass(20);
+  const arrived = l.server.minutes.slice(sent);
+  const ages = arrived.map((m) => (l.time - Date.parse(m.at)) / day);
+  console.log(JSON.stringify({ taken, arrived: arrived.length, oldestDays: Math.max(...ages), waiting: l.shelf.minutes.size, checks: l.chrome.updateChecks.length, problems: l.saved.problems.map((p) => p.what) }));
+  expect(l.shelf.minutes.size).toBe(0);
+  expect(l.chrome.updateChecks).toHaveLength(1);
+  expect(arrived.length).toBeGreaterThan(350);
+  expect(Math.max(...ages)).toBeLessThan(7.05);
+});
diff --git a/extension/test/enforce/away.test.ts b/extension/test/enforce/away.test.ts
new file mode 100644
--- /dev/null
+++ b/extension/test/enforce/away.test.ts
@@ -0,0 +1,128 @@
+import { exampleRules } from '@leftajar/contract/example';
+import { expect, onTestFinished, test } from 'vitest';
+import { draftOf, openHome } from './home.ts';
+import { hamsters, homework, Laptop, cloudgame, said, told } from './laptop.ts';
+
+const { juniper } = exampleRules;
+const portal = 'http://connectivitycheck.gstatic.com/generate_204';
+const view = async (l: Laptop, url: string) => { const r = await l.chrome.send({ kind: 'leftajar-ours', url, do: { what: 'view' } }); return (r as { value: { cover: { title: string } | null; trouble: string | null } }).value; };
+
+test('SEEN: a Wi-Fi sign-in page is shut while fun is shut, whatever a site on no list is', async () => {
+  const found: Record<string, string | null> = {};
+  for (const unlisted of ['either', 'just-play', 'ask'] as const) {
+    const l = new Laptop({ rules: [{ ...juniper, unlisted }] });
+    l.time = Date.parse('2026-12-08T20:30:00Z');
+    const tab = l.chrome.open(homework);
+    await l.boot();
+    l.chrome.go(tab, portal);
+    found[unlisted] = tab.url === portal ? null : (await view(l, portal)).cover!.title;
+  }
+  expect(found).toEqual({ either: 'Fun is closed now', 'just-play': 'Fun is closed now', ask: 'This site needs a yes first' });
+});
+test('home that never answers is no fault to show a child', async () => {
+  const l = new Laptop({ rules: [juniper] });
+  l.line = async () => { throw new DOMException('signal timed out', 'TimeoutError'); };
+  l.chrome.open(cloudgame);
+  await l.boot();
+  await l.pass(120);
+  expect(l.saved.trouble ?? null).toBeNull();
+});
+test('an ask made out of reach says so, and does not promise an answer here', async () => {
+  const l = new Laptop({ rules: [{ ...juniper, unlisted: 'ask' }] });
+  l.chrome.open(hamsters);
+  await l.boot();
+  await l.pass(60);
+  const reply = await l.chrome.send({ kind: 'leftajar-ours', url: hamsters, do: { what: 'ask', for: 'site', words: null } });
+  expect(reply).toMatchObject({ ok: true, value: 'Kept, but not sent yet. This laptop cannot reach home from here. You can go and ask them now.' });
+});
+test('SEEN: a fortnight out of reach. Each day has its own fun, homework never shuts, and the counts of the last week go home', async () => {
+  const l = new Laptop({});
+  const home = await openHome(() => l.time);
+  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
+  const place = await home.join();
+  l.line = async () => place;
+  const alex = await home.parent();
+  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(juniper), days: { school: { ...juniper.days.school, funMinutes: 5 }, weekend: { ...juniper.days.weekend, funMinutes: 5 }, holiday: { ...juniper.days.holiday, funMinutes: 5 } } } });
+  const game = l.chrome.open(cloudgame);
+  await l.boot();
+  await l.pass(60);
+  home.net.online = false;
+  const days: string[][] = [];
+  for (let day = 0; day < 14; day += 1) {
+    if (day > 0) await l.sleep(Math.round((Date.parse('2026-12-08T17:00:00Z') + day * 86_400_000 - l.time) / 60_000));
+    l.chrome.show(game);
+    await l.pass(3 * 60);
+    const early = told(game)?.cover?.title ?? 'open';
+    await l.pass(3 * 60);
+    const late = told(game)?.cover?.title ?? 'open';
+    l.chrome.go(game, homework); await l.look();
+    days.push([early, late, told(game)?.cover?.title ?? (game.url === homework ? 'homework open' : 'homework SHUT')]);
+    l.chrome.go(game, cloudgame); if (game.url !== cloudgame) l.chrome.slip(game, cloudgame);
+  }
+  expect(days).toEqual(Array(14).fill(['open', "Today's fun time is used up", 'homework open']));
+  home.net.online = true;
+  await l.pass(120);
+  expect(l.saved.unsent).toEqual([]);
+  expect(l.saved.trouble).toBeNull();
+});
+
+const off = async (l: Laptop, until: string | null | undefined): Promise<void> => { l.limitsOffUntil = until; await l.pass(31); };
+test('a date in Google\'s settings lifts the limits with home out of reach, says so once, and ends by itself', async () => {
+  const l = new Laptop({ rules: [{ ...juniper, unlisted: 'ask', sites: [...juniper.sites, { domain: 'shut.example', path: null, kind: 'closed' }] }] });
+  l.time = Date.parse('2026-12-08T20:30:00Z');
+  const tab = l.chrome.open(cloudgame);
+  await l.boot();
+  l.chrome.go(tab, cloudgame);
+  expect(tab.url).not.toBe(cloudgame);
+  await off(l, '2026-12-09');
+  for (const url of [cloudgame, hamsters, homework, portal]) { l.chrome.go(tab, url); expect(tab.url).toBe(url); }
+  l.chrome.go(tab, 'https://shut.example/');
+  expect(tab.url).not.toBe('https://shut.example/');
+  l.chrome.go(tab, cloudgame);
+  await l.pass(600);
+  expect(told(tab)?.cover ?? null).toBeNull();
+  expect(said(tab).filter((s) => s.includes('limits'))).toEqual(['Your grown-ups have turned the limits off until the end of Wednesday 9 December. Pictures carry on.']);
+  expect(l.counted['fun']).toBeGreaterThan(500); // still counted
+  await l.sleep(12 * 60);
+  await off(l, undefined); // Chrome goes quiet: what it said last stands
+  l.chrome.go(tab, cloudgame);
+  expect(tab.url).toBe(cloudgame);
+  l.chrome.killWorker(); await l.boot(); // and outlives the worker
+  await l.sleep(20 * 60); // 10 December, 05:00
+  await l.pass(31);
+  l.chrome.go(tab, cloudgame);
+  expect(tab.url).not.toBe(cloudgame);
+});
+test('taking the date out puts the limits back, and a slip opens nothing', async () => {
+  const l = new Laptop({ rules: [juniper] });
+  l.time = Date.parse('2026-12-08T20:30:00Z');
+  const tab = l.chrome.open(homework);
+  await l.boot();
+  for (const slip of ['2027-12-09', '2026-12-07', '9 December', '']) { await off(l, slip); l.chrome.go(tab, cloudgame); expect(tab.url, slip).not.toBe(cloudgame); l.chrome.go(tab, homework); }
+  await off(l, '2026-12-20');
+  l.chrome.go(tab, cloudgame);
+  expect(tab.url).toBe(cloudgame);
+  await off(l, null);
+  expect(said(tab)).toContain('Your usual limits are back.');
+  expect(told(tab)?.cover?.title ?? told(tab)?.stop).toBeTruthy();
+});
+test('it also opens a laptop whose rules cannot be read', async () => {
+  const l = new Laptop({ rules: [{ nonsense: true }] as never });
+  const tab = l.chrome.open(homework);
+  await l.boot();
+  l.chrome.go(tab, cloudgame);
+  expect(tab.url).not.toBe(cloudgame);
+  await off(l, '2026-12-20');
+  l.chrome.go(tab, cloudgame);
+  expect(tab.url).toBe(cloudgame);
+});
+test('being out of reach opens nothing and shuts nothing', async () => {
+  const l = new Laptop({ rules: [{ ...juniper, unlisted: 'ask' }] });
+  const tab = l.chrome.open(homework);
+  await l.boot();
+  await l.pass(40 * 60);
+  expect(tab.url).toBe(homework);
+  expect(told(tab)?.cover ?? null).toBeNull();
+  l.chrome.go(tab, hamsters);
+  expect(tab.url).not.toBe(hamsters);
+});
diff --git a/extension/test/enforce/laptop.ts b/extension/test/enforce/laptop.ts
--- a/extension/test/enforce/laptop.ts
+++ b/extension/test/enforce/laptop.ts
@@ -27,6 +27,8 @@ export class Laptop {
   readonly chrome = new FakeChrome(this.now);
   line: () => Promise<Line | null> = async () => { throw new TypeError('Failed to fetch'); };
   decide: Decide = decide;
+  /** In Google's settings. undefined: Chrome does not say. */
+  limitsOffUntil: string | null | undefined = null;
   enforcer!: Enforcer;
   #steadyFrom = 0;
   constructor(saved: Partial<Data> = { rules: [juniper] }) {
@@ -37,7 +39,8 @@ export class Laptop {
   async boot(): Promise<this> {
     this.#steadyFrom = this.time;
     this.enforcer = startEnforcing({
-      decide: (question) => this.decide(question), line: () => this.line(), serverOffsetMs: async () => 0, now: this.now, steady: () => this.time - this.#steadyFrom, holdSeconds: this.hold,
+      decide: (question) => this.decide(question), line: () => this.line(), serverOffsetMs: async () => 0,
+      limitsOffUntil: async () => { if (this.limitsOffUntil === undefined) throw new Error('Chrome does not say'); return this.limitsOffUntil; }, now: this.now, steady: () => this.time - this.#steadyFrom, holdSeconds: this.hold,
     });
     await this.enforcer.settled();
     return this;
diff --git a/extension/test/memory-shelf.ts b/extension/test/memory-shelf.ts
--- a/extension/test/memory-shelf.ts
+++ b/extension/test/memory-shelf.ts
@@ -58,6 +58,8 @@ export class MemoryShelf implements Shelf {
   async newest(deviceId: string, most: number): Promise<MinuteUpload[]> {
     return this.#of(deviceId).toSorted((a, b) => b.at - a.at).slice(0, most).map((w) => this.minutes.get(w.id)!.minute);
   }
+  async times(deviceId: string): Promise<{ id: string; at: number }[]> { return this.#of(deviceId).map(({ id, at }) => ({ id, at })).sort((a, b) => a.at - b.at); }
+  async one(id: string): Promise<MinuteUpload | null> { return this.minutes.get(id)?.minute ?? null; }
   async forgetOthers(deviceId: string): Promise<void> {
     for (const [id, m] of this.minutes) if (m.waiting.deviceId !== deviceId) this.minutes.delete(id);
     for (const [id, w] of this.words) if (w.deviceId !== deviceId) this.words.delete(id);
diff --git a/extension/test/parts.test.ts b/extension/test/parts.test.ts
--- a/extension/test/parts.test.ts
+++ b/extension/test/parts.test.ts
@@ -28,7 +28,7 @@ it('works out which windows show', () => {
   expect(ids([win(1, 5000, 0, 400, 400)], [1], [])).toEqual([1]);
 });
 
-it('has a stand-in shelf that behaves', async () => { expect(await checkShelf(new MemoryShelf())).toHaveLength(17); });
+it('has a stand-in shelf that behaves', async () => { expect(await checkShelf(new MemoryShelf())).toHaveLength(19); });
 
 it('drops by number and by size, oldest first', () => {
   const all = [3, 1, 2].map((n) => ({ id: 'w' + n, deviceId: 'd', at: n, pictures: 2, characters: 100, tries: 0 }));
diff --git a/extension/test/shelf-spec.ts b/extension/test/shelf-spec.ts
--- a/extension/test/shelf-spec.ts
+++ b/extension/test/shelf-spec.ts
@@ -32,6 +32,8 @@ export async function checkShelf(shelf: Shelf): Promise<string[]> {
   await shelf.removeMinute('m2');
   is('counts what is left', await shelf.count('one'), 2);
   is('shows the newest first', (await shelf.newest('one', 1)).map((m) => m.id), ['m3']);
+  is('tells the times without the pictures, oldest first', await shelf.times('one'), [1, 3].map((n) => ({ id: 'm' + n, at: start + n * 60_000 })));
+  is('gives one by its id', [(await shelf.one('m3'))?.id, await shelf.one('m2')], ['m3', null]);
   await shelf.loseMinute('m3', 'failed');
   is('leaves a gap where a minute was lost', await shelf.gaps('one', 5), [{ id: 'lost-m3', from: '2026-12-08T17:03:00.000Z', to: '2026-12-08T17:04:00.000Z', reason: 'failed' }]);
   await shelf.removeGaps(await shelf.gaps('one', 5));
diff --git a/extension/test/waiting-days.test.ts b/extension/test/waiting-days.test.ts
new file mode 100644
--- /dev/null
+++ b/extension/test/waiting-days.test.ts
@@ -0,0 +1,22 @@
+import { expect, it } from 'vitest';
+import { waitingDays } from '../src/waiting-days.ts';
+import { MemoryShelf } from './memory-shelf.ts';
+import { minute, start } from './shelf-spec.ts';
+
+const whose = { deviceId: 'one', childName: 'Juniper', keptDays: 7, clockOffsetMs: 0, timeZone: 'Europe/London', now: () => start + 6 * 86_400_000 + 7_200_000 };
+it('shows every day still on the laptop, whole, and each picture', async () => {
+  const shelf = new MemoryShelf();
+  for (let day = 0; day < 7; day += 1) for (let n = 0; n < 120; n += 1) await shelf.addMinute(minute(day * 1440 + n), 'one');
+  await shelf.addMinute(minute(5), 'two');
+  const days = waitingDays(shelf, whose);
+  const today = (await days.day(null))!;
+  expect(today.days).toEqual(['2026-12-14', '2026-12-13', '2026-12-12', '2026-12-11', '2026-12-10', '2026-12-09', '2026-12-08']);
+  expect(today.laptops[0]!.minutes).toHaveLength(120);
+  const first = (await days.day('2026-12-08'))!;
+  expect(first.laptops[0]!.minutes).toHaveLength(119); // the sixth belongs to another child's place now
+  expect(await days.picture('p7', 'full')).toBe('AAAAAAAA');
+  expect(await days.picture('nobody', 'full')).toBeNull();
+  await shelf.removeMinute('m7');
+  expect((await days.day('2026-12-08'))!.laptops[0]!.minutes).toHaveLength(118);
+});
+it('says nothing when nothing waits', async () => { expect(await waitingDays(new MemoryShelf(), whose).day(null)).toBeNull(); });
diff --git a/parent/src/child-page.ts b/parent/src/child-page.ts
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -53,7 +53,7 @@ export function startChildPage({ root, call, loadPicture, banner, whenAway, cont
     if (!whenAway || (day && !away)) return;
     const kept = await whenAway(date).catch((error: unknown) => { console.error(error); return null; });
     if (!kept || !stillWanted()) return;
-    [day, away, problem] = [kept, true, why + ' These are the newest ones still waiting to go home.'];
+    [day, away, problem] = [kept, true, why + ' These have not gone home yet. You and a grown-up can look at them here.'];
     draw();
   }
   async function refresh(): Promise<void> {
diff --git a/release/package.json b/release/package.json
--- a/release/package.json
+++ b/release/package.json
@@ -10,6 +10,7 @@
     "undo": "node src/cli.ts undo",
     "status": "node src/cli.ts status",
     "restage": "node src/cli.ts restage",
+    "spare": "node src/cli.ts spare",
     "create-key": "node src/cli.ts create-key"
   },
   "dependencies": {
diff --git a/release/src/cli.ts b/release/src/cli.ts
--- a/release/src/cli.ts
+++ b/release/src/cli.ts
@@ -2,7 +2,7 @@ import { existsSync, readFileSync } from 'node:fs';
 import { join } from 'node:path';
 import { createKey } from './key.ts';
 import { Records, pathOf } from './records.ts';
-import { promote, release, restage, undo, type Made } from './release.ts';
+import { promote, release, restage, spare, undo, type Made } from './release.ts';
 import { updateUrl } from './update-xml.ts';
 import { workspace } from './workspace.ts';
 
@@ -11,6 +11,7 @@ npm run promote -- <channel>                         give a child what the first
 npm run undo -- <version> [channel ...]              publish an older version's code again, under a new number
 npm run status                                       what each channel has, and the address for its policy
 npm run restage                                      write staged/ again from history.json and kept/
+npm run spare -- <channel> <https://name>            what that channel has, for laptops that cannot reach home
 npm run create-key                                   once, ever`;
 
 const home = new URL('..', import.meta.url).pathname;
@@ -47,6 +48,7 @@ function main([command, ...given]: string[]): void {
     case 'undo': if (!given[0]) throw new Error(usage); return say(undo(home, workspace, given[0], given.slice(1)));
     case 'status': return status();
     case 'restage': restage(home); return status();
+    case 'spare': if (!given[1]) throw new Error(usage); return console.log(`In ${join(home, 'spare')}. Update URL for the policy:\n${spare(home, given[0]!, given[1])}`);
     case 'create-key': {
       const settings = JSON.parse(readFileSync(join(home, 'settings.json'), 'utf8')) as { extensionId: string; signingKey: string };
       if (settings.extensionId !== '') throw new Error('settings.json already has an extension ID. Restore the backup of its key: a new key would be a new extension.');
diff --git a/release/src/release.ts b/release/src/release.ts
--- a/release/src/release.ts
+++ b/release/src/release.ts
@@ -1,10 +1,12 @@
-import { Release, Version, isNewer } from '@leftajar/contract';
-import { existsSync, readFileSync } from 'node:fs';
+import { Release, Version, isNewer, updatePaths } from '@leftajar/contract';
+import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
+import { join } from 'node:path';
 import type { KeyObject } from 'node:crypto';
 import { manifestUpdateUrl, problemsIn, readManifest, withManifest } from './check-package.ts';
 import { signCrx } from './crx.ts';
 import { extensionIdOf, readKey } from './key.ts';
 import { Records, highest, pathOf, type History, type Past, type Settings } from './records.ts';
+import { updateUrl, updateXml } from './update-xml.ts';
 import { openCrx } from './verify.ts';
 import { zip, type Files } from './zip.ts';
 
@@ -114,6 +116,25 @@ export function restage(home: string): History {
   return history;
 }
 
+/**
+ * The version a channel has now, laid out for another address, for a laptop that cannot reach home. The same signed package,
+ * byte for byte: only update.xml differs, because it says where the package is. Home and the history are not touched.
+ */
+export function spare(home: string, channel: string, address: string): string {
+  const { records, settings, history } = open(home);
+  const has = history.channels[channel];
+  if (!has) throw new Error(`"${channel}" has nothing yet`);
+  const url = URL.parse(address);
+  if (url?.protocol !== 'https:' || url.origin !== address) throw new Error('The address must be like https://name.example, with nothing after it');
+  const past = find(history, has.version);
+  trusted(records, past, settings);
+  const folder = join(home, 'spare', updatePaths.packages, channel);
+  mkdirSync(folder, { recursive: true });
+  writeFileSync(join(folder, past.file), records.package(past));
+  writeFileSync(join(folder, 'update.xml'), updateXml(past, address, channel));
+  return updateUrl(address, channel);
+}
+
 function publish(bench: Bench, files: Files, version: string, codeOf: string | null, channels: string[], now: Date): Made {
   const { records, settings, history, key, names } = bench;
   const crx = signCrx(zip(withManifest(files, { update_url: manifestUpdateUrl })), key);
diff --git a/release/test/release.test.ts b/release/test/release.test.ts
--- a/release/test/release.test.ts
+++ b/release/test/release.test.ts
@@ -8,7 +8,7 @@ import { afterEach, beforeEach, describe, expect, test } from 'vitest';
 import { manifestUpdateUrl, problemsIn } from '../src/check-package.ts';
 import { signCrx } from '../src/crx.ts';
 import { createKey, extensionIdOf, readKey } from '../src/key.ts';
-import { promote, release, restage, undo, type Workspace } from '../src/release.ts';
+import { promote, release, restage, spare, undo, type Workspace } from '../src/release.ts';
 import { openCrx } from '../src/verify.ts';
 import { withVersion } from '../src/workspace.ts';
 import { zip } from '../src/zip.ts';
@@ -264,3 +264,23 @@ describe('an undo', () => {
     expect(inChannel('trial').version).toBe('0.1.1');
   });
 });
+
+describe('a laptop that cannot reach home', () => {
+  test('gets the very same package from another address, and home does not change', () => {
+    release(home, new Fake(), 'patch');
+    const before = everything();
+    expect(() => spare(home, 'trial', 'http://spare.example')).toThrow('https');
+    expect(() => spare(home, 'child-1', 'https://spare.example')).toThrow('nothing yet');
+    expect(everything()).toBe(before);
+    expect(spare(home, 'trial', 'https://spare.example')).toBe('https://spare.example/update/trial/update.xml');
+    expect(text('spare/update/trial/update.xml')).toBe(text('staged/trial/update.xml').replace('https://jar.home.example/', 'https://spare.example/'));
+    expect(text('spare/update/trial/leftajar-0.1.0.crx')).toBe(text('staged/trial/leftajar-0.1.0.crx'));
+    rmSync(join(home, 'spare'), { recursive: true });
+    expect(everything()).toBe(before);
+  });
+  test('SEEN: the home address itself cannot be changed after the first release', () => {
+    release(home, new Fake(), 'patch');
+    setSettings({ baseAddress: 'https://spare.example' });
+    expect(() => promote(home, 'child-1')).toThrow('fixed at the first release');
+  });
+});
```
