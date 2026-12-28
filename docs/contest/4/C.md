# One picture a minute: keep it, add no watching, say what it misses

23 December 2026. Marks: **PROVEN** = run here with our own stand-in for Chrome, or read in our code (nothing here ran on a Chromebook or in a real browser). **DOCUMENTED** = a maker or a standard says so. **GUESS** = needs a test. "Reported" = taken from another file in this project and not re-run. **W** is the newer state of `leftajar/`, still being written. **L** is an earlier copy of 0.1.

## The answer

1. **Keep one plain picture a minute.** No random second, no extra pictures on a page change, a comment or a return.
2. **Throw nothing away for looking the same.** No change detection on the laptop or the server.
3. **Keep the storage as W has it:** full picture and small copy, 7 days, no backup.
4. **Change two pieces of wording,** because the pages do not say the biggest thing they miss, and they call a child who is reading "left alone". Patch in section 5, run here.
5. **For a message that is up for seconds, the answer is the child telling,** not more pictures: the button already planned in `swarm/tune/11b.md` for 0.3.

## Why nothing at the same number of pictures does better

Take any timetable of pictures that does not depend on what is on the screen and averages one a minute. Something is shown once, for L seconds, starting at a moment unrelated to the timetable.

- The average number of pictures that fall inside it is L/60.
- The chance of at least one can never exceed the average number. So **the chance is at most L/60**.
- A plain 60 second timer reaches that limit exactly for L up to 60, and is certain beyond.

So, for a single unplanned event, **no schedule with the same amount of watching catches it more often than the plain timer.** To catch more you must take more pictures, or make the program look at what the page is doing and choose its moment. Both are more watching. (Arithmetic. It assumes the picture works.)

A random second in each minute, for example, gives the same number of pictures and catches a 60 second event 5 times in 6 instead of every time. Its one gain: a child cannot learn the second.

## 1. Timing: exact behaviour

This is what W does, apart from where marked. It needs no change.

| When | What happens | How sure |
|---|---|---|
| Every 60 seconds, awake and joined | One look. At most one picture of each Chrome window on show | PROVEN (test 4; `worker.ts keepTime`). Reported: 99 in a row in the test machine, 59.9 to 60.1 s apart |
| Just joined | One at once | PROVEN by reading |
| Tab switch, new page, window focus, return from idle, opening My pictures | **No picture** | PROVEN (test 2). Only the minute alarm and joining reach the camera |
| A second alarm within 30 seconds | Nothing | PROVEN (test 3) |
| Is anyone using it? | Not locked, and any of: a touch or key in the last 120 s; a shown page playing a video (muted counts, a muted loop does not); any tab making sound | PROVEN (`minute.ts takeMinute`, `page.ts lookInside`) |
| Lock or sleep | Nothing, and **no catching up** afterwards | PROVEN by reading (there is an existing test, not re-run) |
| Page still loading, or changed during the picture | One wait or one more try, then give up for that window | PROVEN by reading |
| A minute hangs for 90 seconds | Given up. Nothing from it is saved | PROVEN by reading (there is an existing test, not re-run) |
| Clock put back | W restarts itself. **L stops taking pictures** (must-fix 1, known) | Reported |
| Private page, password box, help site | Nothing of it, and no reason given | Settled in `spec/1.md`. Not re-argued here |

**Not worth doing**

| Idea | Why not |
|---|---|
| Every 30 seconds | Twice the pictures of the child and twice the storage. A 10 second event goes from 1 in 6 to 1 in 3 |
| A picture on each page or tab change | Turns a sample into a trail of where the child went. Reported estimate: about 60 more an evening, on guessed habits (`topics/screens-capture.md` 8) |
| A picture when a comment or chat appears | Our code would have to read documents and chats to know. Reported estimate: about 12 more an evening. Never tried on a real Google Doc |
| Waiting 5 minutes instead of 2 before "not in use" | Up to 3 more pictures of an abandoned screen each time. `spec/1.md` says the fun clock uses the same answer, so a child would also be charged for walking away |

## 2. Change detection: none

- **Dropping look-alikes is unsafe.** Reported (`topics/screens-capture.md` 6, run on a desktop computer): on the usual 64 point fingerprint an added unkind comment moved 1 point, and a one-word comment, or a kind comment swapped for an unkind one, moved none.
- **Dropping them also makes a false gap:** the parent would read "no picture" for time that was watched.
- **Today nothing is dropped.** PROVEN: 30 minutes of byte-identical pictures gave 31 sent (test 1). A change that skips an identical one makes that test fail (run here).
- **Storing identical ones once would lose nothing, and is still not worth it.** It saves only disk, which is not short (below), and needs a new record type and a shared file that clean-up must not delete while a younger minute points at it.
- **Folding for the reader is already there:** neighbouring minutes on one address are grouped (`parent/src/strips.ts strip`, PROVEN by reading). Every picture stays one tap away.

## 3. Storage and what it costs

**Format.** JPEG, quality 60 (30 if it is over 4,000,000 characters), full width, plus a 320 wide copy. Reported sizes, desktop computer, made-up and public pages: 70 KB average at 1366 wide (largest 108), 103 KB at 1920 (largest 190), small copy about 3.5 KB (`tune/1.md` 2). Real Chromebook sizes: not measured.

**On the server, for a family with two children, say, 7 days.** Sum: 2 x 7 x hours a day x 60 x windows on show x (full + small).

| Use | Size |
|---|---|
| 3 hours a day, one window, 106.5 KB | about 0.27 GB |
| 8 hours a day, two windows, 193.5 KB | about 2.6 GB |

The files I read quote different totals because they assume different hours. Use the sum. After 7 days a picture is deleted, file first and then its row, with no backup (decided; `clean-up.ts`). The server's cap of 2,880 minutes a day for each laptop is above a full week away at 4 hours a day (1,680).

**On a laptop away from home.** W holds 4,000 pictures, 600 million characters or 7 days, oldest dropped first and shown as "Picture lost". The comment in `shelf.ts` promises a week at four hours a day with two windows. **That holds only if picture plus small copy average about 134 KB or less** (600,000,000 characters / 3,360 pictures, three bytes to four characters). PROVEN (test 5): at 115 KB nothing is lost and at 155 KB pictures are lost (457 of 3,360 by the same sum). The 146 KB pass mark in `TUNE-QUEUE.md` M8.1 comes from `tune/1.md`, where it is the size at which 3,000 pictures fit. A four hour week with two windows is 3,360, so a laptop can pass that mark and still not hold it. L holds half as much (300 million characters, by reading): at 115 KB it would lose about 1,400 of the 3,360. The doubling is in W; it must reach the laptops before any trip.

**Battery and processor:** not measured. Nothing here adds to them.

## 4. What is missed

| What | How often, and what the parent sees |
|---|---|
| Something shown once for 5, 10, 30, 60 seconds | Caught 1 in 12, 1 in 6, 1 in 2, always. PROVEN with the real timer code and no capture delay (test 4: from exactly L of 60 starting seconds) |
| The same 10 second thing on ten separate occasions | Caught at least once about 84% of the time, if the occasions are unrelated (arithmetic) |
| A comment typed and deleted within the minute | As the first row |
| A shut comment panel, text off the screen, a background tab, the other half of a split window | Never. The split half shows as a grey box |
| A covered or minimised window, another desk, a ninth picture | Never |
| Floating video, side panel, menu, notification, any sound | Never, **with no mark** |
| Android apps, Files, Settings | Never. "Outside Chrome" or a grey box |
| Reading for more than 2 minutes without touching | Stops, and reads "Not in use" |
| Clicking quickly from page to page | Some minutes read "Not pictured" |
| Browser shut, guest, another account | Nothing at all. "No word" |

**And what is taken that nobody may expect:** up to 2 more minutes of a screen after the child walks away, and every minute for as long as any tab makes sound, or a page on show plays a video, on an unlocked laptop. A radio tab counts.

## 5. The two wording changes

The child's notice says "once a minute" and "Pictures miss a lot" (`words.ts notice`). A search of `parent/src` and `extension/src` found no line, for a parent or a child, that says short things are usually missed. The page key, which both see, lists floating videos and split windows and leaves out the far bigger miss. It cuts both ways: a parent must not read "not in the pictures" as "did not happen", nor one picture of a game as an hour of it. The child reads the same words.

`spec/3.md` section 6 already proposes dropping "left alone" as untrue of a child reading. This adds the sound and video condition, which the code has, and the reading line.

```diff
--- a/parent/src/day.ts
+++ b/parent/src/day.ts
@@ -87,4 +87,4 @@
 /** What the grey words mean, for whoever wonders. Both pages show all of it, whatever happened that day. */
 export const drawKey = (): Html => html`<details class="key"><summary>What the gaps mean</summary><dl>
   ${(['not-in-use', 'not-pictured', 'other-app', 'failed', 'no-room', 'no-word'] as const).map(gapWords).map(({ short, long }) => html`<dt>${short}</dt><dd>${long}</dd>`)}
-  <dt>Pictures do not show everything</dt><dd>A video floating in a small box, a side panel, a menu, a notification and any sound are missed, with no mark to say so. A small window floated above a bigger one can be missed too. If a window is split in two, only the half last clicked is pictured. A grey box may be a window on another desk.</dd></dl></details>`;
+  <dt>Pictures do not show everything</dt><dd>One picture is taken each minute, so something on screen for less than a minute is often missed. Not seeing a thing here does not mean it did not happen. A picture shows one moment, not how long it lasted. A video floating in a small box, a side panel, a menu, a notification and any sound are missed, with no mark to say so. A small window floated above a bigger one can be missed too. If a window is split in two, only the half last clicked is pictured. A grey box may be a window on another desk.</dd></dl></details>`;
--- a/parent/src/words.ts
+++ b/parent/src/words.ts
@@ -8,7 +8,7 @@
  */
 export function gapWords(reason: ShownGap['reason']): Words {
   switch (reason) {
-    case 'not-in-use': return { short: 'Not in use', long: 'The laptop was shut, locked or left alone.' };
+    case 'not-in-use': return { short: 'Not in use', long: 'The laptop was shut or locked, or nobody had touched it for two minutes and nothing was playing. Reading quietly can look like this.' };
     case 'not-pictured': return { short: 'Not pictured', long: 'Some pages are never pictured, such as new tabs, sign-in pages, banks, video calls and help sites. Nobody is told which it was.' };
     case 'other-app': return { short: 'Outside Chrome', long: 'No Chrome window was in use. It may have been the launcher, the view of all open windows, an empty desk or an Android app. We cannot picture those.' };
     case 'failed': return { short: 'Did not work', long: 'The picture did not work. That is a fault of ours.' };
```

PROVEN here: with a new test in `parent/test/pages.test.ts` (below), 1 of 37 failed before the change and 37 of 37 passed after. The browser page test was not run.

```ts
test('both pages say that a picture a minute misses short things, and that reading quietly can look absent', () => {
  const key = drawKey().text;
  expect(key).toMatch(/less than a minute is often missed/);
  expect(key).toMatch(/does not mean it did not happen/);
  expect(gapWords('not-in-use').long).toMatch(/nothing was playing/);
  expect(gapWords('not-in-use').long).not.toMatch(/left alone/);
});
```

## 6. How to prove it

**Here (done).** The five tests below, saved as `extension/test/cadence.test.ts` in a copy of W: 5 of 5 pass. Two deliberate breakages each failed one test: skipping an identical picture (test 1), and also picturing when the child comes back from idle (test 2). Tests 3 to 5 were not broken on purpose. Not run against L. Test 4 uses our stand-in and a clock the test moves, so it shows the schedule, not Chrome.

**On one real Chromebook, pretend child (not done).**

| Do | Pass |
|---|---|
| An hour of ordinary use | 59 to 61 pictures, never over 65 s apart |
| 20 minutes of video, untouched; again muted | 20 pictures each, give or take one |
| Show one page for 30 s at 20 random moments | 6 to 14 caught (a true 1 in 2 lands there 96 times in 100) |
| Open a page, then do not touch for 5 minutes | 1 to 3 pictures, then "Not in use" |
| One real evening: average size of picture plus small copy | 134 KB or less, else raise the room again |

## What this gives up

- Most things shorter than half a minute, and any comment nobody keeps on screen.
- A child who works out the second could flick away for it each minute. Before each picture our code redraws the same "on" sign, so normally nothing changes on screen, but whether ChromeOS shows any cue is untested. A random second is the cure if that is ever seen.
- Disk that identical pictures waste.
- Reading without touching still looks like absence. The words now say so; the gap stays.
- The new wording is not yet agreed.

## Appendix: the tests

```ts
import { expect, it } from 'vitest';
import { overflow, room, type Waiting } from '../src/shelf.ts';
import { homework, Laptop } from './laptop.ts';

const chat = 'https://chat.example/room';
const urlsIn = (l: Laptop, from: number): string[] =>
  l.server.minutes.slice(from).flatMap((m) => m.windows.flatMap((w) => (w.pictured ? [w.page.url] : [])));

it('an unchanged screen is sent every minute: nothing is dropped for looking alike', async () => {
  const l = new Laptop();
  l.chrome.open(homework);
  l.chrome.capture = async () => 'QUJD'; // the same bytes every time
  await l.joined();
  await l.pass(30);
  const pictures = l.server.minutes.flatMap((m) => m.windows.flatMap((w) => (w.pictured ? [w.picture] : [])));
  expect(pictures).toHaveLength(31);
  expect(new Set(pictures.map((p) => p.full)).size).toBe(1);
  expect(new Set(pictures.map((p) => p.id)).size).toBe(31);
  expect(l.gaps).toEqual([]);
});

it('nothing but the minute alarm takes a picture', async () => {
  const l = new Laptop();
  const tab = l.chrome.open(homework);
  await l.joined();
  const other = l.chrome.behind(tab, chat);
  const before = l.chrome.captures.length;
  l.time += 40_000; // past the 30 second floor, so an extra trigger would not be hidden by it
  for (let i = 0; i < 20; i += 1) {
    l.chrome.turnTo(i % 2 ? tab : other);
    l.chrome.events.onCommitted.emit({ tabId: tab.id, frameId: 0 });
    l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
    l.chrome.focus(tab.windowId);
    l.chrome.events.onStateChanged.emit('idle');
    l.chrome.events.onStateChanged.emit('active');
  }
  await l.worker.settled();
  expect(l.chrome.captures.length).toBe(before);
  l.chrome.events.onClicked.emit(); // the child opens My pictures
  await l.worker.settled();
  expect(l.chrome.captures.length).toBe(before);
});

it('an alarm that comes again within 30 seconds takes nothing', async () => {
  const l = new Laptop();
  l.chrome.open(homework);
  await l.joined();
  await l.pass(2);
  const before = l.chrome.captures.length;
  await l.pass(1);
  l.time += 10_000;
  l.chrome.events.onAlarm.emit({ name: 'minute' });
  await l.worker.settled();
  expect(l.chrome.captures.length).toBe(before + 1);
});

it('something on show for L seconds is caught from L of 60 starting seconds', async () => {
  const l = new Laptop();
  const tab = l.chrome.open(homework);
  await l.joined();
  const other = l.chrome.behind(tab, chat);
  const found: Record<number, number> = {};
  for (const seconds of [5, 10, 20, 30, 60]) {
    found[seconds] = 0;
    for (let k = 0; k < 60; k += 1) {
      await l.pass(1); // a plain minute, so each try starts from a settled timer
      const due = l.chrome.alarm!.scheduledTime;
      const start = due - 60_000 + (k + 0.5) * 1000;
      const end = start + seconds * 1000;
      const sent = l.server.minutes.length;
      l.time = start;
      l.chrome.turnTo(other);
      await l.worker.settled();
      if (due < end) { l.time = due; await l.ring(); l.chrome.turnTo(tab); await l.worker.settled(); }
      else { l.time = end; l.chrome.turnTo(tab); await l.worker.settled(); l.time = due; await l.ring(); }
      if (urlsIn(l, sent).includes(chat)) found[seconds] += 1;
    }
  }
  expect(found).toEqual({ 5: 5, 10: 10, 20: 20, 30: 30, 60: 60 });
}, 60_000);

it('a week away at 4 hours a day with two windows fits at 100 KB a picture, not at 140 KB', () => {
  const now = Date.parse('2026-12-23T12:00:00Z');
  const base64 = (bytes: number): number => Math.ceil(bytes / 3) * 4;
  const week = (full: number): Waiting[] => Array.from({ length: 7 * 4 * 60 * 2 }, (_, i) =>
    ({ id: 'p' + i, deviceId: 'd', at: now - i * 90_000, pictures: 1, characters: base64(full) + base64(15_000), tries: 0 }));
  expect(overflow(week(100_000), now)).toHaveLength(0);
  const lost = overflow(week(140_000), now);
  console.log('room', JSON.stringify(room), 'lost at 140 KB:', lost.length, 'of', week(140_000).length);
  expect(lost.length).toBeGreaterThan(0);
});
```
