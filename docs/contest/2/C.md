# The parent screen for a 30 second look

23 December 2026. Marks: **PROVEN** (run or read by me on a desktop computer), **DOCUMENTED** (a source, linked), **GUESS**.
Built and tested on copies of the 0.1 code (`leftajar/`) and the joined 0.2 trial (`leftajar-next/trial/`). **Nothing here has run on a Chromebook or a real phone, and no parent has been timed.**

## 1. The answer

**Show a little of the whole day, not only the last minute. Judge nothing. Show the child the same thing.**

For each child, one under the other, in this order:

| # | Shown | Note |
|---|---|---|
| 1 | Name, and "Last heard from" | As today |
| 2 | "Pictures are not working", only when true | Moved above the pictures |
| 3 | The child's own words about today (0.2), at most the last two, and "N messages to read, below" (0.3) | Their account comes before any picture. The message line was not seen in my shots |
| 4 | **Up to six small pictures from today**, each with its time and page title | Evenly spaced, plus the newest |
| 5 | "Some of today's, evenly spaced, and the newest." | So six is not taken for everything. "Every picture so far." when it is |
| 6 | Time left and the buttons (0.2) | As today, packed tighter |

**Left out of the first look:** the single large "latest" picture and its address; any count of minutes, sites or "fun against homework"; anything sorted or picked by what is in it; scores, flags, colours; any "all is well". All of the day is still below, one scroll away, as now.

The child's page gets one button, **"What your grown-ups see first"**, which draws the same pictures.

**Why not the latest picture alone:** one moment misleads. In the made-up days below, a day that was at least a quarter school work showed **no school work at all in 56.5% of looks** with the latest picture, and **2.0%** with this.

## 2. Exact behaviour

1. Take today's minutes that have a picture, from all the child's laptops, in time order. Gaps are not counted. In a minute with several windows, the front one is used, as the strips do.
2. With six or fewer, show all.
3. Otherwise take every `step`th one (at most five) and then the newest. `step` is 1, 2, 3, 4, 6, 8, 12, 16, 24 and so on: the smallest that leaves no more than five.
4. Three across on a phone, six across from 820 points. Time and title in two lines at most. A tap opens the full picture, with Earlier and Later, as now.
5. Before today has loaded: "Pictures not loaded yet". With no pictures: "No pictures yet today".
6. The child's page draws nothing until the button is pressed. The button is not there when looking at another day, or when home cannot be reached (the laptop then holds only unsent pictures, so it would not be what a parent sees).

**What the rule guarantees** (PROVEN, every length from 1 to 1,440 minutes, in the new unit test):

- The newest is always there. Never more than six, and at least five from 13 pictured minutes on.
- **From 13 minutes on, no unbroken stretch of a quarter of the day can be missing.** A stretch as long as the step is always hit.
- Through a day of 600 minutes, an older picture is swapped out at only 13 moments. Otherwise only the newest changes: 630 changes of picture on the card in all. Cutting the day into six equal parts afresh each minute, the obvious way, makes 2,075, so three or four of the six change every minute under the parent's eyes. (Calculated. A page left open keeps what it has fetched, so this is about what the parent sees, not about traffic.)

## 3. Evidence

### 3.1 Which pictures to show

Made-up sessions written for the homework-context study (`docs/context/sessions` and `truth`: 320 sessions, 7,514 minutes, each minute labelled). 20,000 made-up days of two to four sessions each, seed fixed. PROVEN as arithmetic on invented data; **how real days look is a GUESS**. The script is appendix E.

Looking at the end of the day (average 70 minutes):

| What the card shows | Day at least 1/4 school, none shown | Day at least half school, none shown | Day at least 1/4 own interest or play, none shown | Average error in the share of school seen |
|---|---|---|---|---|
| The latest picture (now) | **56.5%** | 42.2% | 46.0% | 35.8 points |
| Three evenly, reshuffled | 12.4% | 2.4% | 8.1% | 15.3 |
| Three, this rule | 16.9% | 4.2% | 10.9% | 17.5 |
| Four evenly | 5.0% | 0.6% | 3.2% | 12.2 |
| Six evenly, reshuffled each minute | 0.9% | 0.0% | 0.4% | 8.2 |
| **Six, this rule** | **2.0%** | **0.1%** | **0.9%** | **10.3** |
| The six longest-seen pages | 0.5% | 0.0% | 0.4% | 9.1 |

Looking at any moment of the day: latest 48.1% / 39.6% / 39.4%, this rule 0.9% / 0.0% / 0.3%.

Two honest readings:

- **Six is worth it.** Three would make each card shorter, and by the same rule misses school about eight times as often (16.9% against 2.0%).
- **Two other rules score as well or better here.** Reshuffled six is slightly better, and is rejected because the card would reshuffle each minute (section 2). "Longest-seen pages" also scores well, and is rejected because it picks by content: take six pages of 10 minutes and twenty other pages of 2 minutes. The twenty are 40% of the day and can never appear, however they fall.

### 3.2 What it does for the child

| Property | How it is known |
|---|---|
| Nothing is chosen for what it shows, so the card cannot become a list of the worst moments | PROVEN: `glance.ts` reads times only |
| No kind or length of gap changes which pictures appear. A help visit leaves no mark there that a closed lid would not | PROVEN: unit test (6 kinds, 4 lengths), and 14 browser cases with the last half hour blank in six ways, for 5 and 29 minutes, or simply absent, gave one and the same card text (minutes of fun left set aside) |
| The child sees the same pictures | PROVEN by reading: one function, and `myDay` and `day` both return `dayView` for that child (`server/src/handlers.ts`). Not run against a real server with two sign-ins |
| No totals, and the children are not side by side | PROVEN in the screenshots. They are still one above the other, so a parent can compare |
| The record of who looked becomes truer. Today the card loads the newest picture **full size** every minute, so it is written down as "opened-full" whether or not anybody looked closely. Now the card loads small ones (where the laptop sent one), and "opened-full" means somebody tapped | PROVEN by reading `parent-page.ts` and `handlers.ts` |

The UK code for children's online services asks a service with parental monitoring to "provide an obvious sign to the child when they are being monitored" ([ICO, standard 11](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/), page shows no date, read 23 December 2026, DOCUMENTED). It is written for services, not a family's own tool, so it is a guide here. The button goes a step past a sign: it shows what the parent is shown first.

### 3.3 Where it lands on a screen

Chromium on a desktop computer, the pretend household, points from the top (PROVEN, for these made-up pictures and titles only):

| Screen | Juniper: pictures end, card ends | Rowan: pictures end, card ends |
|---|---|---|
| 390 x 844, nothing waiting | 283, 426 | 645, **808**: both whole cards, buttons included, on one screen |
| 390 x 844, two asks waiting | 561, 704 | 923, 1086 (first row ends at 829) |
| 320 x 640, nothing waiting | 260, 492 | 704, 936 |
| 1280 x 900, two asks | 473, 632 | 794, 938 |

Today, with two asks, both cards' latest pictures end at 447 of 844 (PROVEN, `tune/9b.md` and my own shot). **That is the real price: see section 5.** A phone's browser bars take some of the 844; how much is a GUESS.

### 3.4 Tests

| Run (one worker) | Result |
|---|---|
| 0.2 copy: type check, parent unit tests, `control-browser.ts`, `browser.ts`, `mended-browser.ts` | All pass (50 unit tests; every browser job) |
| 0.1 copy: type check, parent unit tests, `browser.ts` | All pass (23 unit tests; every browser job) |
| Unchanged 0.2 code, both browser files, for comparison | All pass |

**One existing test line was changed, in two places per copy:** `browser.ts` looked for the one "Lava castle" on Juniper's card; there can now be two, so it takes the first. My first builds failed the existing audits (titles cut off; hidden pictures on the child's page never loading). Both were faults in my code and are mended, not excused.

## 4. What it costs

- A new file of 41 lines, `parent/src/glance.ts`, and a test file. Changes to existing files: 25 lines in and 14 out for 0.1, 42 in and 15 out for 0.2 (appendices C and D, both apply cleanly to today's code). No server, contract or laptop change, and no new permission. It goes out with a server release.
- Up to six small pictures per child on opening, against one full one now. After that, about one a minute, as now but small.
- It edits the same card as the patch in `tune/9.md` (stale "just now", silent laptop). The two need joining by hand. Nothing here replaces those mends.

## 5. What it gives up

- **The second child is lower down.** With two asks waiting, only Rowan's first row of pictures is inside 844 points, and on a shorter screen none is. Today both latest pictures are on the first screen. In a 30 second look one flick is cheap (GUESS), but it is a loss.
- **In 0.2 the time card is squeezed** into a few lines of running text. It reads less well than today's big figure.
- **Each picture is smaller:** about 110 points wide on a phone, against about 154 now. You can tell a game from a document. **You cannot read a comment in it.** Unkind words are found by tapping, or by the message list (0.3), not by this card.
- **A short bad moment will usually not be among six.** One minute in 300 has about a 1 in 60 chance of being one of the older five. The card is for "what sort of day", and the day below is for the rest.
- A quarter of the day spread in little pieces, not one stretch, is not guaranteed to appear.
- This morning's picture is on the evening card. A parent may bring up something hours old.
- The older pictures change now and then (13 times in a long day), and pictures arriving late after time away shift them. A parent looking twice may see different ones.
- No total of time used. The times on the pictures give the span only.
- The child's copy is one tap down, and they may never press it.

## 6. How to prove the rest

| Test | Pass | Time |
|---|---|---|
| Each parent gets a made-up day on a phone for 30 seconds, then says what each child mostly did. Half the days with this card, half with today's (tune item M7.3) | Right more often with this card, and no child's school work forgotten | 20 min |
| The parent's own phone, with two asks waiting | They reach the second child without hunting | 2 min |
| A week of real days: run appendix E's two measures on what a parent labels | This rule stays near 2%, the latest picture stays far worse | After 0.1 |
| Show each child their button and ask what it is for | They can say | 5 min |

**Not worth doing:** a summary in words, a "mostly homework" badge, or software picking the "interesting" pictures. Each is a judgement about the child that nothing here can back.

## Appendix A: `parent/src/glance.ts` (both copies)

```ts
import type { DayView } from '@leftajar/contract';
import { html, type Html } from './html.ts';
import { picture } from './pictures.ts';
import { siteOf, stopsOf, type MinuteStop } from './strips.ts';
import { clock } from './times.ts';

export type Glance = { of: number; shown: { deviceId: string; stop: MinuteStop }[] };

/** 1, 2, 3, 4, 6, 8, 12, 16, 24 and so on. */
const wider = (step: number): number => (step === 1 ? 2 : step % 3 === 0 ? (step / 3) * 4 : (step / 2) * 3);

/**
 * Which of n pictured minutes are shown: every step'th one, at most five, and the newest. The step only widens when a
 * sixth would be needed, so through most of a day the older ones stay put and only the newest changes. A stretch as long
 * as the step can never be missing. Nothing is chosen for what it shows.
 */
export function placesOf(n: number): number[] {
  if (n <= 0) return [];
  let step = 1;
  while (Math.floor((n - 1) / step) > 5) step = wider(step);
  return [...Array.from({ length: Math.floor((n - 1) / step) }, (_, i) => (i + 1) * step - 1), n - 1];
}

/** Only minutes with a picture are counted, so no kind of gap can move or change what is shown. */
export function glanceOf(day: DayView): Glance {
  const all = day.laptops.flatMap((laptop) => stopsOf(laptop).flatMap((stop) => (stop.kind === 'minute' ? [{ deviceId: laptop.deviceId, stop }] : [])))
    .sort((a, b) => a.stop.from - b.stop.from);
  return { of: all.length, shown: placesOf(all.length).map((i) => all[i]!) };
}

/** `owner` is the child, or "me" on their own page. */
export function drawGlance(day: DayView, owner: string): Html {
  const { of, shown } = glanceOf(day);
  if (of === 0) return html`<p class="none">No pictures yet today</p>`;
  return html`<div class="glance">${shown.map(({ deviceId, stop }) => {
    const { page, picture: { id, hasSmall } } = stop.main;
    const [time, name] = [clock(stop.minute.at, day.timeZone), page.title || siteOf(page.url)];
    return html`<button class="frame" data-key="glance-${stop.key}" data-do="open" data-today data-where="${owner}/${deviceId}" data-stop="${stop.key}" aria-label="${time}, ${name}">
      ${picture(id, hasSmall ? 'small' : 'full')}<b><span><time>${time}</time> ${name}</span></b></button>`;
  })}</div><p class="soft">${of > shown.length ? 'Some of today’s, evenly spaced, and the newest.' : 'Every picture so far.'}</p>`;
}
```

## Appendix B: `parent/test/glance.test.ts`

```ts
import { expect, test } from 'vitest';
import type { DayView } from '@leftajar/contract';
import { glanceOf, placesOf } from '../src/glance.ts';
import { gap, minutes, today } from './household.ts';

const dayOf = (...laptops: Pick<DayView['laptops'][number], 'minutes' | 'gaps'>[]): DayView => ({ childName: 'Juniper', localDate: today, today, days: [today], timeZone: 'Europe/London', keptDays: 7,
  laptops: laptops.map((l, i) => ({ deviceId: 'laptop-' + i, name: 'Laptop', ...l })) });
const longestMissed = (at: number[]) => Math.max(at[0]!, ...at.slice(1).map((v, i) => v - at[i]! - 1));

test('at most six, the newest among them, and no quarter of a day is ever missed', () => {
  for (let n = 1; n <= 1440; n += 1) {
    const at = placesOf(n);
    expect(at.at(-1)).toBe(n - 1);
    expect(new Set(at).size).toBe(at.length);
    expect(at.length).toBeLessThanOrEqual(6);
    if (n <= 6) expect(at.length).toBe(n);
    else expect(at.length).toBeGreaterThanOrEqual(4);
    if (n >= 13) expect(at.length).toBeGreaterThanOrEqual(5);
    if (n >= 13) expect(longestMissed(at)).toBeLessThan(n / 4);
  }
});
test('through a long day the older pictures stay put: little more than one new one each minute', () => {
  let held = new Set<number>(), fetched = 0, stepped = 0;
  for (let n = 1; n <= 600; n += 1) {
    const now = placesOf(n);
    const added = now.filter((i) => !held.has(i)).length;
    fetched += added; if (added > 1) stepped += 1;
    held = new Set(now);
  }
  expect(stepped).toBeLessThanOrEqual(13);
  expect(fetched).toBeLessThanOrEqual(600 + 40);
});
test('no gap of any kind or length changes which pictures are shown', () => {
  const seen = [...minutes('15:00', 20, ['doc']), ...minutes('17:30', 11, ['game'])];
  const plain = JSON.stringify(glanceOf(dayOf({ minutes: seen, gaps: [] })));
  for (const reason of ['not-in-use', 'not-pictured', 'other-app', 'failed', 'no-room', 'no-word'] as const) for (const length of [1, 5, 30, 125])
    expect(JSON.stringify(glanceOf(dayOf({ minutes: seen, gaps: [gap(reason, '15:20', length)] }))), reason).toBe(plain);
});
test('two laptops are one day, in order of time', () => {
  const { shown } = glanceOf(dayOf({ minutes: minutes('17:00', 3, ['game']), gaps: [] }, { minutes: minutes('16:00', 3, ['doc']), gaps: [] }));
  expect(shown.map((s) => s.deviceId)).toEqual(['laptop-1', 'laptop-1', 'laptop-1', 'laptop-0', 'laptop-0', 'laptop-0']);
});
```

## Appendix C: changes to 0.1 (`cd leftajar && patch -p1`)

```diff
--- a/parent/src/parent-page.ts
+++ b/parent/src/parent-page.ts
@@ -1,8 +1,8 @@
 import { ApiError, isNewer, type Call, type DayView, type LaptopView, type Output, type Overview } from '@leftajar/contract';
 import { dateBar, drawDay, drawKey, findInStrip } from './day.ts';
 import { html, show, type Html } from './html.ts';
-import { createPictures, picture, type LoadPicture } from './pictures.ts';
-import { latestMinute, siteOf } from './strips.ts';
+import { drawGlance } from './glance.ts';
+import { createPictures, type LoadPicture } from './pictures.ts';
 import { clock, sayWhen } from './times.ts';
 import { createViewer, type Viewer } from './viewer.ts';
 import { count, pageBroke } from './words.ts';
@@ -175,16 +175,11 @@
 /** The first thing seen: every child, side by side, as they are now. */
 function nowCard(child: Child, { todays }: State, now: number, zone: string): Html {
   const day = todays.get(child.childId);
-  const last = day && latestMinute(day);
-  const laptopId = last && day.laptops.find((l) => l.minutes.some((m) => m.id === last.key))?.deviceId;
   const heard = child.laptops.map((l) => l.lastHeardAt).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
-  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><h1>${child.name}</h1>
-    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone)}</b>` : 'Not heard from yet'}</p>
-    ${last && laptopId
-      ? html`<button class="latest" data-do="open" data-today data-where="${child.childId}/${laptopId}" data-stop="${last.key}" aria-label="${child.name}'s latest picture, ${clock(last.minute.at, zone)}">
-          ${picture(last.main.picture.id, 'full')}<span><b>${last.main.page.title || siteOf(last.main.page.url)}</b><small>${siteOf(last.main.page.url)}</small><small>${clock(last.minute.at, zone)}</small></span></button>`
-      : html`<p class="none">No pictures yet today</p>`}
-    ${child.laptops.some((l) => l.picturesFailing) && html`<p class="alarm">Pictures are not working</p>`}</section>`;
+  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><header><h1>${child.name}</h1>
+    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone)}</b>` : 'Not heard from yet'}</p></header>
+    ${child.laptops.some((l) => l.picturesFailing) && html`<p class="alarm">Pictures are not working</p>`}
+    ${day ? drawGlance(day, child.childId) : html`<p class="none">Pictures not loaded yet</p>`}</section>`;
 }
 
 function laptopLine(laptop: LaptopView, { newestVersion }: Output<'overview'>, now: number, zone: string): Html {
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -1,5 +1,6 @@
 import { ApiError, type Call, type DayView } from '@leftajar/contract';
 import { dateBar, drawDay, drawKey, findInStrip } from './day.ts';
+import { drawGlance } from './glance.ts';
 import { html, show } from './html.ts';
 import { createPictures, type LoadPicture } from './pictures.ts';
 import { createViewer } from './viewer.ts';
@@ -23,6 +24,7 @@
   let problem = '';
   let away = false; // `day` holds only what has not been sent
   let showAll = false;
+  let firstOpen = false; // drawn only when asked for, so nothing hidden is fetched or found
   let turn = 0;
 
   function draw(): void {
@@ -35,7 +37,7 @@
         <p>Your laptop takes a picture each minute while you use it. Your grown-ups can see them. These are the same ones.</p></header>
       ${problem && html`<p class="alarm" role="alert">${problem} <button data-do="again">Try again</button></p>`}
       ${!day && !problem && html`<p class="loading">One moment</p>`}
-      ${day && html`${dateBar([day], day)}<section class="day" aria-label="My day">${drawDay(day, { owner: 'me', showAll })}</section>${drawKey()}`}
+      ${day && html`${dateBar([day], day)}${!away && day.localDate === day.today && html`<div class="first" data-key="first"><button class="quiet" data-do="first" aria-expanded="${String(firstOpen)}">What your grown-ups see first</button>${firstOpen && drawGlance(day, 'me')}</div>`}<section class="day" aria-label="My day">${drawDay(day, { owner: 'me', showAll })}</section>${drawKey()}`}
       <section class="told"><h2>What this laptop does</h2><ul>
         ${[...notice(day?.keptDays ?? null), 'A gap does not mean you did anything wrong.'].map((line) => html`<li>${line}</li>`)}</ul>
         <p>Want to talk to someone else? Call Childline on <b>0800 1111</b>. It is free.</p>
@@ -76,6 +78,7 @@
       case 'open': if (day) viewer.open(day, pressed.dataset.where!.split('/')[1]!, pressed.dataset.stop!); break;
       case 'find': findInStrip(pressed); break;
       case 'more': showAll = true; draw(); break;
+      case 'first': firstOpen = !firstOpen; draw(); break;
       case 'date': date = pressed.dataset.date || null; showAll = false; void refresh(); break;
       case 'again': void refresh(); break;
     }
--- a/parent/src/style.css
+++ b/parent/src/style.css
@@ -174,3 +174,16 @@
 }
 @media (prefers-reduced-motion: no-preference) { .shot img { transition: opacity .15s; } }
 .hint { margin-top: 4px; }
+
+/* A day in six pictures. One child under the other, so that nobody is set beside another child. */
+.now { grid-template-columns: 1fr; }
+.now header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 10px; margin-bottom: 4px; }
+.now .heard { margin: 0; } .now .heard b { display: inline; font-size: inherit; }
+.glance { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 4px 0; }
+.glance { align-items: start; }
+.glance .frame { width: 100%; min-width: 0; }
+.glance .shot { display: block; }
+.glance b { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; font-size: .8125rem; line-height: 1.25; font-weight: 400; }
+.glance time { display: inline; padding: 0; font-weight: 700; margin-right: .2em; }
+.first { margin: 4px 0; }
+@media (min-width: 820px) { .now { grid-template-columns: 1fr; gap: 12px; } .glance { grid-template-columns: repeat(6, 1fr); } }
--- a/parent/test/browser.ts
+++ b/parent/test/browser.ts
@@ -216,7 +216,7 @@
   await button(page, 'Day before').click();
   await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
   await day(page, 'Rowan').getByText('No pictures on this day.').waitFor();
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
+  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').first().waitFor();
   await audit(page);
   await button(page, 'Day before').click();
   await page.getByRole('heading', { name: 'Saturday 19 December' }).waitFor();
@@ -272,7 +272,7 @@
   home.down = true;
   await button(page, 'Day before').click();
   await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor();
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
+  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').first().waitFor();
   await page.evaluate(() => { scrollTo(0, 0); });
   await audit(page);
   await shot(page, 'out-of-reach-phone');
```

## Appendix D: changes to the 0.2 trial (`cd leftajar-next/trial && patch -p1`)

```diff
--- a/parent/src/parent-page.ts
+++ b/parent/src/parent-page.ts
@@ -2,8 +2,8 @@
 import { createControl, type Control } from './control.ts';
 import { dateBar, drawDay, drawKey, findInStrip } from './day.ts';
 import { html, show, type Html } from './html.ts';
-import { createPictures, picture, type LoadPicture } from './pictures.ts';
-import { latestMinute, siteOf } from './strips.ts';
+import { drawGlance } from './glance.ts';
+import { createPictures, type LoadPicture } from './pictures.ts';
 import { clock, sayWhen } from './times.ts';
 import { createViewer, type Viewer } from './viewer.ts';
 import { count, pageBroke } from './words.ts';
@@ -192,16 +192,11 @@
 /** The first thing seen: every child, side by side, as they are now. */
 function nowCard(child: Child, { todays, control }: State, now: number, zone: string): Html {
   const day = todays.get(child.childId);
-  const last = day && latestMinute(day);
-  const laptopId = last && day.laptops.find((l) => l.minutes.some((m) => m.id === last.key))?.deviceId;
   const heard = child.laptops.map((l) => l.lastHeardAt).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
-  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><h1>${child.name}</h1>
-    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone)}</b>` : 'Not heard from yet'}</p>
-    ${last && laptopId
-      ? html`<button class="latest" data-do="open" data-today data-where="${child.childId}/${laptopId}" data-stop="${last.key}" aria-label="${child.name}'s latest picture, ${clock(last.minute.at, zone)}">
-          ${picture(last.main.picture.id, 'full')}<span><b>${last.main.page.title || siteOf(last.main.page.url)}</b><small>${siteOf(last.main.page.url)}</small><small>${clock(last.minute.at, zone)}</small></span></button>`
-      : html`<p class="none">No pictures yet today</p>`}
-    ${child.laptops.some((l) => l.picturesFailing) && html`<p class="alarm">Pictures are not working</p>`}${control?.time(child.childId)}</section>`;
+  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><header><h1>${child.name}</h1>
+    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone)}</b>` : 'Not heard from yet'}</p></header>
+    ${child.laptops.some((l) => l.picturesFailing) && html`<p class="alarm">Pictures are not working</p>`}${control?.said(child.childId)}
+    ${day ? drawGlance(day, child.childId) : html`<p class="none">Pictures not loaded yet</p>`}${control?.time(child.childId)}</section>`;
 }
 
 function laptopLine(laptop: LaptopView, { newestVersion }: Output<'overview'>, now: number, zone: string): Html {
--- a/parent/src/control.ts
+++ b/parent/src/control.ts
@@ -6,6 +6,7 @@
 import type { Host, ShownChild } from './host.ts';
 import type { Edit } from './saving.ts';
 import { createSender, newId, type Sender, type Step } from './sender.ts';
+import { count } from './words.ts';
 import { createSheets } from './sheet.ts';
 import { giveSheet } from './sheets/give.ts';
 import { limitsSheet } from './sheets/limits.ts';
@@ -16,7 +17,7 @@
 import { drawLook } from './look.ts';
 import { searchSheet } from './sheets/search.ts';
 import { wordsSheet } from './sheets/words.ts';
-import { drawTold } from './told.ts';
+import { claimLine, drawTold } from './told.ts';
 
 const minute = 60_000;
 const whole = (ms: number): number => Math.floor(ms / minute) * minute;
@@ -138,6 +139,17 @@
       const child = children.find((c) => c.childId === childId);
       return html`${state === 'lost' && html`<p class="alarm">Time left could not be read just now.</p>`}${child && drawTime(child, at(), options.timeZone(), senders.get(childId))}`;
     },
+    /** The child's own words about today, before any picture of it. Never a guess of ours. */
+    said(childId: string): Html | false {
+      const [day, known] = [options.day(childId), notes.get(childId)];
+      const child = children.find((c) => c.childId === childId);
+      if (!day || !child || !known || day.localDate !== day.today || known.localDate !== day.today) return false;
+      const claims = [...known.claims].sort((a, b) => Date.parse(a.from) - Date.parse(b.from));
+      const found = known.messages.reduce((n, page) => n + page.messages.length, 0);
+      return html`${claims.slice(-2).map((c) => html`<p class="own-words">${claimLine(c, child.name, options.timeZone())}</p>`)}
+        ${claims.length > 2 && html`<p class="soft">${claims.length - 2} earlier, below.</p>`}
+        ${found > 0 && html`<p class="own-words">${count(found, 'message')} to read, below.</p>`}`;
+    },
     orders: (): Html | false => drawOrders(children, at(), options.timeZone(), senders),
     under: (childId: string) => (strip: Strip, deviceId: string): Html | false => {
       const child = children.find((c) => c.childId === childId);
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -1,6 +1,7 @@
 import { ApiError, type Call, type DayView } from '@leftajar/contract';
 import { createChildNow, type MyControls } from './child-now.ts';
 import { dateBar, drawDay, drawKey, findInStrip } from './day.ts';
+import { drawGlance } from './glance.ts';
 import { html, show } from './html.ts';
 import { createPictures, type LoadPicture } from './pictures.ts';
 import { createViewer } from './viewer.ts';
@@ -26,6 +27,7 @@
   let problem = '';
   let away = false; // `day` holds only what has not been sent
   let showAll = false;
+  let firstOpen = false; // drawn only when asked for, so nothing hidden is fetched or found
   let turn = 0;
   const time = controls && createChildNow({ root, controls, call, day: () => day, date: () => date, changed: () => { draw(); } });
 
@@ -40,7 +42,7 @@
       ${time?.draw()}
       ${problem && html`<p class="alarm" role="alert">${problem} <button data-do="again">Try again</button></p>`}
       ${!day && !problem && html`<p class="loading">One moment</p>`}
-      ${day && html`${dateBar([day], day)}<section class="day" aria-label="My day">${time?.look()}${drawDay(day, { owner: 'me', showAll, ...(time ? { under: time.under } : {}) })}</section>${drawKey()}`}
+      ${day && html`${dateBar([day], day)}${!away && day.localDate === day.today && html`<div class="first" data-key="first"><button class="quiet" data-do="first" aria-expanded="${String(firstOpen)}">What your grown-ups see first</button>${firstOpen && drawGlance(day, 'me')}</div>`}<section class="day" aria-label="My day">${time?.look()}${drawDay(day, { owner: 'me', showAll, ...(time ? { under: time.under } : {}) })}</section>${drawKey()}`}
       ${time?.rules()}
       <section class="told"><h2>What this laptop does</h2><ul>
         ${[...notice(day?.keptDays ?? null), 'A gap does not mean you did anything wrong.'].map((line) => html`<li>${line}</li>`)}</ul>
@@ -83,6 +85,7 @@
       case 'open': if (day) viewer.open(day, pressed.dataset.where!.split('/')[1]!, pressed.dataset.stop!); break;
       case 'find': findInStrip(pressed); break;
       case 'more': showAll = true; draw(); break;
+      case 'first': firstOpen = !firstOpen; draw(); break;
       case 'date': date = pressed.dataset.date || null; showAll = false; void refresh(); break;
       case 'again': void refresh(); break;
     }
--- a/parent/src/style.css
+++ b/parent/src/style.css
@@ -279,3 +279,20 @@
 .look p small { display: inline; }
 .look .listed, .not-read { font-weight: 600; } .look li .listed { color: var(--ink); }
 .not-read, .searched { font-size: .875rem; }
+
+/* A day in six pictures. One child under the other, so that nobody is set beside another child. */
+.now { grid-template-columns: 1fr; }
+.now header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 10px; margin-bottom: 4px; }
+.now .heard { margin: 0; } .now .heard b { display: inline; font-size: inherit; }
+.own-words { font-size: .9375rem; margin-bottom: 4px; overflow-wrap: anywhere; }
+.glance { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 4px 0; }
+.glance { align-items: start; }
+.glance .frame { width: 100%; min-width: 0; }
+.glance .shot { display: block; }
+.glance b { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; font-size: .8125rem; line-height: 1.25; font-weight: 400; }
+.glance time { display: inline; padding: 0; font-weight: 700; margin-right: .2em; }
+.first { margin: 4px 0; }
+.now .time { margin-top: 6px; padding-top: 6px; }
+.now .time > p:not(.alarm) { display: inline; margin: 0 .5em 0 0; } .now .time .big, .now .time .small { font-size: 1rem; } .now .time .big { margin-right: .25em; } .now .time .small::after { content: ''; display: block; }
+.now .buttons { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; } .now .buttons > * { flex: 1 1 auto; } .now .buttons button { min-height: 44px; padding-inline: 8px; font-size: .9375rem; }
+@media (min-width: 820px) { .now { grid-template-columns: 1fr; gap: 12px; } .glance { grid-template-columns: repeat(6, 1fr); } }
--- a/parent/test/browser.ts
+++ b/parent/test/browser.ts
@@ -216,7 +216,7 @@
   await button(page, 'Day before').click();
   await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
   await day(page, 'Rowan').getByText('No pictures on this day.').waitFor();
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
+  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').first().waitFor();
   await audit(page);
   await button(page, 'Day before').click();
   await page.getByRole('heading', { name: 'Saturday 19 December' }).waitFor();
@@ -272,7 +272,7 @@
   home.down = true;
   await button(page, 'Day before').click();
   await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor();
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
+  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').first().waitFor();
   await page.evaluate(() => { scrollTo(0, 0); });
   await audit(page);
   await shot(page, 'out-of-reach-phone');
```

## Appendix E: the measure (run with `python3`)

```python

import json,glob,random,collections
base='docs/context/'
ses=[]
labs=collections.Counter()
for f in sorted(glob.glob(base+'sessions/*.json')):
  k=f.split('/')[-1]
  tt=json.load(open(base+'truth/'+k)); tt=tt if isinstance(tt,list) else tt['sessions']
  truth={t['id']:t for t in (tt if isinstance(tt,list) else [dict(v,id=i) for i,v in tt.items()])}
  dd=json.load(open(f))
  for s in (dd if isinstance(dd,list) else dd['sessions']):
    t=truth[s['id']]; out=[]
    for m in s['minutes']:
      lab=None
      for st in t['stretches']:
        if st['from']<=m['time']<=st['to']: lab=st.get('label') or st.get('answer')
      out.append((lab,(m.get('site') or '')+'|'+(m.get('title') or ''),m.get('picture')))
      labs[lab]+=1
    ses.append(out)
print(labs, len(ses))
def pick(n,N):  # indices 0-based, ends of equal parts
  if n<=N: return list(range(n))
  return [((k+1)*n+N-1)//N-1 for k in range(N)]
# guarantee: brute force
for N in (3,4,6):
  bad=0
  for n in range(1,800):
    p=pick(n,N); assert len(set(p))==min(n,N) and p[-1]==n-1
    gaps=[p[0]]+[b-a-1 for a,b in zip(p,p[1:])]
    import math
    assert max(gaps)<math.ceil(n/N), (n,N,gaps)
print('guarantee ok: a run of ceil(n/N) minutes always holds a chosen one, n 1..799')
def anchored(n,older):
  if n<=0: return []
  s=1
  while (n-1)//s>older: s = 2 if s==1 else (s//3*4 if s%3==0 else s//2*3)
  return [(i+1)*s-1 for i in range((n-1)//s)]+[n-1]
rnd=random.Random(20261223)
def longest(day,N):
  c=collections.Counter(d[1] for d in day); top=[k for k,_ in c.most_common(N)]
  return sorted([ [i for i,d in enumerate(day) if d[1]==k][c[k]//2] for k in top])
strat={'latest 1':lambda d:[len(d)-1],'even 3':lambda d:pick(len(d),3),'even 4':lambda d:pick(len(d),4),'even 6':lambda d:pick(len(d),6),'even 8':lambda d:pick(len(d),8),'kept 3 (2+newest)':lambda d:anchored(len(d),2),'kept 4 (3+newest)':lambda d:anchored(len(d),3),'THE PROPOSAL kept 6':lambda d:anchored(len(d),5),'longest 3 pages':lambda d:longest(d,3),'longest 6 pages':lambda d:longest(d,6)}
def isS(l): return l=='school'
def isF(l): return l is not None and l not in('school',) and 'unclear' not in l
def run(when,R=20000):
  res={k:collections.Counter() for k in strat}; err={k:0 for k in strat}
  L=[]
  for _ in range(R):
    day=[m for s in rnd.sample(ses,rnd.choice([2,3,4])) for m in s]
    if when=='any': day=day[:rnd.randrange(5,len(day)+1)]
    L.append(len(day))
    sh=sum(isS(d[0]) for d in day)/len(day); fu=sum(isF(d[0]) for d in day)/len(day)
    for k,f in strat.items():
      p=f(day); ls=[day[i][0] for i in p]; r=res[k]
      s_seen=any(isS(l) for l in ls); f_seen=any(isF(l) for l in ls)
      if sh>=.5: r['h']+=1; r['h_missed']+=not s_seen
      if sh>=.25: r['s']+=1; r['s_missed']+=not s_seen
      if fu>=.25: r['f']+=1; r['f_missed']+=not f_seen
      err[k]+=abs(sum(isS(l) for l in ls)/len(ls)-sh)
  print('look at',when,'| average minutes',sum(L)/R)
  for k in strat:
    r=res[k]; print(f"{k:16} school >=1/4 of day, none shown {100*r['s_missed']/r['s']:5.1f}%   fun/own >=1/4, none shown {100*r['f_missed']/r['f']:5.1f}%   school >=half, none shown {100*r['h_missed']/r['h']:5.1f}%   mean error in school share {100*err[k]/R:4.1f} pts")
run('end'); run('any')

print('counts: sessions', len(ses), 'minutes', sum(len(s) for s in ses))
```
