# TU12: test U83, a chat beside homework

23 December 2026. Built, then checked and corrected by a second agent. Patch: `two-TU12.patch` (`patch -p1`, made against `factory/two/base`). Parent and child day page. U83 showed a real fault, mended here. Run on a desktop computer with made-up pictures and headless Chromium. Nothing tried on ChromeOS.

## Read first: half of this does not fit `leftajar/`

`late-T10_1` is already in `leftajar/`. It removed the "find this site" buttons, because pictures now wrap and nothing is off to the side. So there:

- The fault is still real: a chat in a second window is not named.
- "Pressing the chat's name goes to minute 50" cannot be done or tested. There is no button.
- The page says "The times above count only the one in front." Naming both makes that untrue, so the words must change too.

For the base, use `two-TU12.patch`. For `leftajar/`, use the short patch at the end instead. **Whoever joins it should know it turns round a tested choice there (count only the page in front).** Side-by-side counting was left to `docs/context/DESIGN.md`, which does not say how a strip should count. It only changes what the page names, not anyone's time. TEST-PLAN U83 needs its second half reworded if the buttons stay out.

## What was wrong

1. `strip()` counted and named only the page in front in each minute.
2. `findInStrip()` looked for groups. A group is a run of one page in front, so a chat beside homework has no group of its own.

## The change (section D of `redteam/5.md`, as judged)

- `strips.ts`: every pictured window's site is counted, once a minute. New `sitesIn()`.
- `day.ts`: `data-site` moves from the group to each small picture, and `findInStrip()` uses the small pictures.

## Tests

- `parent/test/chat-beside.test.ts` (new): both named, 60 and 10 minutes. A site open in two windows counts once a minute (added in this check: nothing tested it before). Each small picture lists its sites.
- `parent/test/browser.ts`, "a chat beside homework is found where it was": pressing the chat puts 10:50 at the left edge.

## Proof

| Code under the new tests | Result |
|---|---|
| Base code | 3 of 3 unit tests fail. Browser: no button to press |
| Half fix (both named, old `day.ts`) | Unit: 1 fails. Browser: `'10:00' !== '10:50'` |
| Same site counted once per window | "counted once a minute" fails |
| Every small picture is a place to stop, not only the first of a run | The older "find a site inside a strip" fails |
| The fix | Unit 49 pass. `browser.ts`, `mended-browser.ts` and type check pass |

On a fresh clone of the base with the patch on: unit 49 pass, `browser.ts` and `control-browser.ts` pass, type check clean. I then rewrote the patch file, because a missing line end between its files made `patch` guess. It now goes on with no guessing and gives the same code.

## Limits

- Only three sites are named, then "and 1 more". A site beside for a long time can push another out, and a chat can still be the fourth. As before, not changed.
- The small picture at minute 50 is still the front window's. The chat is one tap away, under "2 windows".
- On the base, no words say the minutes can add up to more than the strip. In `leftajar/` they do, with the patch below.
- In `leftajar/` a minute with something else in front (another app, or a page left out) counts for no site. That is P2's rule and its tests. So a chat only ever on show in such minutes is not named, though its pictures are there and say "Something else was in front".

## Clashes, for a join onto the base

Dry run, each patch alone on the base, then this one. Clean: P7, RT23, NP2, NP15, RT10, two-TU6, T12_2, T20_3. RT23, T12_2, T20_3 and T10_1 do not go on the base cleanly themselves. Refused in `day.ts`: RT2, RT5, one-TU6, P2 (and `strips.ts`), T10_1. All but T10_1 only touch the same line: keep their `drawFrame` and add `data-site="${sitesIn(minute).join(' ')}"` to its `<button class="frame"`, and `sitesIn` to the import. With P2, keep its `!inFrontOf(stop.minute)` in `strip()`. With T10_1, use the patch below.

## The patch for `leftajar/`

Made and tried on a clone of `leftajar/` as it was on 23 December: the 3 parent test files and `extension/test/split-window.test.ts` (the only user of the day page outside `parent/`) give 50 passes, and `parent/test/browser.ts` and the type check pass. With the old count put back, the changed test fails. `patch -p1`.

```diff
--- a/parent/src/strips.ts
+++ b/parent/src/strips.ts
@@ -11,3 +11,3 @@
 export type Row =
-  | { kind: 'strip'; key: string; from: number; to: number; pictures: number; /** Minutes with more than one page on screen. `sites` counts only the one in front. */ several: number; sites: { site: string; minutes: number }[]; groups: Group[] }
+  | { kind: 'strip'; key: string; from: number; to: number; pictures: number; /** Minutes with more than one page on screen. `sites` counts each of them. */ several: number; sites: { site: string; minutes: number }[]; groups: Group[] }
   | { kind: 'break'; key: string; stop: GapStop };
@@ -93,3 +93,4 @@
     if (stop.kind === 'minute') { pictures += picturesIn(stop.minute).length; if (stop.minute.windows.length > 1) several += 1; }
-    if (stop.kind === 'minute' && page && !inFrontOf(stop.minute)) sites.set(siteOf(page.url), (sites.get(siteOf(page.url)) ?? 0) + 1);
+    // Every pictured window, not only the one in front, so a chat beside homework is named.
+    if (stop.kind === 'minute' && !inFrontOf(stop.minute)) for (const site of new Set(seenIn(stop.minute).map((w) => siteOf(w.page.url)))) sites.set(site, (sites.get(site) ?? 0) + 1);
     const last = groups.at(-1);
--- a/parent/src/day.ts
+++ b/parent/src/day.ts
@@ -34,3 +34,3 @@
     <p class="sites">${sites.slice(0, 3).map(({ site, minutes }) => html`<span>${site} <small>${minutes} min</small></span>`)}${others > 0 && html`<span>and ${others} more</span>`}</p>
-    ${sites.length > 0 && row.several > 0 && html`<p class="several">More than one page was on screen for ${row.several} min. The times above count only the one in front.</p>`}
+    ${sites.length > 0 && row.several > 0 && html`<p class="several">More than one page was on screen for ${row.several} min, so the times above can add up to more.</p>`}
     <div class="film">${row.groups.map((group) => drawGroup(group, timeZone, where))}</div></section>`;
--- a/parent/test/pages.test.ts
+++ b/parent/test/pages.test.ts
@@ -88,3 +88,3 @@
 });
-test('homework and a film side by side: the total says it counts only the one in front', () => {
+test('homework and a film side by side: both are named, and the page says the times overlap', () => {
   const m = minutes('10:00', 6, ['doc']);
@@ -93,4 +93,4 @@
   const drawn = (all: typeof m) => drawDay(day(laptop(all)), { owner: 'x', showAll: true }).text;
-  expect(drawn(beside)).toContain('More than one page was on screen for 4 min. The times above count only the one in front.');
-  expect(drawn(beside)).toMatch(/docs\.google\.com <small>6 min/);
+  expect(drawn(beside)).toContain('More than one page was on screen for 4 min, so the times above can add up to more.');
+  expect(drawn(beside)).toMatch(/docs\.google\.com <small>6 min.*blockgames\.example <small>4 min/);
   expect(drawn(m)).not.toContain('More than one page');
--- a/parent/test/browser.ts
+++ b/parent/test/browser.ts
@@ -423,3 +423,3 @@
   assert.equal(new Set(tops).size, 1, 'pictures in a strip are not level: ' + tops);
-  await day(page, 'Juniper').getByText(/^More than one page was on screen for \d+ min\. The times above count only the one in front\.$/).first().waitFor();
+  await day(page, 'Juniper').getByText(/^More than one page was on screen for \d+ min, so the times above can add up to more\.$/).first().waitFor();
   await audit(page);
```
