# Seeing problems before the parents do

23 December 2026. **PROVEN**: seen in my test run on a desktop computer, or read in our code where it says "read". **DOCUMENTED**: an outside source, linked. **GUESS**: not checked. No browser and no real laptop.

Base: a copy of `leftajar/`, the joined 0.1. It has no server rule for lost or stuck pictures yet.

## 1. The answer

Three small things. 27 lines added and 6 removed in product code, and one crontab line. No contract, database, laptop or Kubernetes change.

1. **`/well` on the family server.** `ok` only if home can do what was promised: save a picture, delete old ones, and has room.
2. **One crontab line** at home asks `/well` once an hour and, if all is good, tells a watcher outside. **Twelve hours without that sends one email.** Needs a parent's yes and a free account.
3. **One word on the parent's card.** "N minutes of pictures still to arrive" now stays for two days after a laptop was last heard from, not for two and a half minutes.

Nothing else. No ring, no email about any laptop, no new red line, no dashboard, no log.

**What "before the parents do" honestly means here.** Faults at home arrive unprompted. Faults on a laptop do not: they wait on the page until somebody looks. That keeps to what is already settled ("page only"; never ring for silence or "Not pictured": `tune/17.md`, `knowledge/DECISIONS.md`, gap G6).

## 2. Exact behaviour

`GET /well`, no sign-in, never used by Kubernetes:

| Home | Answer |
|---|---|
| All right | 200 `ok` |
| No clean-up has finished for over 3 hours (it runs hourly) | 503 `old pictures are not being deleted` |
| A small file cannot be written, synced and removed in `pictures/` | 503 `pictures cannot be saved` |
| Under a tenth of the disk free (the parent page's own test) | 503 `the disk is nearly full` |

It reads no laptop, child, minute or gap. So nothing a child does on a laptop can set it off, and it can tell nothing about them. Anyone on the home network can ask it, and learns only the state of the server. `/health` stays as it is: if the liveness probe used `/well`, a full disk would restart the server over and over, which mends nothing ([Kubernetes probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/), opened 23 December, DOCUMENTED).

The line, on any machine at home that is always on (the server itself will do: if it dies, silence is the message). `$HOME/.leftajar-watch` holds `HOST=` and `PING=`, mode 600, because whoever has `PING` can fake "all well".

```
17 * * * * . "$HOME/.leftajar-watch" && curl -fsS -m 20 -o /dev/null "https://$HOST/well" && echo | openssl s_client -connect "$HOST:443" -servername "$HOST" 2>/dev/null | openssl x509 -noout -checkend 864000 >/dev/null && curl -fsS -m 20 -o /dev/null "$PING"
```

Watcher settings: Period 1 hour, Grace 11 hours. The alert goes when both have passed ([Healthchecks, configuring checks](https://healthchecks.io/docs/configuring_checks/), opened 23 December, DOCUMENTED). The free plan lists 20 checks ([pricing](https://healthchecks.io/pricing/), opened 23 December, DOCUMENTED). It learns the home's internet address and when home is well. Nothing about the family.

The certificate part: `curl` refuses a certificate it cannot check ([error 60](https://curl.se/libcurl/c/libcurl-errors.html), opened 23 December, DOCUMENTED), so an expired one stops the message. `openssl` gives ten days' warning ([`-checkend`](https://docs.openssl.org/master/man1/openssl-x509/), opened 23 December, DOCUMENTED). A certificate tool such as cert-manager renews two thirds of the way through by default ([certificate](https://cert-manager.io/docs/usage/certificate/), opened 23 December, DOCUMENTED), so ten days does not ring early while certificates last 45 days or more.

## 3. What is caught, and how soon

| Fault | Who learns, how | Within | Mark |
|---|---|---|---|
| Server, pod, its machine, proxy, home name or internet down. Power cut | One email to the parents | 12 h | DOCUMENTED for the timer. GUESS that the free plan sends one email, to each address: not on the pages I opened |
| Certificate renewal stopped | Email | About 10 days before it expires | DOCUMENTED |
| Pictures cannot be saved (folder ownership, read-only disk) | `/well`, then email | 12 h | PROVEN as far as the 503, for a folder made read-only. GUESS for the others. No email has been seen |
| Old pictures not being deleted, so the 7 day promise is breaking | `/well`, then email | About 15 h | PROVEN as far as the 503, with a moved clock. No real failed delete made |
| Disk nearly full | `/well`, then email, and the page as now | 12 h | Read |
| A laptop says its pictures are failing | Red line, as now | When a parent looks | Read |
| Pictures taken but not getting in | "Still to arrive" on the card, number not falling | When a parent looks | PROVEN for the words |
| Leftajar removed, laptop reset, lid shut | **Nothing tells these apart.** The weekly look on the laptop | A week at worst | |
| The server refuses every upload through its own bug | No email. The card's number grows | When a parent looks | |
| Damaged database, wrong server clock, `updates` program down | **Not checked** | | |

## 4. Noise

Emails in a year = the number of times home could not do its job for 12 hours together, plus the times the watcher could not hear of it for that long: internet down, the machine with the crontab switched off on purpose, the watcher's own outage. In the first of those, pictures still flow at home. No condition reads a laptop, so a shut lid, a holiday, a help visit or a child's evening cannot send one. My guess for a normal house is 0 to 2 a year (GUESS). A restart, an update or a router reboot is far under 12 hours.

One trap: I expect that while `/well` is red for one reason, a second fault sends nothing new (GUESS). Read `df` on the server before switching on: if the disk is already over 90% full, this starts red.

## 5. What I ran, and two faults in the work already waiting

All run in throwaway copies.

| Run | Result |
|---|---|
| `server/test/well.test.ts` (section 9): healthy; pictures folder read-only; clean-up overdue; a laptop claiming failure with 500 waiting, then three silent days | 4 of 4 pass |
| In the read-only case, on today's code | Every send is refused, `/health` says `ok`, and the card shows no red. PROVEN |
| `parent/test/behind.test.ts`: the count stays at 9 hours and is gone at 49 | Passes. Fails on the unchanged page |
| The write check removed from `/well` | The read-only test fails |
| The clean-up age check removed | The overdue test fails |
| Those two new files and the existing `pages.test.ts` | 42 of 42 pass |
| All server tests, with the change | 107 of 107 pass, in 20 files |
| Type check, `server` and `parent` | ok |
| The parts of the crontab line | `curl -fsS`: exit 0 on 200, 22 on 503, 60 on an untrusted certificate. `openssl -checkend` on a 5 day certificate: exit 0 for 1 day, 1 for 10 days |

The whole line has not been run on a real server, and that the machine can reach the address and has both programs is a GUESS.

**Fault A: the planned "well" file would report all well while no picture can be saved.** Part A of the reliability plan, chosen by `tune/23.md`, writes its proof into `data/`, not `data/pictures/`. I added its `noteWell` (test in section 9), made `pictures/` read-only, had a send refused, and ran the clean-up: the file was freshly written and `/health` said `ok`, so the watcher would stay green. PROVEN. The same plan's stuck rule would still have turned the page red, but sent no email. **The limit:** once a picture there falls due for deletion, I expect the delete to fail and the file to go stale (read). So the blind spell is up to 7 days on a new server or after a quiet week, and shorter in daily use. It is also a rare fault (GUESS).

A note for whoever joins `late-T23_1.patch` (its own write-up names the base and the likely clash): on a copy of `leftajar/` the second hunk does not apply at `server/src/laptops.ts:83`, because that line now carries `joinedAt`. PROVEN twice, some hours apart. It needs a hand merge.

**Fault B: with old pictures stuck on a laptop, that patch's red line follows what the child is doing.** On the base the patch was written for, with the patch: 16 waiting at every call, new pictures getting in, no red for 20 minutes. Then a quarter of an hour on a page that is left out: red. Two minutes of ordinary pages: gone. PROVEN in a server test (section 9). By reading, the same happens after ten minutes awake with no picture for any reason: nobody there, an Android app, a help page. **The limit:** it needs ten or more minutes that the server will never take, from a bug or a mismatch of versions (how often: GUESS). But gap G6 says no alarm follows "Not pictured", and a help page is "Not pictured". The card change here shows the same steady number whatever the child does.

**The "lost" rule, which I leave out.** `tune/23.md` added it because a laptop counted a picture as good when taken. In the joined 0.1 the count is cleared only after the picture is saved (`extension/src/worker.ts` 215 and 233, read), so that reason has mostly gone. One case is left, by reading: a saved minute that fails the laptop's own check at sending is swapped for a "failed" gap (`extension/src/send.ts` 89, `shelf-database.ts` `loseMinute`) and nothing counts it as failing. If every new minute did that, the laptop would never say failing, the card would show nothing, and only a server "lost" rule would turn the line red. It would take a bug of our own (how likely: GUESS). If that is worth about a dozen lines to you, take `losing()` from the patch.

## 6. Cost

- Code: 27 lines added, 6 removed. One new server path.
- Running: once an hour, one tiny file written and removed. Money: £0 on today's free plan.
- A parent: about ten minutes, once, to open the account and add both addresses (GUESS).
- Shipping: the next server image. No laptop update.

## 7. How to prove it

1. In a copy of `leftajar/`, apply section 8, save `well.test.ts` and `behind.test.ts` from section 9, then `npx vitest run server/test/well.test.ts parent/test/behind.test.ts --maxWorkers=1`.
2. On a throwaway server not running as root: `chmod 500` on `pictures/`. Expect `/well` 503 and `/health` 200. Put it back: 200.
3. Fill a small test disk past 90%. Expect 503.
4. **Once, for real, before a real child:** comment out the crontab line for 13 hours. Expect one email to each parent. Restore it and see the check go green. An alarm nobody has seen is a guess.

## 8. The change

```diff
diff --git a/server/src/family.ts b/server/src/family.ts
--- a/server/src/family.ts
+++ b/server/src/family.ts
@@ -1,10 +1,12 @@
+import { randomUUID } from 'node:crypto';
 import { chmodSync, mkdirSync } from 'node:fs';
+import { rm, writeFile } from 'node:fs/promises';
 import { join } from 'node:path';
 import { ApiError, createFetchHandler, ErrorBody, isNewer, limits, statuses } from '@leftajar/contract';
 import { cleanUp } from './clean-up.ts';
 import type { Core } from './core.ts';
 import { databaseFile, openDatabase } from './db.ts';
-import { createHandlers, openPicture } from './handlers.ts';
+import { createHandlers, nearlyFull, openPicture } from './handlers.ts';
 import type { Household } from './household.ts';
 import { identifyLaptop } from './laptops.ts';
 import { loadParentPage } from './parent-page.ts';
@@ -13,6 +15,8 @@ import { checkKey, createSeal } from './seal.ts';
 import { identifyParent } from './sign-in.ts';
 
 const strayAgeMs = 3_600_000;
+/** Clean-up runs hourly. One run missed is not a fault. */
+const cleanedWithinMs = 3 * 3_600_000;
 
 export type Family = {
   /** The whole private server. A test can call it without a port. */
@@ -67,9 +71,27 @@ export async function openFamily(options: {
   });
   const page = options.parentDir === null ? () => new Response('Not found', { status: 404 }) : loadParentPage(options.parentDir);
 
+  /** openFamily cleaned a moment ago, or we would not be here. */
+  let cleanedAt = core.now();
+  /**
+   * For a watcher at home, never for Kubernetes: a restart would mend none of these. 'ok' only if home can do what was
+   * promised. Nothing here looks at a laptop or a child, so nothing a child does can change the answer.
+   */
+  async function well(): Promise<Response> {
+    const not = (why: string): Response => new Response(why, { status: 503 });
+    if (core.now() - cleanedAt > cleanedWithinMs) return not('old pictures are not being deleted');
+    const probe = join(pictureDir, 'well-' + randomUUID());
+    try {
+      await writeFile(probe, 'ok', { flush: true });
+      await rm(probe);
+    } catch { return not('pictures cannot be saved'); }
+    return (await nearlyFull(core)) ? not('the disk is nearly full') : new Response('ok');
+  }
+
   async function answer(request: Request): Promise<Response> {
     const { pathname } = new URL(request.url);
     if (pathname === '/health') return new Response('ok');
+    if (pathname === '/well') return well();
     if (!pathname.startsWith('/api/')) return page(request);
     const limit = bodyLimits[pathname] ?? 20_000;
     if (Number(request.headers.get('content-length') ?? 0) > limit) return tooBig();
@@ -85,7 +107,7 @@ export async function openFamily(options: {
   }
   return {
     fetch: (request) => track(answer(request)),
-    cleanUp: () => track(cleanUp(core, strayAgeMs)),
+    cleanUp: () => track(cleanUp(core, strayAgeMs).then(() => { cleanedAt = core.now(); })),
     async close() {
       await Promise.allSettled(running);
       db.close();
diff --git a/server/src/handlers.ts b/server/src/handlers.ts
--- a/server/src/handlers.ts
+++ b/server/src/handlers.ts
@@ -45,7 +45,7 @@ export function createHandlers(core: Core, newestVersion: (childId: string | nul
 }
 
 /** Under a tenth free. At a twentieth Kubernetes stops us, and may delete our image. A disk that will not say must not shut the page. */
-const nearlyFull = (core: Core): Promise<boolean> => statfs(core.pictureDir).then(({ bavail, blocks }) => bavail / blocks < 0.1, () => false);
+export const nearlyFull = (core: Core): Promise<boolean> => statfs(core.pictureDir).then(({ bavail, blocks }) => bavail / blocks < 0.1, () => false);
 
 const whoIs = (caller: Caller): { kind: Caller['kind']; name: string } =>
   ({ kind: caller.kind, name: caller.kind === 'parent' ? caller.name : caller.deviceId });
diff --git a/parent/src/parent-page.ts b/parent/src/parent-page.ts
--- a/parent/src/parent-page.ts
+++ b/parent/src/parent-page.ts
@@ -20,8 +20,6 @@ type State = {
 const everyMinute = 60_000;
 /** What is on show has missed a refresh. */
 const oldMs = 90_000;
-/** Laptops speak once a minute. The same limit as "just now". */
-const freshMs = 150_000;
 const twoDaysMs = 48 * 3_600_000;
 /** Never "none" for a day that has not been read. */
 const notLoaded = 'Pictures not loaded yet';
@@ -279,7 +277,8 @@ function nowCard(child: Child, { overview, todays, unread }: State, now: number,
   const silentMs = (l: LaptopView, until: string): number => (l.lastHeardAt === null ? Infinity : Date.parse(until) - Date.parse(l.lastHeardAt));
   // A laptop replaced by another must not raise an alarm for ever. One that has only gone quiet keeps it.
   const failing = heard !== undefined && child.laptops.some((l) => l.picturesFailing && silentMs(l, heard) < twoDaysMs);
-  const behind = child.laptops.find((l) => l.waiting > 10 && silentMs(l, overview.serverTime) < freshMs);
+  // Still said after the lid shuts: pictures that never get in must not leave the card with it.
+  const behind = child.laptops.find((l) => l.waiting > 10 && silentMs(l, overview.serverTime) < twoDaysMs);
   const longSilent = heard !== undefined && child.laptops.every((l) => silentMs(l, overview.serverTime) > twoDaysMs);
   return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><h1>${child.name}</h1>
     ${unread.has(child.childId) && html`<p class="alarm" role="alert">Pictures could not be read.${day && ' These may be old.'} <button data-do="again">Try again</button></p>`}
```

## 9. Tests

`server/test/well.test.ts`:

```ts
import { chmodSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { beat, gap, minuteAt, setUp, start, minute, day } from './helpers.ts';

const said = async (origin: string) => { const r = await fetch(origin + '/well'); return [r.status, await r.text()]; };

test('well, and it leaves nothing behind', async () => {
  const { origin, dataDir } = await setUp();
  expect(await said(origin)).toEqual([200, 'ok']);
  expect(readdirSync(join(dataDir, 'pictures'))).toEqual([]);
});

test('pictures that cannot be saved: not well, though /health says ok and no red line shows', async () => {
  const { origin, dataDir, laptop, parent, clock, onInternalError } = await setUp();
  const child = await laptop();
  const { call } = await parent();
  chmodSync(join(dataDir, 'pictures'), 0o500);
  try {
    clock.now = start + 20 * minute;
    await expect(child.call('sendMinute', minuteAt(start + 19 * minute))).rejects.toThrow();
    await child.call('heartbeat', beat({ waiting: 300 }));
    expect((await call('overview', {})).children[0]!.laptops[0]!.picturesFailing).toBe(false);
    expect((await fetch(origin + '/health')).status).toBe(200);
    expect(await said(origin)).toEqual([503, 'pictures cannot be saved']);
  } finally { chmodSync(join(dataDir, 'pictures'), 0o700); onInternalError.mockClear(); }
  expect(await said(origin)).toEqual([200, 'ok']);
});

test('not well when clean-up has not finished for over three hours, and well once it has', async () => {
  const { origin, clock, family } = await setUp();
  clock.now = start + 180 * minute;
  expect((await said(origin))[0]).toBe(200);
  clock.now += minute;
  expect(await said(origin)).toEqual([503, 'old pictures are not being deleted']);
  await family.cleanUp();
  expect((await said(origin))[0]).toBe(200);
});

test('nothing a child or a laptop does changes the answer', async () => {
  const { origin, laptop, clock, family } = await setUp();
  const child = await laptop();
  clock.now = start + 600 * minute;
  await family.cleanUp();
  await child.call('sendGaps', { gaps: [gap(start, start + 200 * minute, 'not-pictured'), gap(start + 200 * minute, start + 300 * minute, 'failed')] });
  await child.call('heartbeat', beat({ waiting: 500, picturesFailing: true }));
  expect((await said(origin))[0]).toBe(200);
  clock.now += 3 * day; // shut in a bag
  await family.cleanUp();
  expect((await said(origin))[0]).toBe(200);
});
```

`parent/test/behind.test.ts`:

```ts
import { expect, test } from 'vitest';
import { home as drawHome } from '../src/parent-page.ts';
import { pretendHousehold } from './household.ts';

test('pictures that have not got in are still counted on the card for two days after the lid shuts', () => {
  const { overview } = pretendHousehold();
  const [child] = overview.children;
  const drawn = (hoursAgo: number): string => {
    const lastHeardAt = new Date(Date.parse(overview.serverTime) - hoursAgo * 3_600_000).toISOString();
    const children = [{ ...child!, laptops: [{ ...child!.laptops[0]!, waiting: 300, lastHeardAt }] }];
    return drawHome({ overview: { ...overview, children }, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() }).text;
  };
  expect(drawn(9)).toContain('300 minutes of pictures still to arrive');
  expect(drawn(49)).not.toContain('still to arrive</p>');
});
```

`server/test/wellfile.test.ts`, for fault A. First add to `server/src/family.ts` the `noteWell` of that Part A (import `closeSync`, `fsyncSync`, `openSync`, `writeSync`, `get` and `type Db`), and call it in `.then` after `cleanUp(core, strayAgeMs)`. I shortened its message and left out its extra call at start, neither of which this test depends on.

```ts
import { chmodSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { beat, minuteAt, setUp, start, minute } from './helpers.ts';

test('the hourly well file is written while no picture can be saved', async () => {
  const { laptop, parent, clock, dataDir, family, origin, onInternalError } = await setUp();
  const child = await laptop();
  const { call } = await parent();
  chmodSync(join(dataDir, 'pictures'), 0o500);
  try {
    clock.now = start + 20 * minute;
    await expect(child.call('sendMinute', minuteAt(start + 19 * minute))).rejects.toThrow();
    await family.cleanUp();
    expect(existsSync(join(dataDir, 'well'))).toBe(true);
    expect(Date.now() - Date.parse(readFileSync(join(dataDir, 'well'), 'utf8'))).toBeLessThan(10_000);
    expect((await fetch(origin + '/health')).status).toBe(200);
    await child.call('heartbeat', beat({ waiting: 300 }));
    expect((await call('overview', {})).children[0]!.laptops[0]!.picturesFailing).toBe(false);
  } finally { chmodSync(join(dataDir, 'pictures'), 0o700); onInternalError.mockClear(); }
});
```

The test for fault B, run on the same base with `late-T23_1.patch` applied, as `server/test/help.test.ts`:

```ts
import { expect, test } from 'vitest';
import { beat, gap, minute, minuteAt, setUp, start } from './helpers.ts';

/** Fifteen old minutes that can never get in stay counted. New ones get through until the child needs help. */
test('with old minutes stuck on the laptop, the red line follows what the child is doing', async () => {
  const { laptop, parent, clock } = await setUp();
  const child = await laptop();
  const { call } = await parent();
  const red = async () => (await call('overview', {})).children[0]!.laptops[0]!.picturesFailing;
  const seen: boolean[] = [];
  const step = async (i: number, help: boolean) => {
    clock.now = start + i * minute;
    await child.call('heartbeat', beat({ waiting: 16 }));
    if (help) await child.call('sendGaps', { gaps: [gap(start + i * minute, start + (i + 1) * minute, 'not-pictured')] });
    else await child.call('sendMinute', minuteAt(start + i * minute));
    seen.push(await red());
  };
  for (let i = 0; i < 20; i++) await step(i, false);
  expect(seen.filter(Boolean)).toHaveLength(0);
  for (let i = 20; i < 35; i++) await step(i, true); // a quarter of an hour on a help page
  expect(seen.at(-1)).toBe(true);
  await step(35, false);
  await step(36, false);
  expect(seen.at(-1)).toBe(false);
});
```

## 10. What this gives up

- **No unprompted word about any laptop.** A parent who does not look does not learn.
- **Stuck pictures are a grey line, not a red one.** Somebody has to notice a number that stays. A folder that cannot be saved to, the cause `tune/23.md` guessed likeliest, now sends an email.
- After two days without a word the count leaves the card. "If the laptop has been used at home since, something is wrong" takes its place, and the number stays under "Laptops".
- No check of the database's soundness, the server's clock or the `updates` program. The planned script checked the first two.
- A bug that refuses uploads while the disk is fine sends no email.
- A bug that makes the laptop drop every minute at sending shows nowhere but the day's gaps (the "lost" case in section 5).
- `/well` needs no sign-in and does a synced write on every call. Anyone on the home Wi-Fi, a child included, could call it in a loop. If that matters, remember the answer for a minute.
- **If the parents say no to the account:** do not add `/well`, nothing would read it. Ship only the card change, and nothing at all will tell them that home has failed until they look.

## Question for the parents

Will one of you open the free watcher account? (This is already on the list of open questions.) My answer: yes.
