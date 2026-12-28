# Job 7: the child's page and sign

23 December 2026. Base read and patched: the late-patch base tree with late T12_2, ZOOM and KEEP on top (KEEP's one rejected hunk in `child-page.ts` put in by hand). `sign.ts` there was the same file as in `leftajar/`. Nothing here has run on a Chromebook or been read to a child.

**PROVEN** = run or read in our code or tests. **DOCUMENTED** = primary source. **GUESS** = needs the test named.

## 1. The answer

- **Sign:** the drawing is about this page, the words are about Leftajar. Stop giving tabs their own words. Every tab then holds the same true sentence.
- **Page:** keep what is already built (T12.2's top: what, friends' words, who sees, Childline). Add one thing it lacks, **why**.
- **Nothing else.** No countdown, no pop-up, no second page for a young child, no read-aloud code.

## 2. The sign, complete

| When | Drawing | Badge | Words the sign holds for every tab |
|---|---|---|---|
| Normal, page may be pictured | eye | none | Pictures are on. Crossed out means not this page. Click to see them. |
| Normal, page left out | eye crossed out | none | the same |
| Look too slow to answer | eye | none | the same |
| Look failed outright | eye crossed out | none | the same |
| Pictures or saving keep failing | by page | ! | Leftajar has a problem. Pictures may still be taken. It is not your fault. You can tell a grown-up. |
| Home has forgotten the laptop | by page | ! | Pictures are on, but home has forgotten this laptop. A grown-up can click here. |
| Not joined | by page | ! | Leftajar is not set up yet, so it takes no pictures. A grown-up can click here. |
| Worker has not run yet | eye | none | Leftajar is starting. If this stays, tell a grown-up. It is not your fault. (manifest, unchanged) |

A click opens My pictures, or set-up (unchanged). An address that is left out by itself (help, bank, sign-in) is crossed out **before** the look inside the page.

## 3. The page, complete

Top, in order (T12.2's lines as built, plus line 3):

1. Your laptop takes a picture each minute while you use it. It shows what you type, and what your friends type.
2. Your grown-ups can see the pictures. So can you. *(away from home, unchanged: Your grown-ups cannot see new ones just now. If something is wrong, please tell one.)*
3. **Why? To help if someone is unkind. To see homework and play.**
4. Want to talk to someone else? Call Childline on 0800 1111. It is free. [Go to Childline]
5. Use this button. A search might still be seen. Chrome may still list your visit in its History.

Then the pictures. At the foot, and read aloud by a grown-up on the set-up page, this list (replaces the pending one):

- Once a minute, this laptop takes a picture of your Chrome windows. It does this while you use it, homework too. It does this even when our sign is hidden.
- Why? To help if someone is unkind. To see homework and play.
- Pictures show what you type, and what your friends type. The page's name and address are kept too.
- It never turns on the camera or the microphone. Zoom calls are in the pictures too. They show everyone, and you if your camera is on.
- Your grown-ups can see the pictures. So can you.
- It leaves out banks, password pages, and help pages like Childline. Our eye is crossed out there. Nobody is told which page was left out.
- It leaves out a search for a help service by name. Other searches are pictured.
- Tell a grown-up if something upsets you.
- The pictures are kept for 7 days.
- A grown-up can keep some for longer. You can see why.

Line 3, and the "Why?" line in the list, are **for a parent to agree**. They follow the project's general aim. If that is not the reason, do not ship the line.

## 4. What is wrong today

| # | Fault | Mark | New? |
|---|---|---|---|
| 1 | On every ordinary page where the sign has drawn the plain eye, the sign holds none of our words: not "Pictures are on", not "not set up", not "problem", not "forgotten". A red ! there has no explanation. (A crossed-out tab still says "No pictures of this page.") `draw()` sets `title: ''`, and Chrome treats a tab's empty title as its title | Empty words PROVEN (section 5). That a hover then shows only the extension's name is DOCUMENTED, not looked at | **No.** `patches/one-E6.md` (Chromium 151) and `spec/8-code.md` 6 found it. Not mended in any tree or patch I read, and not in FIX-QUEUE or must-fix |
| 2 | A new page clears the tab's icon until we redraw, and on a help page whose look is slow we only redraw when the look gives up. The plain eye shows until then | The wait before our first call to cross the eye: PROVEN (section 5). The clearing: DOCUMENTED. The icon itself was not looked at | **No.** `spec/8-code.md` 4.2 says a new page leaves the whole browser's sign until the next drawing. What is added here is the measured wait and crossing from the address first |
| 3 | No line on the child's page or set-up page tells them **why**. The job's own rule is "what is watched and why" | PROVEN: `words.ts`, `child-page.ts` (the set-up page reads the list in `words.ts`) and the pending T13.1 list | **No.** `spec/9-promise.md` row F says it is missing from `tune/13.md` |
| 4 | The pending child-page patches do not stack. Applied in the order ZOOM, KEEP, T12.2, TODAY, T14.1: T12.2 and TODAY each reject a hunk in `child-page.ts`, and T14.1 rejects one in `words.ts` and one in `parent-page.ts`. In the order T12.2, ZOOM, KEEP, KEEP rejects one in `child-page.ts`. `late-T12_2.md` says no other late patch touches that file | PROVEN: `patch -p1` on a clone of the late base | useful to whoever joins |

Chrome's rules behind 1 and 2, DOCUMENTED, Chromium 158.0.8127.138, read 23 December 2026: a tab's value wins even when empty ([extension_action.h](https://github.com/chromium/chromium/blob/158.0.8127.138/extensions/browser/extension_action.h), `GetValue`); empty words show the extension's name ([extension_action_view_model.cc](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/browser/ui/extensions/extension_action_view_model.cc), `GetAccessibleName`); a new page in a tab clears the tab's values ([extension_action_runner.cc](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/browser/extensions/extension_action_runner.cc), `DidFinishNavigation`).

The ICO children's code, standard 11, asks for "a clear and obvious sign" while monitoring is active ([ICO](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/), read 23 December 2026). A family is not bound by it.

## 5. Proof

Chromium 151.0.7922.34 (Playwright, headless, on a desktop computer), the built extension, made-up pages. **PROVEN** there, not on ChromeOS.

What the sign says, read with `chrome.action.getTitle`:

| Tab, joined laptop | Before: tab's words / browser's words | After: tab's words |
|---|---|---|
| Ordinary page | **empty** / Pictures are on. Click to see them. | Pictures are on. Crossed out means not this page. Click to see them. |
| childline.org.uk (made up) | No pictures of this page. / Pictures are on. Click to see them. | the same sentence as above |

Time from a help page arriving to the first call that crosses the eye, on a page that keeps itself busy for 3 seconds (a harsh made-up page, not the real Childline):

| | First call to cross the eye (`setIcon`), after the page arrived |
|---|---|
| Before | 3,000 ms and 2,998 ms, two runs |
| After | 32 ms and 1 ms, two runs |

Tests:

| Run | Result |
|---|---|
| New tests on the pending words and sign, before the change | 2 of 2 **failed**: `[[1, ''], ...]` to equal `[]`; list does not include `Why?` |
| `vitest run extension/test parent/test release/test/release.test.ts` with the change | 251 of 251 passed |
| `npm run typecheck` | every package ok, with the final wording |
| `node parent/test/browser.ts` | All passed. Childline ends at 245 pixels, a picture at 532 |
| `node extension/scripts/browser.ts`, without my change | All passed |
| `node extension/scripts/browser.ts`, with my change (real waits, box check now watches the icon) | All passed, 28 checks |

Two earlier tries failed and are worth knowing: my first list was 161 words (the new test caught it); and under heavy load the extension browser run had 4 timing failures. The control and the passing run were made with the computer calmer. After the browser runs I changed two sentences of the list back towards the earlier wording. The vitest, type check and parent page runs were then repeated and passed (the figures above); the extension browser run was not repeated.

To repeat section 5: save this as `extension/scripts/probe.ts` in a copy of the tree, without and then with the patch, and run `node extension/scripts/probe.ts` from the copy's root. The "not joined" line reads whichever tab is in front, which before the change was not the made-up page, so it is not used above.

```ts
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { buildExtension } from './build.ts';
import { join, openBrowser, pause, Receiver, worker } from './rig.ts';

const work = mkdtempSync(path(tmpdir(), 'probe7A-'));
const receiver = new Receiver();
await receiver.start();
await buildExtension({ out: path(work, 'built'), updateUrl: null });
const context = await openBrowser(path(work, 'built'), path(work, 'profile'));
/** What the sign says on the tab in front, and for the whole browser. */
const read = async (what: string) => console.log(what.padEnd(34), JSON.stringify(await (await worker(context)).evaluate(async () => {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return { tabWords: await chrome.action.getTitle({ tabId: tab!.id! }), browserWords: await chrome.action.getTitle({}), badge: await chrome.action.getBadgeText({ tabId: tab!.id! }) };
})));
try {
  console.log('Chromium', context.browser()?.version());
  const page = await context.newPage();
  await page.bringToFront(); await page.goto('https://news.example/'); await pause(1500);
  await read('not joined, ordinary page');
  await join(context, receiver);
  await page.bringToFront();
  await page.goto('https://news.example/again'); await pause(1500);
  await read('joined, ordinary page');
  await page.goto('https://www.childline.org.uk/'); await pause(1500);
  await read('joined, help page');
  // A help page that keeps the laptop busy for three seconds, as a heavy page on a cheap one can.
  await context.route('https://www.childline.org.uk/slow', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Help</title><h1>Help</h1><script>const t=Date.now();while(Date.now()-t<3000){}</script>' }));
  await (await worker(context)).evaluate(() => {
    const log: [string, number][] = [];
    Object.assign(globalThis, { log });
    const set = chrome.action.setIcon.bind(chrome.action);
    chrome.action.setIcon = ((d: chrome.action.TabIconDetails) => { log.push([JSON.stringify(d.path).includes('/off-') ? 'off' : 'on', Date.now()]); return set(d); }) as typeof chrome.action.setIcon;
    chrome.webNavigation.onCommitted.addListener(({ frameId }) => { if (frameId === 0) log.push(['committed', Date.now()]); });
  });
  await page.goto('https://www.childline.org.uk/slow'); await pause(5000);
  const log = await (await worker(context)).evaluate(() => (globalThis as unknown as { log: [string, number][] }).log);
  const committed = log.find(([w]) => w === 'committed')?.[1] ?? 0;
  console.log('slow help page, ms after commit:  ', log.map(([w, t]) => w + ' ' + (t - committed)).join(', '));
} finally {
  await context.close(); await receiver.stop(); rmSync(work, { recursive: true, force: true });
}
```

## 6. The patch

Product code: `sign.ts` (fewer lines in `draw()`, one added check), `words.ts` (the list), `child-page.ts` (one line).

```diff
--- a/extension/src/sign.ts
+++ b/extension/src/sign.ts
@@ -1,15 +1,19 @@
+import { mayPicture } from '@leftajar/contract';
 import { lookAt } from './page.ts';
 import { failing } from './send.ts';
 import { within, words } from './small.ts';
 import type { State } from './state.ts';
 
-/** The pinned sign. It is drawn on the laptop only: what it shows is never saved or sent. */
+/**
+ * The pinned sign. It is drawn on the laptop only: what it shows is never saved or sent.
+ * The drawing is about the page in front. The words are about Leftajar, so they must be true on every page. A tab is never
+ * given words of its own: a tab's own words, even empty ones, hide these.
+ */
 const icon = (name: 'on' | 'off'): Record<string, string> => ({ 16: `/icons/${name}-16.png`, 32: `/icons/${name}-32.png` });
 export const signs = {
-  on: 'Pictures are on. Click to see them.',
-  off: 'No pictures of this page.',
+  on: 'Pictures are on. Crossed out means not this page. Click to see them.',
   bad: 'Leftajar has a problem. Pictures may still be taken. It is not your fault. You can tell a grown-up.',
-  new: 'Leftajar is not set up yet. A grown-up can click here.',
+  new: 'Leftajar is not set up yet, so it takes no pictures. A grown-up can click here.',
   forgotten: 'Pictures are on, but home has forgotten this laptop. A grown-up can click here.',
 } as const;
 
@@ -29,6 +33,8 @@
   try {
     const tab = await chrome.tabs.get(tabId);
     if (!tab.active) return;
+    // The address alone settles a help page or a bank. Looking inside can take seconds, and Chrome has just put the plain eye back.
+    if ([tab.url, tab.pendingUrl].some((url) => url && !mayPicture(url, []))) await draw(tabId, true);
     const off = (await lookAt(tab, now, ours)).verdict.may === 'no';
     await draw(tabId, off);
   } catch { /* The tab has gone. */ }
@@ -37,9 +43,5 @@
 export const showPictured = (tabId: number): Promise<void> => within(draw(tabId, false), 1000).catch(() => undefined);
 
 async function draw(tabId: number, off: boolean): Promise<void> {
-  await Promise.all([
-    chrome.action.setIcon({ tabId, path: icon(off ? 'off' : 'on') }),
-    // Empty takes those words away. Chrome does not then show the ones for the whole browser.
-    chrome.action.setTitle({ tabId, title: off ? signs.off : '' }),
-  ]);
+  await chrome.action.setIcon({ tabId, path: icon(off ? 'off' : 'on') });
 }
--- a/parent/src/words.ts
+++ b/parent/src/words.ts
@@ -20,16 +20,16 @@
 
 /** What the child is told, on the setup page and under their pictures. Each line must be true of this version. */
 export const notice = (keptDays: number | null): string[] => [
-  'This laptop takes a picture of your Chrome windows once a minute, while it is being used. It does this for homework too.',
-  'The pictures show all that is on the page. That means what you type, and what your friends type. The name and address of the page are kept with them.',
-  'Zoom calls are in the pictures too. They show everyone on the call, and you if your camera is on. There is no sound.',
-  'It never turns on the camera.',
-  'Your grown-ups can see the pictures. So can you, all of them.',
-  'It leaves out help pages like Childline, bank pages, and pages where you type a password. It does not say which one it was.',
-  'It leaves out a search for a help service by name too, like "Childline". It does take pictures of other searches.',
-  'Pictures miss a lot, so please tell a grown-up if something is wrong.',
-  keptDays === null ? 'The pictures are kept for a while and then go.' : `The pictures are kept for ${count(keptDays, 'day')}. Then they go.`,
-  'A grown-up can keep some for longer, if something needs sorting out. "My pictures" then says who kept them, why, and until when.',
+  'Once a minute, this laptop takes a picture of your Chrome windows. It does this while you use it, homework too. It does this even when our sign is hidden.',
+  'Why? To help if someone is unkind. To see homework and play.',
+  'Pictures show what you type, and what your friends type. The page\'s name and address are kept too.',
+  'It never turns on the camera or the microphone. Zoom calls are in the pictures too. They show everyone, and you if your camera is on.',
+  'Your grown-ups can see the pictures. So can you.',
+  'It leaves out banks, password pages, and help pages like Childline. Our eye is crossed out there. Nobody is told which page was left out.',
+  'It leaves out a search for a help service by name. Other searches are pictured.',
+  'Tell a grown-up if something upsets you.',
+  keptDays === null ? 'The pictures are kept for a while.' : `The pictures are kept for ${count(keptDays, 'day')}.`,
+  'A grown-up can keep some for longer. You can see why.',
 ];
 
 /** When the page itself breaks. Leaving the last thing up would look like a quiet day. */
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -36,6 +36,7 @@
       <header class="hello"><h1>${day ? `${day.childName}'s pictures` : 'My pictures'}</h1>
         <p>Your laptop takes a picture each minute while you use it. It shows what you type, and what your friends type.</p>
         <p>${problem ? 'Your grown-ups cannot see new ones just now. If something is wrong, please tell one.' : 'Your grown-ups can see the pictures. So can you.'}</p>
+        <p>Why? To help if someone is unkind. To see homework and play.</p>
         <p>Want to talk to someone else? Call Childline on <b>0800 1111</b>. It is free. <a class="button" href="https://www.childline.org.uk/" target="_blank" rel="noopener noreferrer">Go to Childline</a></p>
         <p>Use this button. A search might still be seen. Chrome may still list your visit in its History.</p></header>
       ${problem && html`<p class="alarm" role="alert">${problem} <button data-do="again">Try again</button></p>`}
```

Tests and guide that leaned on the old words:

```diff
--- a/extension/test/worker.test.ts
+++ b/extension/test/worker.test.ts
@@ -936,19 +936,30 @@
   }
 });
 
+it('gives no tab words of its own, so the words for the whole browser are never hidden', async () => {
+  const l = await new Laptop().joined();
+  for (const url of [homework, help]) {
+    const tab = l.chrome.open(url);
+    l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
+    await l.worker.settled();
+  }
+  expect([...l.chrome.tabTitles]).toEqual([]);
+  expect(l.chrome.title).toBe(signs.on);
+});
+
 it('turns the sign on before it pictures a page that was left out, though nothing told it the page had changed', async () => {
   const l = await new Laptop().joined();
   const tab = l.chrome.open('https://game.example/join', { password: true });
-  const sign = (): unknown => [l.chrome.tabSigns.get(tab.id), l.chrome.tabTitles.get(tab.id)];
+  const sign = (): unknown => l.chrome.tabSigns.get(tab.id);
   l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
   await l.worker.settled();
-  expect(sign()).toEqual(['off', signs.off]);
+  expect(sign()).toBe('off');
   tab.page.password = false; // signed in, at the same address
   let during: unknown;
   l.chrome.capture = async () => { during = sign(); return 'QUJD'; };
   await l.pass(1);
   expect(l.server.minutes).toHaveLength(1);
-  expect(during).toEqual(['on', '']);
+  expect(during).toBe('on');
 
   // A sign that cannot be drawn costs no picture, and is no fault worth a note.
   l.chrome.api.action.setIcon = async () => { throw new Error('No tab with id'); };
--- a/extension/scripts/browser.ts
+++ b/extension/scripts/browser.ts
@@ -178,12 +178,19 @@
   });
   await check('a text box for a password keeps the page out, and one that only looks like it does not', async () => {
     const wrong: string[] = [];
+    // Which eye each tab was last given. Chrome has no way to ask it.
+    await (await worker(context)).evaluate(() => {
+      const eyes: Record<number, boolean> = {};
+      Object.assign(globalThis, { eyes });
+      const set = chrome.action.setIcon.bind(chrome.action);
+      chrome.action.setIcon = ((d: chrome.action.TabIconDetails) => { eyes[d.tabId!] = JSON.stringify(d.path).includes('/off-'); return set(d); }) as typeof chrome.action.setIcon;
+    });
     for (const [i, [what, , out]] of boxes.entries()) {
       await page.goto('https://box-' + i + '.example/');
       await pause(1000);
       // The sign and the camera ask the same question, and the sign answers at once.
-      const title = await (await worker(context)).evaluate(async () => chrome.action.getTitle({ tabId: (await chrome.tabs.query({ active: true }))[0]!.id! }));
-      if ((title === 'No pictures of this page.') !== out) wrong.push(what + (out ? ' would be pictured' : ' would be left out'));
+      const crossed = await (await worker(context)).evaluate(async () => (globalThis as unknown as { eyes: Record<number, boolean> }).eyes[(await chrome.tabs.query({ active: true }))[0]!.id!]);
+      if (crossed !== out) wrong.push(what + (out ? ' would be pictured' : ' would be left out'));
     }
     equal(wrong, []);
     return boxes.length + ' boxes';
--- a/release/test/release.test.ts
+++ b/release/test/release.test.ts
@@ -489,8 +489,8 @@
   expect(guide).toMatch(/\*\*one\*\* laptop first/);
   expect(guide).toContain('Google document');
   expect(guide).toMatch(/Do not run \`npm run undo\`/);
-  expect(guide).toContain('No pictures of this page');
-  expect(read('extension/src/sign.ts')).toContain('No pictures of this page');
+  expect(guide).toContain('crossed out');
+  expect(read('extension/src/sign.ts')).toContain('Crossed out');
   expect(guide).toContain('**Chrome**');
   expect(read('parent/src/parent-page.ts')).toContain('<dt>Chrome</dt>');
 });
--- a/INSTALL.md
+++ b/INSTALL.md
@@ -275,7 +275,7 @@
 |---|---|
 | Two windows side by side for five minutes. **Touch the laptop at least once a minute** | Both, on your phone, a minute or so later. Left alone for two minutes, with nothing playing, it says "Not in use" |
 | Choose the sign on the laptop | The same pictures |
-| Any sign-in page, or childline.org.uk | The sign says "No pictures of this page". Your phone shows only "Not pictured", with no address |
+| Any sign-in page, or childline.org.uk | The sign's eye is crossed out. Your phone shows only "Not pictured", with no address |
 | Wi-Fi off for ten minutes, then on. Keep using the laptop | "No word" at first. Then the missing minutes arrive |
 | Shut the lid for ten minutes, then open it | "No word" while it is shut. "Not in use" a minute or two after it is opened |
 | Restart, and sign in again | Pictures go on, with nothing to set up |
@@ -378,7 +378,7 @@
 
 1. Restart **one** laptop first, and sign in as the person who uses Leftajar.
 2. Open a Google document and wait three minutes. Then open a school site in a window beside it and wait three more.
-3. On your phone you should see new pictures that you can read, **of both**. On the laptop, the sign should not say "No pictures of this page" on either. Under **Laptops**, the line **Chrome** should show a new number.
+3. On your phone you should see new pictures that you can read, **of both**. On the laptop, the sign's eye should not be crossed out on either. Under **Laptops**, the line **Chrome** should show a new number.
 4. If so, restart any other laptop.
 
 A flat battery or a child's restart can beat you to it. Do the check then instead.
--- /dev/null
+++ b/parent/test/notice.test.ts
@@ -0,0 +1,13 @@
+import { expect, test } from 'vitest';
+import { notice } from '../src/words.ts';
+
+// Read aloud to a child once, before the first picture. A new line must push an old one out.
+test('the list read to a child says why, and stays short', () => {
+  for (const days of [7, null]) {
+    const sentences = notice(days).flatMap((line) => line.split(/(?<=[.?!])\s+/));
+    const length = (s: string): number => s.trim().split(/\s+/).length;
+    expect(sentences).toContain('Why?');
+    expect(sentences.filter((s) => length(s) > 12)).toEqual([]);
+    expect(sentences.reduce((sum, s) => sum + length(s), 0)).toBeLessThanOrEqual(160);
+  }
+});
```

## 7. Cost

- Money, permissions, server, database: nothing.
- About an hour to join after T12.2, ZOOM and KEEP (GUESS). It reaches a child with the next extension release.
- A parent reads the "why" line and the list, and agrees or changes them.

## 8. How to prove the rest

| Check | Pass |
|---|---|
| Chromebook, pretend child: hover an ordinary page, a help page, a new tab | Our sentence each time, never only "Leftajar". Whether ChromeOS shows all of it is a GUESS |
| The same, open childline.org.uk on a slow connection | The eye is crossed out at once |
| Full screen, an installed app window | Write down whether any eye is on show (TEST-PLAN V5) |
| Read the list aloud to a child, then ask: "Who can see your screen? When? Why? What does a crossed-out eye mean? What do you do if something upsets you?" | Right answers in their own words. A miss changes the words, not the child |

## 9. What it gives up

- **"No pictures of this page." on hover.** One sentence now explains the crossed eye instead. Keeping both needs a redraw of every tab each time the whole-browser words change.
- **On a help page the sentence now begins "Pictures are on."** The crossed eye and the second sentence say this page is not one of them, but a frightened child may read only the first three words. Ask them (section 8). If it worries them, the other design is per-tab words that are redrawn, which is more code.
- **A screen reader hears the same words on every page**, so it cannot tell that this page is left out. A real loss if a child uses ChromeVox.
- **The test can no longer read the eye from the title.** `browser.ts` now watches which icon it was given.
- **"Your grown-ups might not look at them all" and "something is wrong or"** go from the pending T13.1 list, to make room for why inside its 160 word limit. No sentence is over 12 words. There is no room left: a new line must push one out.
- **No view for a young child, no read-aloud.** A grown-up reads it once. Nobody knows yet whether a young child understands it.
- **No "who looked" line.** It needs each parent signed in by name and is not needed for what and why.
- **No time left on the sign.** That is 0.2, and belongs on the page first.
- A red ! can still sit beside a crossed-out eye on a help page while something is broken (`spec/8-promise.md` finding 3). Not changed.
- While something is wrong, the words say that instead, so nothing on hover explains a crossed eye.
- The sign cannot be relied on in full screen. The list says pictures go on anyway.

## 10. Say plainly: not worth doing

- A pop-up or flash at each picture. It would be 60 an hour.
- A badge counting pictures or minutes on the sign in 0.1.
- A separate "privacy page". The page with the pictures on it is the honest one.
