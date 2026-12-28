# Away from home: what works, what waits, and how an update can still arrive

Written 23 December 2026. Nothing live was changed. Nothing was tried on a Chromebook.
Marks: **PROVEN** (run here, on a desktop computer), **READ** (read in our own code, not run), **DOCUMENTED** (vendor page or source), **GUESS**.
Test A uses a stand-in Chrome and a made-up server. The browser runs use real Chromium 151 on a desktop computer with a made-up server.

## The answer

**Let the laptop manage on its own.** It already takes and keeps pictures without home, for 7 days. Nothing has to reach back into the house.

1. **Take change 1** (patch below): away from home, *My pictures* shows everything still waiting, not only the newest 30.
2. **Say the limit out loud:** a trip longer than 7 days loses the oldest pictures. That is the promise made to the children, so change no code for it.
3. **Release nothing in the few days before a trip.** Updates wait, as the project decided.
4. **Change 2 is optional, and I would hold it until 0.2:** one command that copies the signed release to a plain web host outside the house, so that a bad release or a long home outage can still be mended. It needs a parent's yes, because it publishes a file.

Items 2 and 3 are already in [redteam/18](../../swarm/redteam/18.md). They are repeated because the answer is not complete without them.

A tunnel, VPN or sync service would only bring the same pictures home a few days sooner. 0.1 only takes pictures, so an update away from home buys very little there: a bad version can lose pictures, but it blocks nothing.

## What happens when each thing fails

The laptop never needs home to take a picture. It needs home to send, to join, to hear a parent, and (today) to update.

| What fails | Exactly what happens | Mark and evidence | What is lost |
|---|---|---|---|
| Internet, no route home (hotel, hotspot, friend's house) | Picture each minute, queued. One failed call home each minute, no note to the child or parent. Google sign-in and policy still work | Queue and calls: PROVEN in test A. No note: READ (`worker.ts`). Google part: GUESS on a real laptop | Nothing, up to 7 days |
| No internet at all | The same. The child signs in with their usual password from the laptop's own copy | DOCUMENTED [1]. Real laptop: GUESS until row RD1 | Nothing, up to 7 days |
| Home's address refuses, hangs, answers with a sign-in web page or 502 | Nothing was dropped in these four cases. But a server that answers "bad request", or a proxy that says "too big", does delete pictures: known ([knowledge/2](../../knowledge/2.md)), cure `one-RT16` | PROVEN in test A: a week of 840 minutes all arrived, in order. A 502 or a web page leaves a line in the grown-ups' notes on the laptop; a refusal or a hang does not | Nothing in the four cases |
| Another device sits at home's private address on someone else's network | The certificate does not match, so no request and no laptop key is sent | GUESS (ordinary TLS, not tried) | Nothing |
| Home server or cluster dead | As above, at home too. Updates stop as well, because the update address is at home | READ (`INSTALL.md`, `send.ts`) | Nothing for 7 days, then the oldest |
| Home restored and no longer knows the laptop | Pictures go on and are kept, with `!` on the sign. Join again for the same child and they are sent | PROVEN in test A: 65 kept, then 67 arrived, none left | Nothing |
| More than 7 days away | Each new minute drops any over 7 days old, on the laptop. The server ignores the "Picture lost" notes that old | PROVEN in test A: 1,680 minutes taken over 14 days, 843 arrived. Known: [redteam/18](../../swarm/redteam/18.md) | The first week of a fortnight |
| Very heavy use | 3,000 pictures or 300 million characters in an earlier copy of 0.1 (600 million in `leftajar/`) can end before 7 days do | READ; sum in [redteam/18](../../swarm/redteam/18.md) | The oldest, with a note |
| Laptop lost, broken or wiped while away | The queue goes with it | READ: there is no second copy | All that was waiting |
| New or wiped laptop first used away | Leftajar cannot be installed from home's address, and could not join if it were | READ (`worker.ts`: no pictures until joined) | Every picture until home. A family on Family Link keeps it on in 0.1 |
| Somebody removes Leftajar in Google Admin to mend something | Chrome uninstalls it and its stored data, so **the waiting pictures are destroyed** | DOCUMENTED in source [2], and `INSTALL.md` "Backing out" says so. Not tried | All that was waiting |
| Somebody blocks it instead | It is switched off or taken off. Which, and so whether the queue survives, is not settled | GUESS (row RE4) | Perhaps all that was waiting |
| Wrong clock while away | Pictures can carry wrong times | Known: G20 and redteam/19 (not published) | Trust in times |

**The one new rule for parents:** while pictures are waiting, do not remove Leftajar to fix it. Publish an older version's code under a new number instead (`npm run undo`), from home or from the outside copy.

## Change 1: *My pictures* shows everything that is waiting

**Today.** `day.ts` asks for `shelf.newest(deviceId, 30)`. Away from home a child sees half an hour of pictures, while the same page says "These are the same ones" as the grown-ups see. A grown-up on the trip cannot open their own page, so this laptop is the only place anyone can look together. The 30 is listed as accepted gap G18, so this is a choice to reopen, not a new find. [redteam/18](../../swarm/redteam/18.md) tells parents "The child can see the newest 30 on the laptop".

**After.** The page lists every waiting day, newest first. It reads one day's minutes, one at a time, and keeps only the small pictures in memory. A full picture is read when it is opened. The words lose "newest".

**Measured** (real Chromium and IndexedDB, 720 made-up minutes over 6 days, pictures of about 76,000 characters, processor slowed 4 times; one run each, 23 December). PROVEN:

| | Today | With the patch |
|---|---|---|
| Days that can be opened | 1 | 6 |
| Waiting pictures that can be opened | 30 of 720 | 720 of 720 |
| First words on screen | 377 ms | 232 ms |
| Opening an earlier day | 332 ms (30 pictures) | about 470 ms (120 pictures) |
| Page memory | 12 MB | 31 MB |
| Once home, all sent | 721 in 10.6 s | 721 in 10.8 s |

The last row is to a server on the same computer, so it says nothing about home Wi-Fi.

If the clock repair in redteam/19 (not published) (Fix 3) is taken, a laptop can hold more than 7 days until home answers, and this page would show all of it.

**Gives up.** More can be seen by whoever holds an unlocked laptop: up to 7 days, not 30 minutes. At home the same page already shows every kept day, so this is no wider than an ordinary evening, but G18 should say so. It does not add a lock.

**Cost.** About 40 lines. No new stored data, no database change, no permission, no server change. It does change a shelf interface (`newest` becomes `times` and `minute`). If taken, reword G18, and the "newest 30" sentence in redteam/18's trip note.

## Change 2 (optional): the same release, served from outside the house

**Why.** Chrome asks for updates at the address in Google's policy, not the one inside the extension, because we set `override_update_url` (INSTALL.md; DOCUMENTED [3], and seen in our VM, [platform/5b](../../platform/5b.md)). That address is home. But the policy comes from Google, so it reaches a laptop anywhere. And the package is public and signed, so any plain web host can carry it without being trusted with anything.

**What the command does.** `npm run elsewhere -- https://name.example` writes `release/elsewhere/`: for each channel, the same `.crx` bytes and an `update.xml` that differs from home's only in the address. It builds nothing and does not use the signing key. It refuses a kept package that no longer matches its recorded hash, and a host with anything after its name. The test serves the folder from a bare file server and compares it with what home's own program serves (PROVEN, 1 test passed, 23 December).

**Using it, only when needed**

1. Once, a parent makes a free static https host that serves from the root of its own name (the command refuses a path, so a GitHub Pages *project* page will not do; a user page or own domain will [6]). Check from a phone that `/update/trial/update.xml` gives XML, with no sign-in page and no redirect. A new fix or undo also needs the release computer and the signing key within reach.
2. On the release computer: `npm run undo -- <good version>` (or release the fix), then `npm run elsewhere`, and upload what is inside `elsewhere/`.
3. In Google Admin, on that child's unit only, open Leftajar's row, **Deployment settings**, and change **Installation URL** to the outside address. Leave **Update URL** on "Installation URL (see above)". Google documents the field [7]; changing it to another host has not been tried (GUESS). **If the console only offers Remove and add again, stop: that destroys the queue.**
4. Chrome fetches the policy over any internet, then finds the version at its next check: "every few hours", or at start-up [4]. It keeps the waiting pictures.
5. Once home: put the usual address back.

**What is and is not known**

- An installed forced extension is not installed again when only the address changes: Chrome's source returns early for one already installed from the same place [5]. DOCUMENTED.
- An update keeps the stored pictures. PROVEN in the VM with pictures waiting ([knowledge/2](../../knowledge/2.md)). Test A repeats it with the stand-in: 180 waiting, two updates (the second being old code under a newer number), none lost, all sent once home.
- The whole switch, console to new host to updated laptop, **has never been tried.** GUESS until the drill below passes.
- When something asks Chrome to check early, it can refuse further early checks for about 5 hours ([vm-platform-tests](../../vm-platform-tests.md)). Away from home our extension never asks early, because it asks only after home has answered (PROVEN: test A asserts no update check was asked for). So the outside copy waits for Chrome's own timetable or a restart.

**Costs.** One account to look after, and about 30 lines of code. The host's owner can see the extension ID, the version, and the address and time of each check. No name and no picture. A host that is broken into cannot push code without our key; it can only fail to serve.

**Why not make it the permanent update address?** It would make updates independent of home, which is the sturdier choice on paper. It also turns every release into two places to publish, changes the project's "one name" decision, and puts the package on a public host all year. **Not worth it** while home is usually up and 7 days of pictures are safe without it.

## Proving it

**On a desktop computer** (from a copy of `leftajar/` with the patch):

| | Command | What it shows | Result on 23 December |
|---|---|---|---|
| A | `npx vitest run extension/test/away.test.ts --maxWorkers=1 --disableConsoleIntercept` | A week with four kinds of bad network; a fortnight; two updates while away; home forgets the laptop | 4 passed |
| B | `npx vitest run extension/test/parts.test.ts --maxWorkers=1` | The changed shelf calls, on the made-up shelf | 5 passed |
| C | `npm run typecheck` | Types | All ok |
| D | `node extension/scripts/away-browser.ts 6 120 4` | How many waiting pictures can be opened, before and after | The table above |
| E | `npx vitest run release/test/elsewhere.test.ts --maxWorkers=1` | The outside copy equals home's | 1 passed |
| F | `node extension/scripts/browser.ts` | The real database, including what version 0.1.0 left behind | All passed |
| G | `npx vitest run parent/test/pages.test.ts --maxWorkers=1` | The pages that draw the day | 19 passed |

The whole server test suite and `npm run prove` were **not** run. For the "Today" column, add only `away-browser.ts` to an unpatched copy and run D.

**On a real laptop** (none of this is done)

1. RD1 in TEST-PLAN (not published): Wi-Fi off, restart, sign in, 30 minutes of use, Wi-Fi on. All 30 arrive. 45 minutes.
2. Phone hotspot, one evening: pictures queue, *My pictures* opens every one, all arrive at home in order.
3. Before the first real trip: two nights unplugged from home, then look at the oldest day.
4. Only if change 2 is taken, the drill on the pretend child: home's update program stopped, pictures waiting, change the Installation URL, restart, see the new number and the same waiting count. Stop if the console asks to remove the app. Switch back. 30 minutes plus waiting.

## What this gives up

- Parents see nothing and can change nothing while the laptop is away. Talk instead.
- Pictures older than 7 days are gone, and no page says so afterwards.
- No update reaches a laptop away from home unless somebody does the five steps above by hand.
- A lost laptop takes its queue with it.
- The outside copy has never been tried from end to end.

## Not worth doing

- A tunnel or VPN for this job. It adds a public door to the family server to save a delay of days.
- Keeping more than 7 days for trips. It changes a promise to the children.
- A fallback address built into the extension. The package would then name our hosts, and the policy already does the job.
- A second copy of the queue (USB, Drive). Another place for a child's pictures to leak.

## Sources

Read 22 or 23 December 2026.

1. Chromium 160, offline sign-in limit: not set means no limit. https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/components/policy/resources/templates/policy_definitions/Gaia/GaiaOfflineSigninTimeLimitDays.yaml
2. Chrome storage: local data is "cleared when the extension is removed". https://developer.chrome.com/docs/extensions/reference/api/storage (updated 1 December 2026). Uninstalling also clears the extension's whole origin, IndexedDB included, where the pictures wait: `DataDeleter::StartDeleting`, https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/extensions/data_deleter.cc
3. Chromium 160, `GetEffectiveUpdateURL`: https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/extensions/extension_management.cc
4. Update cycle, at start-up and every few hours. https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle (updated 8 September 2025)
5. Chromium 160, `OnExternalExtensionUpdateUrlFound`: https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/extensions/external_provider_manager.cc
6. https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages (no date shown)
7. Google, custom extension deployment settings (Installation URL, Update URL): https://support.google.com/chrome/a/answer/11190170?hl=en (no date shown)

## Patch

Against an earlier copy of 0.1, as it stood on 23 December. A dry run also applies cleanly to `leftajar/`; it has **not** been tested there. Apply with `patch -p1`.

While searching the docs I saw a few lines of another entry for this job by accident. Both changes here were written before that file was created.

```diff
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -47,7 +47,7 @@
     if (!whenAway || (day && !away)) return;
     const kept = await whenAway(date).catch((error: unknown) => { console.error(error); return null; });
     if (!kept || !stillWanted()) return;
-    [day, away, problem] = [kept, true, why + ' These are the newest ones still waiting to go home.'];
+    [day, away, problem] = [kept, true, why + ' These are the ones still waiting to go home.'];
     draw();
   }
   async function refresh(): Promise<void> {
--- a/extension/src/day.ts
+++ b/extension/src/day.ts
@@ -14,36 +14,54 @@
   const link = { ...to, fetch: ourFetch };
   const client = createClient(link);
   const call: Call = (name, input) => client(name, input, AbortSignal.timeout(20_000));
-  /** Pictures still on this laptop, by id. */
-  const here = new Map<string, { full: string; small: string | null }>();
+  const shelf = new DatabaseShelf();
+  /** Pictures still on this laptop, by id. Only the small one is held here: a week of full ones is hundreds of megabytes. */
+  const here = new Map<string, { minute: string; small: string | null }>();
+  const read = new Map<string, Minute>();
+  async function readOne(id: string): Promise<Minute | null> {
+    const found = await shelf.minute(id);
+    if (!found) return null; // home has it by now
+    const minute: Minute = { ...found, windows: found.windows.map((w) => {
+      if (!w.pictured) return w;
+      here.set(w.picture.id, { minute: id, small: w.picture.small });
+      return { ...w, picture: { id: w.picture.id, takenAt: w.picture.takenAt, hasSmall: w.picture.small !== null } };
+    }) };
+    read.set(id, minute);
+    return minute;
+  }
+  async function kept(id: string, size: 'full' | 'small'): Promise<string | null> {
+    const at = here.get(id);
+    if (!at || size === 'small') return at?.small ?? null;
+    return (await shelf.minute(at.minute))?.windows.flatMap((w) => (w.pictured && w.picture.id === id ? [w.picture.full] : []))[0] ?? null;
+  }
 
   async function whenAway(wanted: string | null): Promise<DayView | null> {
     const { keptDays } = saved;
-    const shelf = new DatabaseShelf();
-    const [waiting, unsent] = [(await shelf.newest(deviceId, 30)).reverse(), await shelf.gaps(deviceId, 500)];
+    const [waiting, unsent] = [await shelf.times(deviceId), await shelf.gaps(deviceId, 5000)];
     const oldest = waiting[0];
     if (keptDays === null || !oldest) return null;
     // The household's, so that the times do not change when home answers. This laptop's may be another, or not set up yet.
     const timeZone = saved.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
     const today = localDate(new Date(Date.now() + saved.clockOffsetMs).toISOString(), timeZone);
-    const days = [...new Set(waiting.map((m) => localDate(m.at, timeZone)))].reverse();
+    const dayOf = (at: number): string => localDate(new Date(at).toISOString(), timeZone);
+    const days = [...new Set(waiting.map((w) => dayOf(w.at)))].reverse();
     const shown = wanted ?? today;
-    const minutes = waiting.filter((m) => localDate(m.at, timeZone) === shown).map((m): Minute => ({ ...m, windows: m.windows.map((w) => {
-      if (!w.pictured) return w;
-      const { id, takenAt, full, small } = w.picture;
-      here.set(id, { full, small });
-      return { ...w, picture: { id, takenAt, hasSmall: small !== null } };
-    }) }));
+    // One at a time, so that only one full picture is ever in hand.
+    const minutes: Minute[] = [];
+    for (const w of waiting) {
+      const minute = dayOf(w.at) === shown ? read.get(w.id) ?? await readOne(w.id) : null;
+      if (minute) minutes.push(minute);
+    }
     // Missed minutes count here too, or this would look like one unbroken run.
-    const gaps = unsent.filter((g) => Date.parse(g.to) > Date.parse(oldest.at) && localDate(g.from, timeZone) === shown).map(({ from, to, reason }) => ({ from, to, reason }));
+    const gaps = unsent.filter((g) => Date.parse(g.to) > oldest.at && localDate(g.from, timeZone) === shown).map(({ from, to, reason }) => ({ from, to, reason }));
     return { childName, localDate: shown, today, days, timeZone, keptDays, laptops: [{ deviceId, name: 'This laptop', minutes, gaps }] };
   }
 
   startChildPage({
     root: document.getElementById('app')!, call, whenAway,
     loadPicture: async (id, size) => {
-      const kept = here.get(id)?.[size];
-      return kept ? new Blob([Uint8Array.from(atob(kept), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }) : fetchPicture(link, id, size, AbortSignal.timeout(20_000));
+      const found = await kept(id, size);
+      return found ? new Blob([Uint8Array.from(atob(found), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }) : fetchPicture(link, id, size, AbortSignal.timeout(20_000));
     },
   });
 }
--- a/extension/src/shelf.ts
+++ b/extension/src/shelf.ts
@@ -16,8 +16,10 @@
   /** A gap that has grown since it was sent stays. */
   removeGaps(sent: readonly Gap[]): Promise<void>;
   count(deviceId: string): Promise<number>;
-  /** Newest first, for the child to see. */
-  newest(deviceId: string, most: number): Promise<MinuteUpload[]>;
+  /** What is here and when it was taken, oldest first, without reading a picture. */
+  times(deviceId: string): Promise<{ id: string; at: number }[]>;
+  /** null if it has gone, because home has it by now. */
+  minute(id: string): Promise<MinuteUpload | null>;
   forgetOthers(deviceId: string): Promise<void>;
   /** The same child's laptop has a new place. What waited for the old one goes to the new. */
   refile(from: string, to: string): Promise<void>;
--- a/extension/src/shelf-database.ts
+++ b/extension/src/shelf-database.ts
@@ -113,13 +113,12 @@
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
   }
+  minute(id: string): Promise<MinuteUpload | null> {
+    return this.#step('readonly', async ({ minutes }) => await done<MinuteUpload | undefined>(minutes.get(id)) ?? null);
+  }
   forgetOthers(deviceId: string): Promise<void> {
     return this.#step('readwrite', async ({ minutes, waiting, gaps }) => {
       for (const w of await done<Waiting[]>(waiting.getAll())) if (w.deviceId !== deviceId) { waiting.delete(w.id); minutes.delete(w.id); }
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
--- a/extension/test/shelf-spec.ts
+++ b/extension/test/shelf-spec.ts
@@ -31,7 +31,7 @@
   is('puts a stubborn one behind the rest', await next(), 'm2');
   await shelf.removeMinute('m2');
   is('counts what is left', await shelf.count('one'), 2);
-  is('shows the newest first', (await shelf.newest('one', 1)).map((m) => m.id), ['m3']);
+  is('lists what is here, and gives any one of them', [await shelf.times('one'), await shelf.minute('m3'), await shelf.minute('m2')], [[1, 3].map((n) => ({ id: 'm' + n, at: start + n * 60_000 })), minute(3), null]);
   await shelf.loseMinute('m3', 'failed');
   is('leaves a gap where a minute was lost', await shelf.gaps('one', 5), [{ id: 'lost-m3', from: '2026-12-08T17:03:00.000Z', to: '2026-12-08T17:04:00.000Z', reason: 'failed' }]);
   await shelf.removeGaps(await shelf.gaps('one', 5));
--- a/release/src/cli.ts
+++ b/release/src/cli.ts
@@ -1,5 +1,6 @@
 import { existsSync, readFileSync } from 'node:fs';
 import { join } from 'node:path';
+import { elsewhere } from './elsewhere.ts';
 import { createKey } from './key.ts';
 import { NotStaged, Records, pathOf } from './records.ts';
 import { promote, release, restage, undo, type Made } from './release.ts';
@@ -11,6 +12,7 @@
 npm run undo -- <version> [channel ...]              publish an older version's code again, under a new number
 npm run status                                       what each channel has, and the address for its policy
 npm run restage                                      write staged/ again from history.json and kept/, or finish a command that could not
+npm run elsewhere -- <https://host>                    copy what is out now into elsewhere/, for a plain web host that is not at home
 npm run create-key                                   once, ever`;
 
 const home = new URL('..', import.meta.url).pathname;
@@ -53,6 +55,7 @@
       if (failed.length > 0) throw new Error('These channels could not be staged, and the rest were:\n' + failed.map((f) => '  - ' + f).join('\n'));
       return;
     }
+    case 'elsewhere': if (!given[0]) throw new Error(usage); return console.log(elsewhere(home, given[0]).join('\n') + `\nPut what is inside ${join(home, 'elsewhere')} on that host. Do it BEFORE copying staged/ to home.`);
     case 'create-key': {
       const settings = JSON.parse(readFileSync(join(home, 'settings.json'), 'utf8')) as { extensionId: string; signingKey: string };
       if (settings.extensionId !== '') throw new Error('settings.json already has an extension ID. Restore the backup of its key: a new key would be a new extension.');
--- a/release/package.json
+++ b/release/package.json
@@ -9,6 +9,7 @@
     "promote": "node src/cli.ts promote",
     "undo": "node src/cli.ts undo",
     "status": "node src/cli.ts status",
+    "elsewhere": "node src/cli.ts elsewhere",
     "restage": "node src/cli.ts restage",
     "create-key": "node src/cli.ts create-key"
   },
--- /dev/null
+++ b/release/src/elsewhere.ts
@@ -0,0 +1,30 @@
+import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
+import { join } from 'node:path';
+import { Records } from './records.ts';
+import { channelFolder, updateXml } from './update-xml.ts';
+
+/**
+ * A copy of what every channel has now, for a plain web host that is not at home. The packages are the very same signed files,
+ * so nothing is built and the key is not used. Only update.xml differs: Chrome wants a whole address in it, so it names that host.
+ */
+export function elsewhere(home: string, host: string): string[] {
+  const url = URL.parse(host);
+  if (url?.protocol !== 'https:' || url.origin !== host) throw new Error('Give the host like https://name.example, with nothing after it');
+  const records = new Records(home);
+  const history = records.history(records.settings());
+  const [out, fresh] = [join(home, 'elsewhere'), join(home, 'elsewhere.tmp')];
+  rmSync(fresh, { recursive: true, force: true });
+  const made = Object.entries(history.channels).map(([channel, { version }]) => {
+    const past = history.releases.find((r) => r.version === version);
+    if (!past) throw new Error(`history.json gives ${channel} version ${version}, which it does not list`);
+    const folder = join(fresh, channelFolder(channel));
+    mkdirSync(folder, { recursive: true });
+    writeFileSync(join(folder, past.file), records.package(past)); // refused unless it is the package that was released
+    writeFileSync(join(folder, 'update.xml'), updateXml(past, host, channel));
+    return `${channel}: ${version}  ${host}${channelFolder(channel)}update.xml`;
+  });
+  if (made.length === 0) throw new Error('Nothing has been released yet');
+  rmSync(out, { recursive: true, force: true });
+  renameSync(fresh, out);
+  return made;
+}
--- /dev/null
+++ b/release/test/elsewhere.test.ts
@@ -0,0 +1,56 @@
+import { createServer } from 'node:http';
+import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
+import type { AddressInfo } from 'node:net';
+import { tmpdir } from 'node:os';
+import { join, normalize } from 'node:path';
+import { expect, test } from 'vitest';
+import { createUpdates } from '../../server/src/updates.ts';
+import { elsewhere } from '../src/elsewhere.ts';
+import { createKey } from '../src/key.ts';
+import { promote, release, undo, type Workspace } from '../src/release.ts';
+import { openCrx } from '../src/verify.ts';
+
+const manifest = { manifest_version: 3, name: 'Leftajar', minimum_chrome_version: '140', background: { service_worker: 'b.js' } };
+const work: Workspace & { at: string } = {
+  at: '0.1.0', version() { return this.at; }, setVersion(v) { this.at = v; }, test() { /* nothing */ },
+  build() { return new Map([['manifest.json', Buffer.from(JSON.stringify({ ...manifest, version: this.at }))], ['b.js', Buffer.from('1')]]); },
+};
+const parts = (xml: string) => Object.fromEntries([...xml.matchAll(/(appid|codebase|version|prodversionmin|hash_sha256)=['"]([^'"]+)['"]/g)].map(([, k, v]) => [k, v]));
+
+test('a host that only hands out files gives Chrome the same version, hash and bytes as home does', async () => {
+  const home = mkdtempSync(join(tmpdir(), 'leftajar-elsewhere-'));
+  const extensionId = createKey(join(home, 'test.pem'));
+  writeFileSync(join(home, 'names.txt'), 'Bartholomew\n');
+  writeFileSync(join(home, 'settings.json'), JSON.stringify({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1', 'child-2'], extensionId, signingKey: join(home, 'test.pem'), neverShip: join(home, 'names.txt') }));
+  const plain = createServer((request, answer) => {
+    const path = join(home, 'elsewhere', normalize(new URL(request.url!, 'http://x').pathname));
+    if (existsSync(path)) answer.end(readFileSync(path)); else answer.writeHead(404).end();
+  });
+  await new Promise<void>((done) => { plain.listen(0, '127.0.0.1', done); });
+  const port = (plain.address() as AddressInfo).port;
+  try {
+    release(home, work, 'patch');
+    promote(home, 'child-1');
+    release(home, work, 'patch');
+    undo(home, work, '0.1.0', ['trial']);
+    expect(elsewhere(home, 'https://away.example')).toHaveLength(2);
+    const atHome = createUpdates({ origin: 'https://jar.home.example', releaseDir: join(home, 'staged'), onProblem: (m) => { throw new Error(m); } });
+    for (const [channel, version] of [['trial', '0.1.2'], ['child-1', '0.1.0']]) {
+      const ask = `/update/${channel}/update.xml?x=id%3D${extensionId}`;
+      const here = parts(await (await atHome(new Request('https://jar.home.example' + ask))).text());
+      const there = parts(await (await fetch(`http://127.0.0.1:${port}${ask}`)).text());
+      expect(there['version']).toBe(version);
+      expect({ ...there, codebase: '' }).toEqual({ ...here, codebase: '' });
+      expect(there['codebase']).toBe(`https://away.example/update/${channel}/leftajar-${version}.crx`);
+      const fetched = Buffer.from(await (await fetch(there['codebase']!.replace('https://away.example', 'http://127.0.0.1:' + port))).arrayBuffer());
+      const own = Buffer.from(await (await atHome(new Request(here['codebase']!))).arrayBuffer());
+      expect(fetched.equals(own)).toBe(true);
+      expect([openCrx(fetched).extensionId, openCrx(fetched).sha256]).toEqual([extensionId, there['hash_sha256']]);
+    }
+    const kept = join(home, 'kept/leftajar-0.1.2.crx');
+    const bytes = readFileSync(kept); bytes[bytes.length - 1]! ^= 1; writeFileSync(kept, bytes);
+    expect(() => elsewhere(home, 'https://away.example')).toThrow('not the package that was released');
+    expect(existsSync(join(home, 'elsewhere/update/trial/update.xml'))).toBe(true);
+    for (const bad of ['http://away.example', 'https://away.example/', 'away.example']) expect(() => elsewhere(home, bad)).toThrow('https://name.example');
+  } finally { plain.close(); rmSync(home, { recursive: true, force: true }); }
+});
--- /dev/null
+++ b/extension/test/away.test.ts
@@ -0,0 +1,105 @@
+import { expect, it } from 'vitest';
+import { homework, Laptop } from './laptop.ts';
+
+const day = 24 * 60;
+const said = (what: string): void => { console.log('SAID ' + what); };
+/** A day away: used for a while with Chrome stopping the worker before every minute, then shut down for the night. */
+async function dayAway(l: Laptop, minutes: number): Promise<void> {
+  const began = l.time;
+  await l.pass(minutes, { kill: true });
+  l.chrome.restartBrowser();
+  l.time = began + day * 60_000;
+  l.chrome.alarm = null;
+  l.boot();
+  l.chrome.events.onStartup.emit();
+  await l.worker.settled();
+}
+const swallow = async (): Promise<Response> => { throw new DOMException('signal timed out', 'TimeoutError'); };
+const refused = async (): Promise<Response> => { throw new TypeError('Failed to fetch'); };
+const page = async (): Promise<Response> => new Response('<html>Welcome to our hotel. Please sign in.</html>', { headers: { 'content-type': 'text/html' } });
+const gone = async (): Promise<Response> => new Response('Bad gateway', { status: 502 });
+
+it('a week away, two hours a day, comes home whole, in order and at its true times', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  const answers = l.server.fetch;
+  const taken = new Set<string>();
+  // A different kind of bad network each day.
+  const bad = [refused, swallow, page, gone, refused, swallow, page];
+  for (const kind of bad) {
+    Object.assign(l.server, { fetch: kind });
+    await dayAway(l, 120);
+    for (const id of l.shelf.minutes.keys()) taken.add(id);
+    expect(l.saved.refused).toBe(false);
+  }
+  const waiting = l.shelf.minutes.size;
+  Object.assign(l.server, { fetch: answers });
+  l.server.minutes = [];
+  await l.pass(3);
+  const at = l.server.minutes.map((m) => Date.parse(m.at));
+  said(`week: ${taken.size} taken away, ${waiting} waiting on return, ${l.server.minutes.length} arrived, ${l.shelf.minutes.size} left; notes: ${JSON.stringify([...new Set(l.saved.problems.map((p) => p.what))])}`);
+  expect(at).toEqual(at.toSorted((a, b) => a - b));
+  expect(l.shelf.minutes.size).toBe(0);
+});
+
+it('a fortnight away', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  l.online = false;
+  const taken = new Set<string>();
+  for (let n = 0; n < 14; n += 1) { await dayAway(l, 120); for (const id of l.shelf.minutes.keys()) taken.add(id); }
+  const waiting = l.shelf.minutes.size;
+  l.server.minutes = [];
+  l.online = true;
+  await l.pass(3);
+  said(`fortnight: ${taken.size} taken, ${waiting} waiting on return, ${l.server.minutes.length} arrived, first ${l.server.minutes[0]?.at}, now ${new Date(l.time).toISOString()}, badge "${l.chrome.badge}"; notes: ${JSON.stringify([...new Set(l.saved.problems.map((p) => p.what))])}`);
+  // Only the last 7 days come home: a day's 120 minutes for 7 days, and the minute or two after coming back.
+  expect(taken.size).toBe(1680);
+  expect(l.server.minutes.length).toBeLessThan(870);
+  expect(l.time - Date.parse(l.server.minutes[0]!.at)).toBeLessThanOrEqual((7 * day + 5) * 60_000); // and the few minutes spent coming back
+  expect(l.shelf.minutes.size).toBe(0);
+});
+
+it('a new version, and then the old code under a newer number, arrive away from home with days waiting', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  await l.pass(1);
+  l.online = false;
+  for (let n = 0; n < 3; n += 1) await dayAway(l, 60);
+  const before = [...l.shelf.minutes.keys()];
+  const { joined } = structuredClone(l.saved);
+  for (const version of ['0.1.1', '0.1.2']) {
+    l.chrome.fetchUpdate(version); // Chrome found it by itself: nobody at home told it to look
+    await l.worker.settled();
+    l.chrome.killWorker();
+    l.boot();
+    l.chrome.events.onInstalled.emit({ reason: 'update' });
+    await l.worker.settled();
+    await l.pass(2);
+    expect(l.chrome.version).toBe(version);
+  }
+  expect(l.chrome.updateChecks).toEqual([]);
+  expect(l.saved.joined).toEqual(joined);
+  expect(before.every((id) => l.shelf.minutes.has(id))).toBe(true);
+  l.online = true;
+  const waiting = l.shelf.minutes.size;
+  await l.pass(2);
+  said(`update away: ${before.length} waiting before, ${waiting} after both, ${l.shelf.minutes.size} left once home, version heard ${l.server.heartbeats.at(-1)!.version}`);
+  expect(l.shelf.minutes.size).toBe(0);
+});
+
+it('home comes back empty, not knowing this laptop', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  l.online = false;
+  await dayAway(l, 60);
+  l.server.places = [];
+  l.online = true;
+  await l.pass(5);
+  said(`home lost its records: ${l.shelf.minutes.size} still kept, badge "${l.chrome.badge}"`);
+  l.server.codes.set('ABCD2345', 'juniper');
+  await l.chrome.join();
+  await l.pass(2);
+  said(`joined again: ${l.shelf.minutes.size} left, ${l.server.minutes.length} arrived`);
+  expect(l.shelf.minutes.size).toBe(0);
+});
\ No newline at end of file
--- /dev/null
+++ b/extension/scripts/away-browser.ts
@@ -0,0 +1,94 @@
+// Fills a joined laptop's real database with days away, then opens My pictures, then goes home.
+import { mkdtempSync, rmSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join as path } from 'node:path';
+import { buildExtension } from './build.ts';
+import { join, openBrowser, pause, Receiver, until, worker } from './rig.ts';
+const [days, each] = [Number(process.argv[2] ?? 6), Number(process.argv[3] ?? 120)];
+const work = mkdtempSync(path(tmpdir(), 'leftajar-away-'));
+const out = path(work, 'built');
+const receiver = new Receiver();
+await receiver.start();
+await buildExtension({ out, updateUrl: null });
+const context = await openBrowser(out, path(work, 'profile'));
+try {
+  const home = new URL('.', (await worker(context)).url()).href;
+  await join(context, receiver);
+  for (const extra of context.pages().slice(1)) await extra.close();
+  const first = context.pages()[0]!;
+  await first.goto('https://docs.example/castles');
+  await receiver.stop();
+  // About 76,000 characters full and 18,000 small. A real JPEG, so that the page can show it.
+  const w = await worker(context);
+  await w.evaluate(async ([days, each]) => {
+    const canvas = new OffscreenCanvas(1366, 700);
+    const c = canvas.getContext('2d')!;
+    const text = async (blob: Blob): Promise<string> => { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
+    const { joined } = await chrome.storage.local.get('joined') as { joined: { deviceId: string } };
+    const db = await new Promise<IDBDatabase>((done) => { const o = indexedDB.open('leftajar'); o.onsuccess = () => { done(o.result); }; });
+    const midnight = new Date(); midnight.setHours(12, 0, 0, 0);
+    let size = 0;
+    c.font = '14px sans-serif';
+    for (let y = 14; y < 700; y += 16) c.fillText('The castle stood on a hill above the river. Its walls were three metres thick and the keep had four floors. '.repeat(3), y % 50, y);
+    for (let i = 0; i < 160; i += 1) { c.fillStyle = 'hsl(' + i * 37 + ' 70% 50%)'; c.fillRect((i * 191) % 1300, (i * 83) % 660, 60, 40); }
+    const full = await text(await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.6 }));
+    const little = new OffscreenCanvas(320, 164); little.getContext('2d')!.drawImage(canvas, 0, 0, 320, 164);
+    const small = await text(await little.convertToBlob({ type: 'image/jpeg', quality: 0.6 }));
+    for (let d = 1; d <= days!; d += 1) {
+      const change = db.transaction(['minutes', 'waiting'], 'readwrite');
+      for (let n = 0; n < each!; n += 1) {
+        const at = midnight.getTime() - d * 86_400_000 + n * 60_000;
+        const id = crypto.randomUUID();
+        const iso = new Date(at).toISOString();
+        const minute = { id, at: iso, screens: [], otherAppInFront: false, windows: [{ pictured: true, source: { kind: 'window', windowId: 1, area: { left: 0, top: 0, width: 1366, height: 700 }, front: true }, page: { url: 'https://docs.example/castles', title: 'Castles' }, picture: { id: crypto.randomUUID(), takenAt: iso, mime: 'image/jpeg', full, small } }] };
+        size += full.length + small.length;
+        change.objectStore('minutes').put(minute);
+        change.objectStore('waiting').put({ id, deviceId: joined.deviceId, at, pictures: 1, characters: full.length + small.length, tries: 0 });
+      }
+      await new Promise((done, no) => { change.oncomplete = done; change.onabort = no; });
+    }
+    db.close();
+    console.log(size);
+    return [full.length, small.length, size];
+  }, [days, each]).then((s) => { console.log('SAID one picture', s[0], 'characters, small', s[1], ', all', Math.round(s[2]! / 1e6), 'million, minutes', days * each); });
+  const mine = await context.newPage();
+  const cdp = await context.newCDPSession(mine);
+  if (process.argv[4]) await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.argv[4]) });
+  let began = Date.now();
+  await mine.goto(home + 'day.html');
+  await mine.getByText('still waiting to go home').waitFor({ timeout: 60_000 });
+  console.log('SAID first words after', Date.now() - began, 'ms:', await mine.getByText('still waiting to go home').innerText());
+  let seen = 0; let dates = 0;
+  for (;;) {
+    const back = mine.getByRole('button', { name: 'Day before' });
+    if (await back.isDisabled()) break;
+    const heading = await mine.locator('nav.date h2').innerText();
+    began = Date.now();
+    await back.click();
+    await until('the day before', 60, async () => await mine.locator('nav.date h2').innerText() !== heading && await mine.locator('.frame').count() > 0);
+    const frames = await mine.locator('.strip h4 small').allInnerTexts();
+    seen += frames.reduce((sum, t) => sum + parseInt(t, 10), 0);
+    dates += 1;
+    console.log('SAID', await mine.locator('nav.date h2').innerText(), frames.join(' + '), 'in', Date.now() - began, 'ms');
+  }
+  console.log('SAID days that can be opened', dates, ', pictures that can be opened', seen, 'of', days * each);
+  if (dates > 0) {
+    await mine.locator('.frame').first().click();
+    began = Date.now();
+    await until('a full picture', 20, () => mine.evaluate(() => [...document.querySelectorAll('img')].some((i) => i.naturalWidth >= 1366)));
+    console.log('SAID oldest day, a full-size picture shown after', Date.now() - began, 'ms');
+    const heap = await cdp.send('Runtime.getHeapUsage');
+    console.log('SAID page memory', Math.round(heap.usedSize / 1e6), 'MB');
+    if (process.argv[5]) await mine.screenshot({ path: process.argv[5] });
+  }
+  await mine.close();
+  await receiver.start();
+  const { server } = receiver;
+  server.minutes = [];
+  await until('the first arrives', 90, () => server.minutes.length > 0);
+  const from = Date.now();
+  await until('all home, or fifty seconds', 60, () => server.minutes.length >= days * each || Date.now() - from > 48_000);
+  const took = (Date.now() - from) / 1000;
+  console.log('SAID home again:', server.minutes.length, 'arrived in', took.toFixed(1), 's, so', (took / server.minutes.length).toFixed(3), 's each; oldest first', JSON.stringify(server.minutes.map((m) => m.at)) === JSON.stringify(server.minutes.map((m) => m.at).toSorted()));
+  await pause(100);
+} finally { await context.close(); await receiver.stop().catch(() => undefined); rmSync(work, { recursive: true, force: true }); }
```
