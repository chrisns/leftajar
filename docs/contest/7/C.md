# The child's page and sign: say it once, say it truly, keep it calm

23 December 2026. Checked against `leftajar/` (the joined 0.1, "W" below) and the unjoined late patches. Labels: **PROVEN** (run, or read in the code, and it says which), **DOCUMENTED** (linked), **GUESS**. No child and no Chromebook has seen any of this.

## 1. The answer

Keep the one page and the one sign. Change five small things, all on the laptop:

1. **The sign keeps its words.** Today, W blanks them on every page it has drawn as pictured.
2. **No "!" on a help page.** A child on Childline should not see a warning mark.
3. **One true list,** read aloud once and shown under the pictures: 142 words, no sentence over 10.
4. **Calm words for ordinary things.** Away from home is not an alarm.
5. **Childline on every way in:** the set-up page before joining, and a page that has broken.

A parent loses nothing: the same pictures, gaps, alarms and parent page. No server or contract change.

## 2. Exact behaviour

### The sign (pinned button)

| Case | Picture | Words on hover | Mark |
|---|---|---|---|
| Pictured page | eye | Pictures are on. Click to see them. | none |
| Page never pictured | crossed eye | No pictures of this page. | the browser's own, if any |
| Help site (Childline and the list) | crossed eye | No pictures of this page. | **never** |
| Pictures failing 10 minutes, or settings not saving | eye | W's words, unchanged | "!" |
| Home has forgotten the laptop | eye | W's words, unchanged | "!" |
| Not joined | eye | W's words, unchanged | "!" |

- "!" goes from red `#b3261e` to dark amber `#8a5300`. That amber reads as "look" and red as "you did wrong" is a **GUESS**. It is one constant: drop it if you disagree.
- No flash, pop-up, count or sound for a picture. No minutes on the sign.
- Click: My pictures (or set-up). As today.
- The sign can be missing (app windows, very narrow windows: `docs/platform/5.md`, their finding, not rerun). So the list says pictures go on when the eye cannot be seen.

### My pictures, top to bottom

1. "{name}'s pictures".
2. What the pictures are, and who sees them (as `late-T12_2` builds it).
3. **Childline, 0800 1111, button**, on the first screen. Then: "Use this button, not a search. Chrome's History may still show it."
4. When home cannot be reached: the same words as today in a plain card, not a red alarm box. Screen readers still hear it at once (`role="alert"` kept).
5. Days and strips, the same as a parent's. "A gap does not mean you did anything wrong."
6. "What the gaps mean", shut.
7. "What this laptop does": the list.

A page that fails to draw also says "You can call Childline on 0800 1111. It is free."

### The list (0.1 with Zoom)

> Once a minute, this laptop takes a picture of Chrome.
> 
> It does this while you use it, homework too.
> 
> It still does this when you cannot see our eye.
> 
> The pictures show what you and your friends type.
> 
> Your searches show too.
> 
> The page's name and address are kept too.
> 
> Zoom calls are pictured too.
> 
> A face on the screen can show, yours too.
> 
> It never turns on the camera or microphone.
> 
> Your grown-ups can see the pictures.
> 
> So can you: click the eye.
> 
> This is to help if someone is unkind.
> 
> And to see homework and fun. Both are fine.
> 
> It leaves out Childline, bank pages and password pages.
> 
> A Childline search is usually left out too.
> 
> Nobody is told which page was left out.
> 
> The pictures are kept for 7 days.
> 
> Pictures miss a lot. Something wrong? Tell a grown-up.

(The number of days comes from home. Unknown: "The pictures are kept for some days.")

- **When Keep is joined** add, before the last line: "A grown-up can keep some longer. You see why." Then 151 words.
- **Only if a parent promises it,** add: "You will not lose the laptop for telling." Then 159 words. That is the limit of 160, so a later line must push one out.
- The Zoom line may go in only with `late-ZOOM`. My test fails if the list and the rule disagree.
- "A face on the screen can show, yours too" holds for any page, not only Zoom.
- Below the list, on the set-up page: "Want to talk to someone else? Call Childline on 0800 1111. It is free." and the button.

### Pictures put away (once Keep is joined)

Child reads: "Some pictures have been put away, and nobody can open them now. You can ask a grown-up about it." This patch does not touch `late-KEEP`. I would cut "You have not done anything wrong" from `late-KEEP` unless a parent promises it: the software cannot know it, and a picture may be locked for something the child sent. **A parent's call.**

### The first talk

A grown-up reads the list aloud, shows one real picture of a harmless page, then both look together (W already says this). No tick box, quiz or "I agree": it would not be real consent.

## 3. Faults this mends

| # | Fault | Steps or source | Label |
|---|---|---|---|
| 1 | W's `sign.ts` `draw()` sets a pictured tab's words to empty (`spec/8.md` S2 found this too) | Join, open any ordinary page, hover the eye | PROVEN, section 5 |
| 2 | "!" also sits on a crossed eye on Childline while pictures fail | Make 10 minutes fail, open childline.org.uk | PROVEN, section 5 |
| 3 | `spec/9.md` (table C, rows H, I) has the list say Zoom is left out. The project has since decided that Zoom is pictured | Read | PROVEN by reading |
| 4 | The same table says pages asking for **card numbers** are left out. W's `page.ts` did not check for card boxes when this was written | Read | PROVEN by reading. Do not tell a child cards are safe. Skipping them would be a separate, small code change: a parent's call |
| 5 | `late-T13_1` and `late-ZOOM` each rewrite the same list. T13_1's has no Zoom line, so taking it last leaves a child not told | Compare the two patches' `words.ts` | PROVEN by reading |
| 6 | W's list says "It does not look at you". A page can show the child's own camera, and it is pictured (`late-T13_1` found this too) | Read | PROVEN by reading |

## 4. Evidence for the choices

- UK children's code: where a service lets a parent monitor a child, give "an obvious sign to the child", at every age, with audio or video help at 6 to 9. It is written for online services, not families. DOCUMENTED, read 23 December 2026: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/
- Chrome: a tab's own badge text of `null` falls back to the browser's, and `''` clears it. A tab's settings win over the browser's. DOCUMENTED, read 23 December 2026: https://developer.chrome.com/docs/extensions/reference/api/action
- Short sentences read aloud: the 10 word ceiling is the one `docs/topics/child-ux.md` asks for a young child. That it is enough is a **GUESS**.

## 5. What was run

All on a desktop computer, in a clone of W with `late-ZOOM`, `late-T12_2` and the patch below. PROVEN in Playwright Chromium 151, **not on a Chromebook**.

**The sign,** by a probe extension that bundles the real `sign.ts` and reads back what Chrome holds for the tab:

| Step | W today: words / mark | With the patch: words / mark |
|---|---|---|
| 1. Ordinary page, before the tab is drawn | "Pictures are on..." / none | the same |
| 2. After it is drawn | **empty** / none | "Pictures are on. Click to see them." / none |
| 3. Pictures now failing | **empty** / "!" | "Leftajar has a problem..." / "!" |
| 4. Childline, still failing | "No pictures of this page." / **"!"** | "No pictures of this page." / none |
| 5. Back on an ordinary page | **empty** / "!" | "Leftajar has a problem..." / "!" |
| 6. Mended | **empty** / none | "Pictures are on..." / none |

Row 3 is the worst: the child gets a red "!" and no words, so "You can tell a grown-up" is never shown on a page already drawn.

**The child's page** (pretend household, window 1366 by 650):

| | Childline link ends at | First picture ends at |
|---|---|---|
| W today | 1514 (off the screen) | 397 |
| With the patch | 217 | 504 |

The move is `late-T12_2`'s work, not mine.

**Tests:** `vitest run parent/test contract/test extension/test`: 214 of 214 passed. `npm run typecheck`: ok for every package. `parent/test/browser.ts`: all passed. `extension/scripts/browser.ts` (real extension, real server, end to end): all passed. After the two browser runs, one two-line change was made to `retitle()` in `sign.ts`; the probe, the 214 tests and the type check were run again, the browser scripts were not (a second run was stopped: the computer's load was far too high). Two old assertions changed on purpose: `worker.test.ts` expected the empty words, and `late-ZOOM`'s test in `pages.test.ts` pins its own wording.

Word counts (PROVEN by script over the list's text): W today 144 words with a 17 word sentence; this list 142, longest 10.

## 6. Cost

- Code: `sign.ts` about 30 lines, `words.ts` one list, `child-page.ts` 3 lines, `dom.ts` 4, `style.css` 3, the fake Chrome 2, two changed assertions, one new test file.
- Running: when the browser-wide words change, one `tabs.query` and two calls for each window. One extra `getTitle` and `setBadgeText` for each tab drawn. No new permission, call to home or stored data.
- Joining: apply after `late-ZOOM` and `late-T12_2`. It replaces the list in `late-T13_1` (keep T13_1's kinder "page has gone wrong" words, drop its list and its length test). One writer, about half an hour (GUESS).
- Money: none.

## 7. How to prove the rest

1. `npx vitest run parent/test contract/test extension/test --maxWorkers=1`, then `npm run typecheck` and the two browser scripts.
2. On a real Chromebook (not a desktop computer): hover the eye on three ordinary pages, then Childline with the server's picture folder made unwritable for 11 minutes.
3. Open a Google Doc, a game full screen and an installed web app. Write down where the eye is missing.
4. Read the list to each child, once. Then ask: What is in the pictures? Who sees them? What do you press to talk to someone who is not us? **If they cannot say, change the words and do not switch pictures on.** This is the only real test of whether a young child can read it.
5. After a month, ask: has it stopped you writing or looking something up?

## 8. What it gives up

- **A child sees no warning mark while on a help page,** even if pictures are failing. The next ordinary page shows it, and the parent page's red line is unchanged.
- **The first picture sits lower** (ends at 504 and not 397), because the words and Childline go first. It is still on the screen.
- **A Childline search is only "usually" left out:** only the search sites named in the code are checked.
- **The list is blunt and drops detail:** which calls are left out (Meet, Teams), that other help pages might be pictured, and that a page still loading is missed. It promises nothing about these. The grown-up can say them.
- It names "bank pages", but the code holds a list of money sites, so a bank not on it is pictured.
- **No "Someone was horrible to me" button** until it really reaches a parent. A button that rings nobody is worse than "tell a grown-up".
- No cover over unkind pictures, no "who looked" line, no read-aloud button, no "For school" button (context decides, not a button), no homework guess shown.
- A tab drawn at the very moment the browser's words change could keep the wrong words until it is next turned to or reloads (the race is between two Chrome calls in `retitle()`).
- A child can see which pages are never pictured, and could play there. Hiding that would mean hiding what is watched.

## 9. For a parent

1. Will you promise "you will not lose the laptop for telling"? If not, leave the line out.
2. Is it all right that the list is read once and not signed or ticked?
3. Card and checkout pages are pictured unless the site is on the money list. Should a card box stop the picture, as a password box does?
4. "You have not done anything wrong" on put-away pictures: keep or cut?

## 10. Patch

Apply in a copy of W, after `late-ZOOM.patch` and `late-T12_2.patch`, with `patch -p1`. Checked: the text below, applied that way to a fresh copy, gives the tree that was tested.

````diff
--- a/parent/src/words.ts
+++ b/parent/src/words.ts
@@ -18,17 +18,29 @@
   }
 }
 
-/** What the child is told, on the setup page and under their pictures. Each line must be true of this version. */
+/**
+ * What the child is told, on the setup page and under their pictures. Each line must be true of this version.
+ * Read aloud once, so: no sentence over 10 words, 160 words at most. A new line pushes an old one out.
+ */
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
+  'Once a minute, this laptop takes a picture of Chrome.',
+  'It does this while you use it, homework too.',
+  'It still does this when you cannot see our eye.',
+  'The pictures show what you and your friends type.',
+  'Your searches show too.',
+  "The page's name and address are kept too.",
+  'Zoom calls are pictured too.',
+  'A face on the screen can show, yours too.',
+  'It never turns on the camera or microphone.',
+  'Your grown-ups can see the pictures.',
+  'So can you: click the eye.',
+  'This is to help if someone is unkind.',
+  'And to see homework and fun. Both are fine.',
+  'It leaves out Childline, bank pages and password pages.',
+  'A Childline search is usually left out too.',
+  'Nobody is told which page was left out.',
+  keptDays === null ? 'The pictures are kept for some days.' : `The pictures are kept for ${count(keptDays, 'day')}.`,
+  'Pictures miss a lot. Something wrong? Tell a grown-up.',
 ];
 
 /** When the page itself breaks. Leaving the last thing up would look like a quiet day. */
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -27,7 +27,7 @@
 
   function draw(): void {
     try { drawPage(); }
-    catch (error) { console.error(error); show(page, html`<main><p class="alarm" role="alert">${pageBroke}</p></main>`); }
+    catch (error) { console.error(error); show(page, html`<main><p class="alarm" role="alert">${pageBroke}</p><p>You can call Childline on <b>0800 1111</b>. It is free.</p></main>`); }
   }
   function drawPage(): void {
     const nothingYet = day !== null && !away && day.localDate === day.today && !day.laptops.some((l) => l.minutes.length > 0);
@@ -36,8 +36,8 @@
         <p>Your laptop takes a picture each minute while you use it. It shows what you type, and what your friends type.</p>
         <p>${problem ? 'Your grown-ups cannot see new ones just now. If something is wrong, please tell one.' : 'Your grown-ups can see the pictures. So can you.'}</p>
         <p>Want to talk to someone else? Call Childline on <b>0800 1111</b>. It is free. <a class="button" href="https://www.childline.org.uk/" target="_blank" rel="noopener noreferrer">Go to Childline</a></p>
-        <p>Use this button. A search might still be seen. Chrome may still list your visit in its History.</p></header>
-      ${problem && html`<p class="alarm" role="alert">${problem} <button data-do="again">Try again</button></p>`}
+        <p>Use this button, not a search. Chrome's History may still show it.</p></header>
+      ${problem && html`<p class="note" role="alert">${problem} <button data-do="again">Try again</button></p>`}
       ${!day && !problem && html`<p class="loading">One moment</p>`}
       ${day && html`${dateBar([day], day)}<section class="day" aria-label="My day">${drawDay(day, { owner: 'me', showAll })}</section>${nothingYet && html`<p data-key="nothing-yet">This page is never pictured. Open another page for two minutes, then come back.</p>`}<p data-key="no-blame">A gap does not mean you did anything wrong.</p>${drawKey()}`}
       <section class="told" data-key="told"><h2>What this laptop does</h2><ul>
--- a/parent/src/style.css
+++ b/parent/src/style.css
@@ -39,6 +39,9 @@
 .banner { background: var(--main); color: var(--on-main); text-align: center; font-size: .8125rem; padding: 5px 12px; }
 .loading { padding: 30vh 12px; text-align: center; color: var(--soft); }
 .alarm { background: var(--fault); border-radius: 12px; padding: 10px 14px; margin-bottom: 12px; overflow-wrap: anywhere; }
+/* On the child's page, being away from home is ordinary. It is said plainly, not as an alarm. */
+.note { background: var(--card); border-radius: 12px; padding: 10px 14px; margin-bottom: 12px; }
+.note button { background: var(--card); display: flex; margin-top: 8px; }
 .checking { background: var(--card); border-radius: 12px; padding: 10px 14px; margin-bottom: 12px; }
 .alarm button { background: var(--card); display: flex; margin-top: 8px; }
 .nothing { background: var(--card); border-radius: 14px; padding: 20px 14px; text-align: center; color: var(--soft); }
--- a/extension/src/dom.ts
+++ b/extension/src/dom.ts
@@ -23,6 +23,10 @@
   const card = el('section', '', 'card');
   const list = el('ul');
   list.append(...told(keptDays).map((line) => el('li', line)));
-  card.append(el('h2', 'What this laptop does'), list);
+  const help = el('p', 'Want to talk to someone else? Call Childline on 0800 1111. It is free. ');
+  const link = el('a', 'Go to Childline');
+  Object.assign(link, { href: 'https://www.childline.org.uk/', target: '_blank', rel: 'noopener noreferrer' });
+  help.append(link);
+  card.append(el('h2', 'What this laptop does'), list, help);
   return card;
 }
--- a/extension/src/sign.ts
+++ b/extension/src/sign.ts
@@ -1,3 +1,4 @@
+import { isHelpSite } from '@leftajar/contract';
 import { lookAt } from './page.ts';
 import { failing } from './send.ts';
 import { within, words } from './small.ts';
@@ -20,8 +21,9 @@
   try {
     await within(Promise.all([
       chrome.action.setTitle({ title }), chrome.action.setBadgeText({ text: title === signs.on ? '' : '!' }),
-      chrome.action.setBadgeBackgroundColor({ color: '#b3261e' }),
+      chrome.action.setBadgeBackgroundColor({ color: '#8a5300' }),
     ]), 2000);
+    await within(retitle(title), 2000);
   } catch (error) { console.warn('The sign: ' + words(error)); }
 }
 /** If we cannot tell, it says pictures are on. */
@@ -30,16 +32,32 @@
     const tab = await chrome.tabs.get(tabId);
     if (!tab.active) return;
     const off = (await lookAt(tab, now, ours)).verdict.may === 'no';
-    await draw(tabId, off);
+    await draw(tabId, off, off && isHelpSite(tab.url ?? ''));
   } catch { /* The tab has gone. */ }
 }
 /** Just before a picture. A page can change with nothing to tell us, such as a password box closing. No sign is worth losing the picture for. */
 export const showPictured = (tabId: number): Promise<void> => within(draw(tabId, false), 1000).catch(() => undefined);
 
-async function draw(tabId: number, off: boolean): Promise<void> {
+/**
+ * A tab's own words stay until written again, and empty ones show as nothing at all: so a tab that is pictured is given the
+ * words for the whole browser, and retitle() keeps them up to date. On a help page there is no "!", whatever is wrong.
+ */
+async function draw(tabId: number, off: boolean, help = false): Promise<void> {
+  const title = off ? signs.off : await chrome.action.getTitle({});
   await Promise.all([
     chrome.action.setIcon({ tabId, path: icon(off ? 'off' : 'on') }),
-    // Empty takes those words away. Chrome does not then show the ones for the whole browser.
-    chrome.action.setTitle({ tabId, title: off ? signs.off : '' }),
+    chrome.action.setTitle({ tabId, title }),
+    // Empty hides the "!" on this tab. Leaving the text out lets the browser's own show through.
+    chrome.action.setBadgeText({ tabId, text: help ? '' : undefined }),
   ]);
 }
+/** The page on show in each window, when the words for the whole browser change. */
+let said = '';
+async function retitle(title: string): Promise<void> {
+  if (title === said) return;
+  for (const { id } of await chrome.tabs.query({ active: true })) {
+    if (id !== undefined && await chrome.action.getTitle({ tabId: id }) !== signs.off) await chrome.action.setTitle({ tabId: id, title });
+  }
+  // Only now, so that a failure is tried again at the next minute.
+  said = title;
+}
--- a/extension/test/fake-chrome.ts
+++ b/extension/test/fake-chrome.ts
@@ -83,7 +83,8 @@
     },
     idle: { queryState: async () => this.idle, onStateChanged: this.events.onStateChanged },
     action: {
-      onClicked: this.events.onClicked, setBadgeText: async ({ text }: { text: string }) => { this.badge = text; }, setBadgeBackgroundColor: async () => undefined,
+      onClicked: this.events.onClicked, setBadgeText: async ({ tabId, text }: { tabId?: number; text: string | null }) => { if (tabId === undefined) this.badge = text ?? ''; },
+      getTitle: async ({ tabId }: { tabId?: number }) => (tabId === undefined ? undefined : this.tabTitles.get(tabId)) ?? this.title, setBadgeBackgroundColor: async () => undefined,
       setTitle: async ({ tabId, title }: { tabId?: number; title: string }) => { if (tabId === undefined) this.title = title; else this.tabTitles.set(tabId, title); },
       setIcon: async ({ tabId, path }: { tabId: number; path: Record<string, string> }) => { this.tabSigns.set(tabId, path[16]!.includes('off') ? 'off' : 'on'); },
     },
--- a/extension/test/worker.test.ts
+++ b/extension/test/worker.test.ts
@@ -976,7 +976,8 @@
   l.chrome.capture = async () => { during = sign(); return 'QUJD'; };
   await l.pass(1);
   expect(l.server.minutes).toHaveLength(1);
-  expect(during).toEqual(['on', '']);
+  // The words for the whole browser, not empty ones: Chrome shows an empty title as no words at all.
+  expect(during).toEqual(['on', signs.on]);
 
   // A sign that cannot be drawn costs no picture, and is no fault worth a note.
   l.chrome.api.action.setIcon = async () => { throw new Error('No tab with id'); };
--- a/parent/test/pages.test.ts
+++ b/parent/test/pages.test.ts
@@ -101,11 +101,10 @@
   expect(gapWords('other-app').long).not.toMatch(/Files|Settings/);
   expect(gapWords('no-room').long).toMatch(/too long|no room/);
   expect(gapWords('not-pictured').long).toMatch(/Meet and Teams calls/);
-  // Read as text, so that the words cannot say one thing while the rule does another.
-  expect(readFileSync(new URL('../src/words.ts', import.meta.url), 'utf8')).toContain('Zoom calls are in the pictures too');
   const told = notice(7).join(' ');
-  expect(told).toMatch(/search for a help service by name/i);
-  expect(told).toMatch(/other searches/i);
+  expect(told).toMatch(/Zoom calls are pictured/);
+  expect(told).toMatch(/Childline search is usually left out/);
+  expect(told).toMatch(/Your searches show/);
 });
 test('a page left out looks the same wherever it is, and nothing hints which kind it was', () => {
   const drawn = (length: number): string => drawDay(day(laptop(minutes('10:00', 1, ['doc']), [gap('not-pictured', '10:01', length)])), { owner: 'x', showAll: true }).text;
--- /dev/null
+++ b/parent/test/child-words.test.ts
@@ -0,0 +1,20 @@
+import { mayPicture } from '@leftajar/contract';
+import { expect, test } from 'vitest';
+import { notice } from '../src/words.ts';
+
+const sentences = (days: number | null): string[] => notice(days).flatMap((line) => line.split(/(?<=[.?!])\s+/));
+const length = (s: string): number => s.trim().split(/\s+/).length;
+
+test('the list read to a child stays short', () => {
+  for (const days of [7, 1, null]) {
+    expect(sentences(days).filter((s) => length(s) > 10)).toEqual([]);
+    expect(sentences(days).reduce((sum, s) => sum + length(s), 0)).toBeLessThanOrEqual(160);
+  }
+});
+test('the list agrees with the rule', () => {
+  const all = notice(7).join(' ');
+  expect(all.includes('Zoom calls are pictured')).toBe(mayPicture('https://zoom.us/j/123', []));
+  for (const left of ['https://www.childline.org.uk/', 'https://www.hsbc.co.uk/', 'https://www.google.com/search?q=childline']) expect(mayPicture(left, []), left).toBe(false);
+  // Not true, or not built: none of these may be said.
+  expect(all).not.toMatch(/does not look at you|all of them|card number|never secret/i);
+});
````
