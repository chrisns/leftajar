# Help sites and private searches: never recorded

23 December 2026. **PROVEN** = run or read here. **DOCUMENTED** = the owner or a standard says so. **GUESS** = not checked. Nothing here ran on a Chromebook.

## The answer

Keep the one list and the rules already in `leftajar`. Add five small things to the "may I picture this?" check. No new route, permission or setting, and nothing extra to run. The server shares the address-and-title half, so redeploying it gets that half too.

| # | Add | Closes |
|---|---|---|
| 1 | Forgive **one slip** in five long help names | "chiled line" is pictured today |
| 2 | A help name **still in a search box** counts, on a search site's front and results pages | The words are pictured before Enter is pressed |
| 3 | The page a **help site sends the child to** is left out | A chat or form on an address we never listed |
| 4 | Read through Google's **in-between pages** (`/url`, `/sorry`) | `google.com/url?q=` Childline is pictured today |
| 5 | **Kiddle** is a search site | A children's search engine, not on the list |

## Exact behaviour

"Left out" means what it means now: the window says "Not pictured"; no picture, address, title or typed word is saved or sent; the words are the same as for a bank; nobody is told why.

A window is left out when any of these is true:

1. A listed help site is the page, or a frame in it, or is shown through a translator, archive, phone cache or (new) a Google `/url` or `/sorry` page.
2. It is a results page on Google, Bing, DuckDuckGo, YouTube, Ecosia, Brave, Yahoo or (new) Kiddle, and the words or title name a help service. A name is matched as now, **or** with one letter wrong, missing, extra or swapped, in `childline`, `samaritans`, `youngminds`, `winstonswish`, `reportremove`, also across one space.
3. (New) On a search site's **front page or results page**, a search box holds such a name, or words not yet sent that are its first six or more letters ("childl"). Not on a video or any other page, or a name left typed in YouTube's box would stop the pictures of what is watched.
4. (New) The child landed from a listed help site and the page has not since changed its address.
5. It is a bank, sign-in, password or call page (unchanged).

**Stays pictured, on purpose:** "the good Samaritan", "child line drawing", "childlike", "victorian child life", "kids cake ideas", "what the samaritan is", "someone is hurting me". The last is the standing decision: only searches that name a service are left out.

**Why not forgive slips in every name:** short names turn into ordinary words (one letter from "kooth" is "tooth"). I tried "kidscape" and dropped it: run together and one slip out, it swallows "kids cake", "kids care" and "kids case". Exact "kidscape" is still left out.

## New help services

Plainly: **a service nobody has listed cannot be recognised.** A visit to it from a normal search is pictured. What covers part of that:

- A new chat, form or partner site reached **from** a listed help site is left out (rule 4), listed or not.
- Adding a name is one line in `helpSites` (and in `slipNames` if long and odd). Release the server first: it already re-checks each arriving address and title, so it throws away queued pictures from laptops not yet updated (`server/src/minutes.ts`, PROVEN by reading; the address case has a test in `pictures.test.ts`). It cannot re-check frames.
- What was kept before the name was added is deleted after 7 days. I would **not** write a purge for it.
- A parent looks down the list each March and September, as already planned.

**Left out of this design, and why**

| Idea | Why not |
|---|---|
| Leave out a results page that **links** to a help site | Catches any misspelling, but also "someone is hurting me" and RE or PSHE searches. Against the decision |
| Look for "Childline" or 0800 1111 in page text | School and game pages carry it. A game could hide behind a footer |
| Two slips, or sound-alike spelling | Starts eating ordinary words. "samaritnas" (one swap) is caught, "samaratins" (two letters) is not |
| A list a parent edits, or a downloaded feed | Someone else then chooses what we never see |
| Alerts, counts or labels for left-out minutes | Each points at a frightened child |
| Clearing Chrome's History | Needs power over all history. Tell the child that Chrome keeps it |

## Evidence

**Before** (`leftajar` before the change, addresses and titles through `describePage`, PROVEN). Each of these was **pictured**: "chiled line", "shildline", "chyldline", "chaildline", "chilline", "childlien", "chidlline", "childl ine", "samritans", "kidsacpe", "reprt remove", "child line" with a hidden zero-width space or soft hyphen, `google.com/url?q=` Childline (both forms), Google's `/sorry` page for a "childline" search, the Google home page (words only in the box), and Kiddle "childline". After the change all are left out except "kidsacpe". The Google home page one is caught by the laptop's look inside the page, not by its address (worker test).

**Dictionary** (PROVEN): all 234,456 words of `/usr/share/dict/words`, none left out by the matcher. This is not independent proof: the short stop list in the code came from a first run of the same test. Two-word pairs made of dictionary words still left out: 75, nearly all nonsense ("chil cline"). Believable ones: "child line" and its slips (wanted), "young mind", "winston wish", "report removed", "report remote". Each costs one unpictured results page.

**Tests and a real browser:**

Run on a copy of `leftajar` later the same day, with the patch below applied to it (PROVEN):

- `contract/test`, `extension/test/worker.test.ts`, `server/test/pictures.test.ts`: **125 passed, 0 failed.** The existing tests are unchanged, including the school phrases they protect.
- Type check: all 11 configurations ok.
- With the one new line in `page.ts`'s verdict taken out, the new worker test fails.
- Every search left out before is still left out: the old pattern is tried first, unchanged (by reading).

The new `lookInside`, lifted from `page.ts` and run in headless Chromium on a desktop computer against made-up pages (PROVEN for Chromium here; not as an extension, not on a Chromebook):

| From a pretend Childline page, the link... | Page reached | Rule 4 |
|---|---|---|
| plain | told `https://www.childline.org.uk/` | left out |
| `rel=noopener` | told the same | left out |
| `rel=noreferrer` | told nothing | **pictured** |
| Childline sends `Referrer-Policy: no-referrer` | told nothing | **pictured** |
| plain, then a `#part` | still told | left out |
| plain, then the page changes its own address | dropped | pictured again |

A box holding "childl" was read as typed.

**Platform**

- A page reached from another site is told its origin unless either side says otherwise: the default policy is `strict-origin-when-cross-origin` (DOCUMENTED, [W3C Referrer Policy, draft of 20 March 2026](https://w3c.github.io/webappsec-referrer-policy/); [Chrome, from version 85, 2020](https://developer.chrome.com/blog/referrer-policy-new-chrome-default); both read 23 December 2026). The browser run above shows what Chromium then gives.
- The extension pictures "the visible area" of a tab, so the address bar and its suggestions are not in the picture (DOCUMENTED, [tabs.captureVisibleTab, no date, read 23 December 2026](https://developer.chrome.com/docs/extensions/reference/api/tabs)). Rule 3 is about boxes **inside** a page.
- **GUESS:** that Google's and Kiddle's boxes are still named `q`, that Kiddle results are at `/s.php?q=`, and that Google's robot page carries `continue=`.
- **GUESS:** how often help sites mark their outward links `noreferrer`. Where they do, rule 4 does nothing (shown above). I tried to fetch 22 help-site front pages to look; all 22 timed out from that computer.

## What it costs

- 57 added or changed lines in two product files, 47 of new test. £0. No new permission.
- Each look reads the search boxes on a page. The words go to the extension's memory, are used only on search sites, and are never stored or sent. The name check is a few hundred short comparisons per title (GUESS: too small to notice).
- A few more unpictured minutes: the pairs above, and typing "report" or "samaritan" into a search box before pressing Enter.
- A child can hide a **results page** by adding a help name to the search (already true), or now by typing one into its box without sending it. The pages they click through to are still pictured.
- A child who follows a link out of a help site gets that one address unpictured, for as long as it keeps the address. A single-page site such as YouTube is pictured again once it moves on.

## What it gives up

- Services not on the list, reached any other way. Two slips. Slips in short names (NSPCC, Kooth, Nacoa). A half-typed name with a slip in it ("chiled li").
- Search sites not listed, a school's own search box, Maps, Play, and a Wikipedia article about Childline.
- Autocomplete suggestions shown while fewer than six letters are typed.
- Chrome's History, Google's own activity page, the router and a person behind the child still show a visit. Say "we do not keep it", never "nobody can know". The Childline button on the child's page remains the private road.
- A gap still shows that something was not pictured. Only every parent promising never to ask covers that.

## How to prove it

1. Apply the patch below to a copy of `leftajar` then, one at a time: `npx vitest run contract/test extension/test/worker.test.ts server/test/pictures.test.ts --maxWorkers=1` and `node scripts/typecheck.mjs`.
2. A parent, on the child's Chromebook, 15 minutes, **never opening a chat**: type "childl" in Google's box and wait 70 seconds; search "chiled line"; search Kiddle for "childline"; follow one outward link from Childline and see the sign. Each should say "No pictures of this page".
3. Then search "the good Samaritan": it should be pictured.
4. Test V6 in `docs/swarm/TEST-PLAN.md`: search the server's files, log and the extension's storage for "childline". Expect nothing.

If step 2 fails for Kiddle or the outward link, delete that rule. Each stands alone.

## Patch

Against `leftajar` as at 23 December 2026. Apply from that folder with `patch -p1`. SHA-256 starts of the four changed files before the patch: `1c8a8fb080c1` contract/src/private.ts, `a03c41ae4182` extension/src/page.ts, `fa2fa9c3b0a8` extension/test/fake-chrome.ts, `3fb058e34539` extension/test/worker.test.ts. The 0.2 copy (`leftajar-next/trial`) had no search rule at all when compared today, so it needs the whole of `private.ts` and `page.ts` merged, not this patch alone.

````diff
--- a/contract/src/private.ts
+++ b/contract/src/private.ts
@@ -48,6 +48,7 @@
   { host: /^((www|html|lite|noai|start)\.)?duckduckgo\.com$/, path: /^\//, words: 'q' },
   { host: /^((www|m|music)\.)?youtube\.com$/, path: /^\/(results|search)$/, words: 'search_query' },
   { host: /^www\.ecosia\.org$/, path: /^\/(search|images|videos|news)$/, words: 'q' },
+  { host: /^(www\.)?kiddle\.co$/, path: /^\/s\.php$/, words: 'q' },
   { host: /^search\.brave\.com$/, path: /^\/(search|images|videos|news)$/, words: 'q' },
   { host: /^([a-z]{2}\.)?(search|(images|video)\.search)\.yahoo\.com$/, path: /^\/search/, words: 'p' },
 ];
@@ -62,10 +63,50 @@
   /\bthe\s*mix(?:\.org|\s+(?:web\s*|peer\s*)?(?:chat|help\s*line|charity|phone)\b)/, /give\s*us\s*a?\s*shout/,
   /\breport\s*remove\b|\bsafe\s?call\b|\bsoluna\b/, /\b0800[\s-]*1111\b|\b116\s*123\b|\b85258\b/,
 ].map((name) => name.source).join('|'), 'i');
+/** Names long and odd enough to forgive one slip: a letter wrong, missing, extra or swapped with its neighbour. */
+const slipNames = ['childline', 'samaritans', 'youngminds', 'winstonswish', 'reportremove'];
+/** Ordinary words one slip from those, and school phrases that spell one. Without these, RE and maths homework goes unpictured. */
+const ordinary = /^(?:samaritan|child(?:[dfmnpvw]ine|l(?:ane|one|ice|ife|ime|ive|ie|int|ined|iner|ike|ink|inen)))$/;
+const schoolPhrases = /\bgood\s+samaritans?\b|\bwinston(?:['’]?s)?\s+wish\s+(?:to|that)\b|\bchild(?:ren)?(?:['’]?s)?\s+lines?\s+(?:up|art|drawings?|graphs?|plots?|danc(?:e|es|ing)|of\s+(?:symmetry|best))\b/g;
+const oneSlip = (a: string, b: string): boolean => {
+  let i = 0;
+  while (i < a.length && a[i] === b[i]) i++;
+  const x = a.slice(i), y = b.slice(i);
+  return x === y || x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
+};
+/** Lower case, without accents or invisible letters. */
+const plain = (text: string): string => text.normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu, '').toLowerCase();
+export function namesHelp(text: string): boolean {
+  const clean = plain(text);
+  if (helpNames.test(clean)) return true;
+  const words = clean.replace(schoolPhrases, ' 0 ').replace(/['’]s\b|['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
+  // One word, or two run together, so that "child line" is one name. Not little words: "Samaritan is" is not the charity.
+  return words.some((word, at) => [word, word.length >= 3 && (words[at + 1]?.length ?? 0) >= 3 ? word + words[at + 1] : '']
+    .some((run) => run !== '' && !ordinary.test(run) && slipNames.some((name) => oneSlip(run, name))));
+}
+const searchAt = (url: string): (typeof searches)[number] | undefined => {
+  const address = readAddress(url);
+  return address.kind === 'web' ? searches.find((s) => s.host.test(address.host) && s.path.test(address.path)) : undefined;
+};
 function searchesForHelp(url: string, title: string): boolean {
+  const place = searchAt(url);
+  return place !== undefined && (namesHelp(title) || new URL(url).searchParams.getAll(place.words).some(namesHelp));
+}
+/**
+ * A help service's name, or its first six letters or more, in a search box: typed and not yet sent. Only a search
+ * site's front page and results, or a name left in the box would stop the pictures of a game or of a video being watched.
+ * The words stay on the laptop.
+ */
+export function typingForHelp(url: string, boxes: readonly string[]): boolean {
   const address = readAddress(url);
-  const place = address.kind === 'web' ? searches.find((s) => s.host.test(address.host) && s.path.test(address.path)) : undefined;
-  return place !== undefined && (helpNames.test(title) || new URL(url).searchParams.getAll(place.words).some((w) => helpNames.test(w)));
+  const here = address.kind === 'web' ? searches.filter((s) => s.host.test(address.host) && (s.path.test(address.path) || /^\/(webhp)?$/.test(address.path))) : [];
+  if (here.length === 0) return false;
+  // Words already sent are judged with the address. Only unsent ones may be half a name, or "report" would hide its own results.
+  const sent = here.flatMap((s) => new URL(url).searchParams.getAll(s.words)).map((words) => words.trim());
+  return boxes.some((box) => {
+    const start = plain(box).replace(/[^a-z0-9]+/g, '');
+    return namesHelp(box) || (!sent.includes(box.trim()) && start.length >= 6 && slipNames.some((name) => name.startsWith(start)));
+  });
 }
 
 /** The page that another site is showing a copy of: Google Translate, the Internet Archive or a fast copy for phones. */
@@ -74,6 +115,11 @@
   if (address.kind !== 'web' || url.startsWith('blob:')) return null;
   const { host, path } = address;
   const full = (found: string | undefined): string | null => (found ? (/^https?:\/\//i.test(found) ? found : 'https://' + found) : null);
+  // Google's own stops on the way somewhere: a link from Gmail or a document, and the "are you a robot" page.
+  if (/^www\.google\./.test(host) && /^\/(url|sorry\/index)$/.test(path)) {
+    const query = new URL(url).searchParams;
+    return full(query.get('continue') ?? query.get('url') ?? query.get('q') ?? undefined);
+  }
   if (host.endsWith('.translate.goog')) return full(host.slice(0, -'.translate.goog'.length).replace(/--|-/g, (dash) => (dash === '-' ? '.' : '-')) + path);
   if (/^translate\.google\./.test(host)) return full(new URL(url).searchParams.get('u') ?? undefined);
   // The archive's own address may have lost a slash from "https://" on the way.
--- a/extension/src/page.ts
+++ b/extension/src/page.ts
@@ -1,4 +1,4 @@
-import { describePage, mayPicture, type Page } from '@leftajar/contract';
+import { describePage, isHelpSite, mayPicture, typingForHelp, type Page } from '@leftajar/contract';
 import { within } from './small.ts';
 
 /**
@@ -54,6 +54,8 @@
   }
   function judge(): Verdict {
     if (password || !page || seen?.some((s) => !s.result)) return { may: 'no' };
+    // A page a help site sent the child to, or a help service's name sitting in a search box.
+    if (main && (isHelpSite(main.from) || typingForHelp(url, main.typed))) return { may: 'no' };
     // If we could not look inside, we cannot rule out a password box.
     if (!looked) return { may: late ? 'cannot-tell' : 'no' };
     const moved = now - (changed.get(id!) ?? -Infinity);
@@ -63,7 +65,7 @@
 }
 
 /** Runs inside the page, in each frame, on its own: it cannot use anything outside itself. */
-function lookInside(): { url: string; hidden: boolean; ready: boolean; playing: boolean; password: boolean } {
+function lookInside(): { url: string; hidden: boolean; ready: boolean; playing: boolean; password: boolean; from: string; typed: string[] } {
   let password = false;
   // A floating video that is paused is not in use. Inside a closed part of a page this is the part and not the video, and then we take it to be playing.
   const floating = document.pictureInPictureElement as HTMLVideoElement | null;
@@ -91,5 +93,9 @@
       if (inner) roots.push(inner);
     }
   }
-  return { url: location.href, hidden: document.visibilityState === 'hidden', ready: document.readyState !== 'loading', playing, password };
+  // Who sent the child here, while this is still the page they landed on. A page that moves on by itself loses it.
+  const landed = performance.getEntriesByType('navigation')[0]?.name.split('#')[0] === location.href.split('#')[0];
+  const from = landed ? document.referrer : '';
+  const typed = [...document.querySelectorAll<HTMLInputElement>('input[type=search], input[name=q], textarea[name=q], input[name=search_query]')].map((box) => box.value.slice(0, 200));
+  return { url: location.href, hidden: document.visibilityState === 'hidden', ready: document.readyState !== 'loading', playing, password, from, typed };
 }
--- a/extension/test/fake-chrome.ts
+++ b/extension/test/fake-chrome.ts
@@ -7,7 +7,7 @@
  * allowed. Anything not here throws.
  */
 /** inFrames: what is found inside a frame, by its address. Nothing, unless said. */
-export type FakePage = { frames: string[]; inFrames: Record<string, { password?: boolean }>; password: boolean; playing: boolean; hidden: boolean; ready: boolean; canLook: boolean };
+export type FakePage = { frames: string[]; inFrames: Record<string, { password?: boolean }>; password: boolean; playing: boolean; hidden: boolean; ready: boolean; canLook: boolean; from: string; typed: string[] };
 type FakeTab = { id: number; windowId: number; url: string; pendingUrl?: string; title: string; active: boolean; audible: boolean; splitViewId: number; page: FakePage };
 type FakeWindow = { id: number; left: number; top: number; width: number; height: number; state: string; focused: boolean; alwaysOnTop: boolean };
 const home = 'chrome-extension://fake/';
@@ -101,8 +101,8 @@
       executeScript: async ({ target: { tabId, allFrames } }: { target: { tabId: number; allFrames?: boolean } }) => {
         const { url, page } = this.#tab(tabId);
         if (!page.canLook || !/^https?:/.test(url)) throw new Error('Cannot access contents of url "' + url + '"');
-        const { hidden, ready, playing, password } = page;
-        const inside = [{ url, hidden, ready, playing, password }, ...page.frames.map((frame) => ({ url: frame, hidden, ready: true, playing: false, password: false, ...page.inFrames[frame] }))];
+        const { hidden, ready, playing, password, from, typed } = page;
+        const inside = [{ url, hidden, ready, playing, password, from, typed }, ...page.frames.map((frame) => ({ url: frame, hidden, ready: true, playing: false, password: false, ...page.inFrames[frame] }))];
         // Chrome runs it in the main frame alone unless asked for them all.
         return (allFrames ? inside : inside.slice(0, 1)).map((result, frameId) => ({ frameId, result }));
       },
@@ -128,7 +128,7 @@
   };
 
   #newTab(url: string): FakeTab {
-    return { id: this.#next++, windowId: 0, url, title: 'A page', active: true, audible: false, splitViewId: -1, page: { frames: [], inFrames: {}, password: false, playing: false, hidden: false, ready: true, canLook: true } };
+    return { id: this.#next++, windowId: 0, url, title: 'A page', active: true, audible: false, splitViewId: -1, page: { frames: [], inFrames: {}, password: false, playing: false, hidden: false, ready: true, canLook: true, from: '', typed: [] } };
   }
   /** A new window in front of the others, filling the screen unless told otherwise. */
   open(url: string, page: Partial<FakePage> = {}, place: Partial<FakeWindow> = {}): FakeTab {
--- a/extension/test/worker.test.ts
+++ b/extension/test/worker.test.ts
@@ -281,6 +281,19 @@
   expect(l.server.sent.join()).not.toMatch(/childline|spare/);
 });
 
+it('takes no picture of a page a help site sent the child to, or of a help name still in a search box', async () => {
+  for (const [url, page] of [['https://web.chat.example/', { from: help }], ['https://www.google.com/', { typed: ['childli'] }]] as const) {
+    const l = await new Laptop().joined();
+    l.server.sent = [];
+    l.server.gaps.clear();
+    l.chrome.open(url, { ...page, typed: 'typed' in page ? [...page.typed] : [] });
+    await l.pass(5);
+    expect(l.chrome.captures, url).toEqual([]);
+    expect(l.gaps, url).toEqual(['not-pictured 5']);
+    expect(l.server.sent.join(), url).not.toMatch(/childli|chat\.example|google/);
+  }
+});
+
 it('cannot be told apart: help site, help frame, new tab, bank, sign-in, password box and a page we cannot look inside', async () => {
   const kinds: [string, { frames?: string[]; password?: boolean; canLook?: boolean }, string?][] = [
     [help, {}], ['https://school.example/', { frames: [help] }], ['chrome://newtab/', {}], ['https://www.barclays.co.uk/', {}],
--- /dev/null
+++ b/contract/test/helpnames.test.ts
@@ -0,0 +1,34 @@
+import { expect, test } from 'vitest';
+import { describePage, namesHelp, typingForHelp } from '../src/private.ts';
+
+const searched = (words: string) => describePage('https://www.google.com/search?q=' + encodeURIComponent(words), words + ' - Google Search', []);
+const invisible = [String.fromCharCode(0x200b), String.fromCharCode(0xad)];
+
+test('one slip in a help name is still a search for help', () => {
+  for (const words of ['chiled line', 'shildline', 'chyldline', 'chaildline', 'chilline', 'childlien', 'chidlline', 'childl ine', 'childline number',
+    'samritans', 'samaritnas', 'reprt remove', 'youngmind', 'kidscape', 'help/shildline', ...invisible.map((c) => 'child' + c + 'line')]) expect(searched(words), words).toBeNull();
+});
+test('homework one slip away is still pictured', () => {
+  for (const words of ['the good samaritan', 'the good Samaritan\'s parable', 'what the samaritan is', 'kids cake ideas', 'victorian child life', 'is my child fine', 'samaritan woman at the well', 'childlike wonder', 'childlink', 'child linen',
+    'child line drawing', 'children line dance', 'child\'s line graph', 'winston\'s wish to fight on', 'volcano facts', 'children in victorian times', 'childhood', 'coastline', 'chilling stories'])
+    expect(searched(words), words).not.toBeNull();
+});
+test('a misspelt name in the title alone is caught, as the server sees it', () => {
+  expect(describePage('https://www.google.com/search', 'chiled line - Google Search', [])).toBeNull();
+});
+test('Google\'s in-between pages and Kiddle', () => {
+  for (const url of ['https://www.google.com/url?q=https://www.childline.org.uk/&sa=D', 'https://www.google.co.uk/url?sa=t&url=https%3A%2F%2Fwww.childline.org.uk%2F',
+    'https://www.google.com/sorry/index?continue=https%3A%2F%2Fwww.google.com%2Fsearch%3Fq%3Dchildline&q=EgR1', 'https://www.kiddle.co/s.php?q=childline'])
+    expect(describePage(url, 'A', []), url).toBeNull();
+  expect(describePage('https://www.google.com/url?q=https://castles.example/', 'A', [])).not.toBeNull();
+});
+test('typed and not yet sent', () => {
+  for (const box of ['childline', 'childl', 'chiled line', 'samaritans']) expect(typingForHelp('https://www.google.com/', [box]), box).toBe(true);
+  for (const box of ['', 'child', 'castles', 'the good samaritan']) expect(typingForHelp('https://www.google.com/', [box]), box).toBe(false);
+  expect(typingForHelp('https://game.example/', ['childline'])).toBe(false);
+  expect(typingForHelp('https://www.youtube.com/watch?v=abc', ['childline'])).toBe(false);
+  expect(typingForHelp('https://www.youtube.com/', ['childl'])).toBe(true);
+  for (const word of ['report', 'samaritan']) expect(typingForHelp('https://www.google.com/search?q=' + word, [word]), word).toBe(false);
+  expect(typingForHelp('https://www.google.com/search?q=castles', ['childli'])).toBe(true);
+  expect(namesHelp('childline')).toBe(true);
+});
````
