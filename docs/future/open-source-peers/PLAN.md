# Plan: similar tools, and the one test they earned us

**Verdict: try first, and what is tried is one test.** Build nothing. Never adopt, join or copy another tool. Run four untouched 20 minute films in the test machine before a child uses 0.1 (read: before any real child joins). If they pass, this folder is finished.

Written 22 December 2026. Nothing here has been run on a laptop or VM. Code read that day, and it was still changing, so find things by name. **PROVEN** = read in code or our notes. **DOCUMENTED** = the maker says so. **GUESS** = needs a test. The web links were read that day by an earlier reader; I did not open them again.

## Background
- Leftajar is a home-made replacement for Google Family Link. A Chrome extension on a child's Chromebook sends a picture of the Chrome desktop each minute to a server at home. 0.1 is pictures. 0.2 adds limits. A child stays on Family Link until 0.2 is proven.
- The research read about twenty similar tools. **None that is finished and kept up covers a Chromebook with pictures.** SCOUT ([source](https://github.com/DigiRelevance/Chromebook-parental-control), MIT) is nearest and has no pictures. PROVEN as far as two searches went.
- One fault elsewhere might be ours. ActivityWatch also relies on a one-minute Chrome alarm. On desktop Chrome it lost the middle of long, untouched videos, and worked when developer tools were open ([199](https://github.com/ActivityWatch/aw-watcher-web/issues/199), 30 September 2025; [211](https://github.com/ActivityWatch/aw-watcher-web/issues/211), 17 January 2026). Users' reports are PROVEN, the cause is unknown, and nobody has reported it on ChromeOS.
- **If it happened here,** a parent could read "Not in use" over an hour of watching. `explain()` in `leftajar/extension/src/gaps.ts` calls time asleep when nothing at all woke us, and an untouched film looks the same. PROVEN by reading.

## What we already know, and why it is not enough
| Evidence | Why it does not settle it |
|---|---|
| A film played 13 minutes with nothing touched, and pictures carried on (seen in the test machine) | Hopeful. But Chrome ran with `--force-devtools-available`, and open developer tools hide this very fault |
| With a 60 second alarm and no tools, each alarm started a new worker (seen in an earlier platform test) | How long that ran is not recorded |
| The unit test "keeps picturing a film nobody touches" passes on paper | The pretend Chrome never stops ringing |
| 20 minutes of untouched film was suggested in the work on screen capture | It never reached the list of tests people work from |

## Smallest useful version
1. One new test row, and one unit test.
2. One cure for silent alarms, **which is already wanted for another reason** (the clock put back). No second cure for films.
3. Fifteen minutes of reading a term. Nothing else: no feature, label or library.

## Step 1. Which cure is in the build? 10 minutes, reading
`grep -n "silentTicks\|nudge\|getPlatformInfo" leftajar/extension/src/*.ts` (and the same in the 0.2 trial copy)

| Found in `worker.ts` | Means | Do |
|---|---|---|
| Neither name (0.1 when read) | Nothing notices silent alarms. `stuckMs` only gives up a hung minute | Fit queue item **T3.1** by hand: Change A of its patch, never the other version |
| `silentTicks` | T3.1 is in | Go on |
| `nudge` and `pulse` (0.2 when read) | Another cure. **Do not add T3.1 beside it:** one only | Go on, and see the warning |

**Warning for 0.2.** `pulse` is a plain 20 second timer. `nudge` waits for 75 seconds of silence and calls nothing in Chrome before that. Chrome stops an idle worker after about 30 seconds ([Chrome](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle), no date, DOCUMENTED). So it is probably dead before it can act. Pages on fun time wake it every 20 seconds (`enforce/page/main.ts`). A **homework** film does not. GUESS: run step 4 with a homework film before trusting it.

## Step 2. A unit test that fails today
In `leftajar/extension/test/worker.test.ts`. First put in T3.1's changes to `fake-chrome.ts` and `laptop.ts`, and its `ticking()` helper. Do **not** use `Laptop.sleep()`: it moves the clock as a stopped alarm would, so it cannot tell the two apart. Not run, not type-checked.

```ts
it('never calls an untouched film "not in use" when Chrome stops ringing', async () => {
  ticking();
  const l = await new Laptop().joined();
  l.chrome.open('https://video.example/film', { playing: true });
  l.chrome.idle = 'idle';
  await l.pass(3);
  l.server.gaps.clear();
  const before = l.server.minutes.length;
  l.chrome.lastRang = Infinity; // awake, but no alarm comes
  await l.pass(4);
  await vi.advanceTimersByTimeAsync(200_000);
  await l.worker.settled();
  if (l.chrome.reloads > 0) { l.chrome.restartExtension(); l.boot(); await l.worker.settled(); }
  else l.chrome.lastRang = -Infinity; // no cure: the alarm comes back by itself
  await l.pass(2);
  expect(l.server.minutes.length).toBeGreaterThan(before);
  expect(l.gaps.filter((g) => g.startsWith('not-in-use'))).toEqual([]);
});
```
See it fail at the last line without the cure, then pass with it. If it passes without, the test is wrong. For 0.2, drive `pulse` and `steady` as that folder's own tests do.

## Step 3. Paste these into the plans
**A test row,** under the 0.1 clock tests (V19 was free; check), run on the second test machine:

```
| **V19** | child | `docs/future/open-source-peers/PLAN.md` step 4: four runs of 20 minutes, nothing touched. A plain page, a film, the film full screen, the film muted | Plain page: a heartbeat a minute. Films: 19 of 20 pictured, never "Not in use" | 100 min, mostly alone | peers |
```
In task T3.1 add "Also covers an untouched film: V19". In M6.6 add "Count the minutes on the server too: 236 of 240, never 'Not in use'".

## Step 4. The film test, V19. About 100 minutes, £0
Follow the usual rules for VM runs. Never a server that holds real data. The other tools' users saw the fault within minutes, so 20 is enough to look.

1. Build with `node leftajar/proof/scripts/stage-vm.ts --out <new folder> --key <throwaway key> --versions <two unused numbers>`. It runs all our tests first, about 15 minutes. Test **the build you mean to ship**, cure included, and write down which cure.
2. Install and join as in the earlier test machine run, on a fresh profile, **without** `--force-devtools-available`. Attach nothing to Chrome during a run. Turn off the VM's dimming, sleep and lock, and write down how.
3. Serve a made-up film page inside the VM. No film file is needed: a canvas redrawn twice a second, `video.srcObject = canvas.captureStream(5)`, and a click to start. For (b) and (c) add a quiet tone. **Never set `loop` with `muted`:** `page.ts` ignores that on purpose, as decoration.
4. Four runs, hands off: (a) plain still page, (b) film, (c) film full screen, (d) film muted. Start each, wait 3 minutes, then run this from a scratch folder:

```js
// node film-check.mjs <out>/data/leftajar.sqlite 20      reads only; start it as the run starts
import { DatabaseSync } from 'node:sqlite';
const [file, minutes] = [process.argv[2], Number(process.argv[3])];
const db = new DatabaseSync(file, { readOnly: true });
const heard = () => db.prepare('SELECT MAX(last_heard_at) AS at FROM laptops WHERE removed_at IS NULL').get().at;
const clock = (ms) => new Date(ms).toISOString().slice(11, 19);
const began = Date.now(), beats = [];
while (Date.now() - began < minutes * 60_000) {
  const at = heard();
  if (at >= began && at !== beats.at(-1)) beats.push(at);
  await new Promise((done) => { setTimeout(done, 20_000); });
}
const ended = Date.now(), marks = [began, ...beats, ended];
await new Promise((done) => { setTimeout(done, 150_000); }); // late pictures
console.log('heartbeats', beats.length, 'longest silence', Math.round(Math.max(...marks.slice(1).map((m, i) => m - marks[i])) / 1000) + ' s');
const rows = db.prepare('SELECT at, received_at FROM minutes WHERE at >= ? AND at < ? ORDER BY at').all(began, ended);
console.log('pictured minutes', rows.length, 'arrived over 2 minutes late', rows.filter((r) => r.received_at - r.at > 120_000).length);
for (const g of db.prepare('SELECT * FROM gaps WHERE to_at > ? AND from_at < ?').all(began, ended)) console.log(g.reason, clock(g.from_at), clock(g.to_at));
```

| Seen | Means | Do |
|---|---|---|
| (a) silence never over 150 s and no pictures. (b) to (d) 19 or more of 20, no `not-in-use` | **Pass** | Stop. Close this folder |
| Silence over 150 s, but those minutes arrive late | The network or tunnel dropped | Mend it and run again |
| Silence over 150 s, pictures missing for good | **The ActivityWatch fault is real here** | See below |
| Regular heartbeats, but `not-in-use` in a film | The timer is fine. We misjudged the film | `lookInside` in `page.ts`, `inUse` in `minute.ts` |
| Regular heartbeats, `failed` or `not-pictured` | Another fault | Not this plan |

(a) says most about Chrome's own alarms: with T3.1 in, the worker still sleeps when nobody is there. T3.1 restarts after about 200 seconds of silence, so if it is *needed* during a film, the run fails the 19 of 20. That is right: a restart every few minutes is a rescue, not a cure.

**If the fault is real:** repeat that one run twice. If there is no cure yet, or 0.2's worker slept, keep it awake while in use (T3.1's `getPlatformInfo` line) and repeat. If it still stops, try a hidden page that messages the worker every 20 seconds, written from scratch. It can wake a stopped worker, which a timer inside it cannot. It needs the `offscreen` permission, and Chrome lists no honest reason for "keep awake" ([Chrome](https://developer.chrome.com/docs/extensions/reference/api/offscreen), no date, DOCUMENTED). So it is the last resort, and needs its own plan.

**Do not** delete the "Not in use" label for sleep, as the research suggested. Its line has gone, and every shut lid would read "No word".

## Step 5. The same on a real Chromebook
M6.6 already plays a film for four hours. Count minutes there. If it will not happen before a child uses 0.1, do one hour on battery: 58 of 60. Repeat V19 (b) and a homework film before 0.2, because its worker is different.

## Step 6. Once a term, 15 minutes
Read the faults closed since last time in SCOUT, [ScreenGuard](https://github.com/adambie/screenguard) and [ActivityWatch's Chrome extension](https://github.com/ActivityWatch/aw-watcher-web). (Not kidCTL: it has no Chromebook version.) Ask of each, "could that be us?" If yes, add one test row, not a feature. Read only: post nothing.

## Settled, so do not reopen
- **Copy no code,** whatever the licence. GPL, AGPL and "none stated" forbid it for us. MIT, Apache-2.0 and MPL-2.0 allow it, and our own rule still says no.
- Nine faults called "handled" in earlier research were checked by reading unfinished 0.2 code. Its tests 3 to 7 are the real check. **Before 0.2, compare them with the tests already listed** and add only what is missing: server away from the start, Wi-Fi lost part way, ten reconnects.
- Its counts of projects cannot be repeated. Call them GUESS and do not quote them.
- Hiding, key logging, live view, remote control and an AI that shuts pages: never.

## Decisions for a parent
None to start. One for later, only if Chrome ever closes our way of taking pictures: is Truple acceptable? It is 160 US dollars a year ([Truple](https://truple.io), no date, DOCUMENTED), the pictures leave the house, and sharing must be allowed again after each power-off. Recommended: not now.

## Cost, privacy, undo
- **Cost:** £0. T3.1 adds about 2p a year of power (GUESS).
- **Privacy:** no change. Made-up pages, a pretend child, nothing new collected or sent. Delete the throwaway folder and VM profile afterwards.
- **Undo:** remove the test row. T3.1 comes out as an ordinary update, and stores nothing new.

## When to stop
- V19 passes and M6.6 counts well: finished.
- Two terms of reading give nothing: stop reading.
- Two days spent on a real fault without 19 of 20: stop, keep the honest label, and tell a parent that long films may show gaps.
- Think again about another tool only if one shows **pictures of a whole Chromebook screen, kept at home, and a year of upkeep**.
