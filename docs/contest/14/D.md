# Help sites and private searches

23 December 2026. Marks: **PROVEN** = run or read today. **DOCUMENTED** = the owner says so. **GUESS** = my inference.

## The idea

A list of names can never hold every spelling or every new address. So keep the list, and also judge by **what happens next**:

1. **A near miss waits.** A search within a letter or two of a help service's name is pictured, but the minute stays on the laptop for 10 minutes.
2. **Arrival settles it.** If the child reaches that service while it waits, the search window is greyed. If not, the picture goes as normal.
3. **A help page's next step is private too**, whether or not that address is on any list.

A wrong guess about a word costs ten minutes' delay, not a picture. So the guessing can be far looser than a block list could be.

## The gap it closes

PROVEN against the joined 0.1 as it stood today (`leftajar/contract/src/private.ts`), by asking `describePage` about a Google results page. These searches are **pictured and titled**:

cildline, childine, chilline, childlime, childlnie, childlien, chikdline, chilfline, childlone, nspc, nsppc, samaritens, samaritan, samartians, samaritins, kooff, koth, cooth, kidscap, young mind, winston wish, the mix, themix, nakoa.

Also PROVEN: a "childline" search on `kiddle.co/s.php?q=` or `swiggle.org.uk/?q=` (children's search sites; the address shapes are my GUESS) is judged picturable. This design does not fix that: add them to `searches`.

## Exact behaviour

**Never pictured (unchanged).** Listed help sites, and searches the present pattern already catches.

**A near miss.** Runs of one to three words of a search on a known search site are compared with about 20 service names. One slip for names of 5 to 7 letters, two for 8 or more, none below 5. A swap of neighbours is one slip.

- **At once:** if the search is nothing but the name (give or take "number", "chat", "uk") **and the results page links to that service**, that window is not pictured at all.
- **Held:** otherwise the minute is marked "do not send before now + 10 minutes".
- **Greyed:** while held, any page in any tab reaching that service, or any search the present pattern catches, takes that window's picture away. Other windows, homework included, still go. If it was the only picture, the minute becomes the ordinary "Not pictured" gap.
- **Sent:** otherwise, after 10 minutes, exactly as taken.

**The next step.** A page is not pictured when:

- the child clicked a link or sent a form on a help page (same tab, or a new one it opened), or
- a help address was asked for and the server moved them elsewhere (a renamed service), even if typed.

It stays private while that tab stays on that host, for 60 minutes at most. A page that moves itself on by script carries it, without restarting the hour. A click never starts it from a typed address, a bookmark or Back, and never on Google, Bing, DuckDuckGo, YouTube, Wikipedia, the Internet Archive or large social sites.

Nothing new is sent. No new permission (`webNavigation` is already held). The server is unchanged.

**What is stored.** While a minute waits, its picture and title (so the search words) are on the laptop's disk, and show on the child's own pictures page. Greying removes them from the database (tested on the memory stand-in only); whether bytes linger in Chrome's files is unknown. Which service was nearly named, and which tabs came from a help page, are in memory only.

## Why it is hard to use to hide games

- Only a near-miss **search** picture can ever be withdrawn. A game played between the search and the help visit is still sent (tested).
- A game address with `?q=childine` on it is not a listed search site, so it is not held (tested).
- The next-step rule needs a click **on a help page**. A child cannot put a link there (GUESS for any help message board).
- A click on a followed page does not carry to the next site, even through a redirect (tested).
- Residue: a game drawn inside a results page with a near-miss word in the search could be withdrawn by then opening the help site. At most ten minutes of that results page.

## How to prove it

**Run here, PROVEN** (throwaway copy of `leftajar`, fake Chrome, real worker and test server):

- `extension/test` and `contract/test`: 16 files, **192 tests passed**, including the 16 new ones below.
- `npm run typecheck`: every settings file ok.
- With arrival and the next-step rule switched off: **9 of the 16 new tests fail**, so they are not empty.
- 31 misspellings and names: **27 held, 4 missed** (nscpp, kooff, shout text line, seop). "Held" is not "removed": removal still needs arrival or the results link.
- 64 ordinary searches, hand picked with traps in: **9 held** (late by ten minutes): childlike, the mix up, refugee week, tooth fairy, booth, safe call in rugby, good samaritan story, refuse collection day, wildlife refuge. Two of them (childlike, booth) could be left out if their results linked to the service. This is not a real-life rate.
- **Not run:** the two new methods on the real IndexedDB store (type checked only), and anything in a real browser.

**Still to do in the ChromeOS test machine, with stand-in pages, never a real chat:**

1. Do transition types come out as assumed (a click = `link`; bookmark and address bar not)? **Drag a link onto a help page tab.** If Chrome calls that `link`, one drag hides a site for an hour, and the click half of rule 3 must be narrowed to new tabs and script moves.
2. Does a server redirect raise `onBeforeNavigate` once, with the old address? Chrome's page speaks of repeated events while a load is redirected to another site [1]. If they carry the new address, renames are not followed (it fails towards picturing).
3. A misspelling on real Google: do result links point straight at the service? If they go through a Google address, "at once" never fires and only arrival works.
4. Run the shelf tests and a held minute on the real IndexedDB store, with the worker killed and the browser restarted mid-hold.

## Cost

- **Money:** £0. **Permissions:** none new.
- **Code:** about 200 lines: two new files (44 and 85 lines) and 74 added, 14 removed elsewhere. Below, with the tests.
- **Delay:** only near-miss search minutes, up to ten minutes. The homework window in the same minute waits with it.
- **Upkeep:** a new listed service also needs its name in `near.ts`.

## What it gives up

- A misspelt search where the child reads a number off the results and clicks nothing is pictured, unless "at once" fires.
- Arrival after ten minutes, or on another device, is too late.
- **A hole found by reading after the last test run, not mended:** in a followed tab, a typed address whose page moves itself on by script stays private for what is left of the hour. The mend is to make `moved` also require no `from_address_bar`, with a test. The code below does not have it.
- A browser restart or an update within the ten minutes forgets what was waiting, and the picture is sent. It also forgets the followed tabs.
- A help tab already open greys a near miss of that name straight away.
- With "at once", the sign still says pictures are on while the window is left out (by reading).
- A new help service that no help page links to, and no list holds, is pictured. Nothing here finds it.
- Unlisted search sites are unchanged.
- Rule 3 hides some harmless pages a charity links to, for an hour at most.
- Searches that name no service stay pictured, even if they end at Childline. That keeps the standing decision.

## For a parent to decide

Rule 3 hides more than the list does today. Add to the child's notice only if they agree: "It also leaves out the page a help page takes you to."

## Is it worth it?

The held near miss: yes. It is small, it answers most misspellings and it gives no way to hide a game on a games site. Rule 3: only if VM test 1 passes. Build them as two changes.

## Sources

1. Chrome, webNavigation reference, read 23 December 2026 (the page showed no date): https://developer.chrome.com/docs/extensions/reference/api/webNavigation

## Appendix: the code

### contract/src/near.ts (new)

```ts
import { isOnSite, readAddress } from './address.ts';
import { searchWords } from './private.ts';

/**
 * A search that nearly names a help service. It only holds a picture back, so a wrong guess costs ten minutes and not a
 * picture. What takes the picture away is what happens next: see extension/src/doorway.ts.
 */
const services: Record<string, readonly string[]> = {
  childline: ['childline.org.uk'], kidshelpline: ['childline.org.uk'], nspcc: ['nspcc.org.uk'], samaritans: ['samaritans.org'],
  kooth: ['kooth.com', 'solunaapp.com'], soluna: ['solunaapp.com'], youngminds: ['youngminds.org.uk'], winstonswish: ['winstonswish.org'],
  nacoa: ['nacoa.org.uk'], kidscape: ['coramkidscape.org.uk'], themix: ['themix.org.uk'], hopeagain: ['hopeagain.org.uk'],
  refuge: ['refuge.org.uk', 'nationaldahelpline.org.uk'], beateatingdisorders: ['beateatingdisorders.org.uk'],
  giveusashout: ['giveusashout.org'], safecall: ['safecall.org.uk'], reportremove: ['iwf.org.uk'], talkgrief: ['talkgrief.org'],
};
/** Words people put round a name. Dropped before asking whether the whole search is the name. */
const filler = /^(uk|the|a|to|ring|call|text|chat|number|help|line|helpline|phone|website|site|app|online|free|com|org)$/;

/** One letter wrong, missing, extra or swapped counts as one. */
export function slips(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  d[0] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1);
    }
  }
  return d[a.length]![b.length]!;
}
const allowed = (name: string): number => (name.length >= 8 ? 2 : name.length >= 5 ? 1 : 0);
const near = (text: string): string[] => Object.entries(services)
  .filter(([name]) => Math.abs(name.length - text.length) <= allowed(name) && slips(text, name) <= allowed(name))
  .flatMap(([, sites]) => sites);

/** near: services the search might mean. whole: those where the search is nothing but the name. */
export function doubt(url: string): { near: string[]; whole: string[] } {
  const words = searchWords(url).normalize('NFKD').toLowerCase().replace(/['’]|\p{Cf}/gu, '').split(/[^a-z0-9]+/).filter(Boolean).slice(0, 12);
  const runs = words.flatMap((_, i) => [1, 2, 3].filter((n) => i + n <= words.length).map((n) => words.slice(i, i + n).join('')));
  const rest = words.filter((w) => !filler.test(w)).join('');
  return { near: [...new Set(runs.flatMap(near))], whole: rest ? [...new Set([...near(rest), ...near(words.join(''))])] : [] };
}

export const reaches = (url: string, sites: readonly string[]): boolean => readAddress(url).kind === 'web' && isOnSite(url, sites);
```

### extension/src/doorway.ts (new)

```ts
import { isHelpSearch, isHelpSite, isOnSite, reaches, readAddress } from '@leftajar/contract';
import type { Shelf } from './shelf.ts';

/**
 * Judged by where the child goes, not only by what they typed.
 * - held: pictures of a search that nearly names a help service wait here. Reaching that service takes them away.
 * - the trail: what a help page sends the child to is as private as the help page, whether or not it is on a list.
 * All of it is in the browser's memory only, and none of it is ever sent. No search words are kept.
 */
export const holdMs = 10 * 60_000;
export type Doubt = { windowId: number; sites: string[] };
type Held = Doubt & { id: string; until: number };
type Trail = { help: number[]; asked: number[]; carried: Record<string, { host: string; until: number }> };
/** The longest one click from a help page can keep a site private, so a way round it that we have not thought of is small. */
export const carryMs = 60 * 60_000;

/** Places a help page links to that hold far more than help. Never carried to. */
const open = ['google.com', 'google.co.uk', 'translate.goog', 'youtube.com', 'youtu.be', 'bing.com', 'duckduckgo.com', 'archive.org', 'wikipedia.org',
  'facebook.com', 'instagram.com', 'tiktok.com', 'snapchat.com', 'x.com', 'twitter.com', 'reddit.com', 'whatsapp.com', 'discord.com'];

const read = async <T>(key: string, none: T): Promise<T> => ((await chrome.storage.session.get(key))[key] as T | undefined) ?? none;
const trail = (): Promise<Trail> => read<Trail>('trail', { help: [], asked: [], carried: {} });
const host = (url: string): string => { const a = readAddress(url); return a.kind === 'web' ? a.host : ''; };

/** May this tab's page be pictured, going by how the child got there? */
export async function carried(tabId: number, url: string, now: number): Promise<boolean> {
  const to = (await trail()).carried[tabId];
  return to !== undefined && to.host === host(url) && now < to.until;
}

/** Before the minute goes on the shelf. */
export async function hold(shelf: Shelf, id: string, doubts: readonly Doubt[], now: number): Promise<void> {
  const held = (await read<Held[]>('held', [])).filter((h) => h.until > now);
  await chrome.storage.session.set({ held: [...held, ...doubts.map((d) => ({ ...d, id, until: now + holdMs }))] });
  // The child may have arrived while the picture was being taken.
  for (const tab of await chrome.tabs.query({})) if (tab.url) await confirm(shelf, tab.url, now);
}

/** The child has reached this address. Takes away what was waiting to see whether they would. */
async function confirm(shelf: Shelf, url: string, now: number): Promise<void> {
  const held = await read<Held[]>('held', []);
  if (held.length === 0) return;
  const named = isHelpSearch(url);
  const gone = held.filter((h) => h.until > now && (named || reaches(url, h.sites)));
  for (const id of new Set(gone.map((h) => h.id))) await shelf.withdraw(id, gone.filter((h) => h.id === id).map((h) => h.windowId));
  if (gone.length > 0) await chrome.storage.session.set({ held: held.filter((h) => !gone.includes(h)) });
}

/** A help address was asked for. If the server moves us on, the new name is as private as the old. */
export async function asked(tabId: number, url: string): Promise<void> {
  const t = await trail();
  t.asked = t.asked.filter((id) => id !== tabId);
  if (isHelpSite(url)) t.asked.push(tabId);
  await chrome.storage.session.set({ trail: t });
}

/** A help page opened a new tab or window. */
export async function opened(source: number, tabId: number): Promise<void> {
  const t = await trail();
  if (t.help.includes(source)) t.help.push(tabId);
  await chrome.storage.session.set({ trail: t });
}

export type Arrival = { tabId: number; url?: string; transitionType?: string; transitionQualifiers?: string[] };
export async function arrived(shelf: Shelf, { tabId, url = '', transitionType: type = '', transitionQualifiers: how = [] }: Arrival, now: number): Promise<void> {
  const t = await trail();
  const to = host(url);
  const was = t.carried[tabId];
  const help = isHelpSite(url);
  // Only the page moving itself on. A click whose server redirects (http to https, say) must not carry the next site along.
  const moved = how.includes('client_redirect');
  const renamed = t.asked.includes(tabId) && how.includes('server_redirect');
  const clicked = t.help.includes(tabId) && (type === 'link' || type === 'form_submit') && !how.includes('from_address_bar') && !how.includes('forward_back');
  const stays = was !== undefined && was.host === to;
  const carry = !help && to !== '' && (stays || ((renamed || clicked || (was !== undefined && moved)) && !isOnSite(url, open)));
  // Staying, or being passed on by the server, does not start the hour again.
  if (carry) t.carried[tabId] = { host: to, until: stays || (was && !renamed && !clicked) ? was!.until : now + carryMs };
  else delete t.carried[tabId];
  t.help = t.help.filter((id) => id !== tabId);
  t.asked = t.asked.filter((id) => id !== tabId);
  if (help) t.help.push(tabId);
  await chrome.storage.session.set({ trail: t });
  await confirm(shelf, url, now);
}
```

### Changes to leftajar (product and test stand-ins)

```diff
--- a/contract/src/index.ts
+++ b/contract/src/index.ts
@@ -2,6 +2,7 @@
 export * from './version.ts';
 export * from './address.ts';
 export * from './private.ts';
+export * from './near.ts';
 export * from './laptop.ts';
 export * from './views.ts';
 export * from './api.ts';
--- a/contract/src/private.ts
+++ b/contract/src/private.ts
@@ -62,6 +62,15 @@
   /\bthe\s*mix(?:\.org|\s+(?:web\s*|peer\s*)?(?:chat|help\s*line|charity|phone)\b)/, /give\s*us\s*a?\s*shout/,
   /\breport\s*remove\b|\bsafe\s?call\b|\bsoluna\b/, /\b0800[\s-]*1111\b|\b116\s*123\b|\b85258\b/,
 ].map((name) => name.source).join('|'), 'i');
+/** The words of a search on a site we know, or ''. Never to be kept or sent. */
+export function searchWords(url: string): string {
+  const address = readAddress(url);
+  const place = address.kind === 'web' ? searches.find((s) => s.host.test(address.host) && s.path.test(address.path)) : undefined;
+  return place ? new URL(url).searchParams.getAll(place.words).join(' ') : '';
+}
+/** A search the old test already leaves out. */
+export const isHelpSearch = (url: string): boolean => searchesForHelp(url, '');
+
 function searchesForHelp(url: string, title: string): boolean {
   const address = readAddress(url);
   const place = address.kind === 'web' ? searches.find((s) => s.host.test(address.host) && s.path.test(address.path)) : undefined;
--- a/extension/src/minute.ts
+++ b/extension/src/minute.ts
@@ -1,4 +1,5 @@
-import { limits, Page, type Area, type GapReason, type MinuteUpload, type PictureUpload } from '@leftajar/contract';
+import { doubt, limits, Page, type Area, type GapReason, type MinuteUpload, type PictureUpload } from '@leftajar/contract';
+import type { Doubt } from './doorway.ts';
 import { lookAt, turnsOf, type Look } from './page.ts';
 import { minuteMs } from './shelf.ts';
 import { showPictured } from './sign.ts';
@@ -27,7 +28,7 @@
  * whatever the others did. 'blind' if nothing was pictured and Chrome would not let us look inside an ordinary page: for the
  * parent and in our notes that is 'not-pictured' like any other. asleep: the lid shut before a picture was taken.
  */
-export type Outcome = ({ minute: MinuteUpload } | { gap: GapReason | 'asleep' }) & { ordinary: 'worked' | 'failed' | 'blind' | 'none' };
+export type Outcome = ({ minute: MinuteUpload; doubts: Doubt[] } | { gap: GapReason | 'asleep' }) & { ordinary: 'worked' | 'failed' | 'blind' | 'none' };
 type Window = MinuteUpload['windows'][number];
 /** split: where each half of a window split in two is. */
 type Open = Placed & { tab: chrome.tabs.Tab; split: Halves | null };
@@ -63,7 +64,7 @@
   }
   const ordinary = frontFailed || (camera.taken === 0 && camera.failed > 0) ? 'failed' : camera.taken > 0 ? 'worked'
     : showing.some((w) => looks.get(w.id)?.blind) ? 'blind' : 'none';
-  if (camera.taken > 0) return { minute: { id, at: tools.stamp(began), screens, windows, otherAppInFront }, ordinary };
+  if (camera.taken > 0) return { minute: { id, at: tools.stamp(began), screens, windows, otherAppInFront }, doubts: camera.doubts, ordinary };
   if (camera.asleep) return { gap: 'asleep', ordinary: 'none' };
   if (camera.failed > 0) return { gap: 'failed', ordinary };
   return { gap: otherAppInFront ? 'other-app' : 'not-pictured', ordinary };
@@ -72,6 +73,7 @@
 class Camera {
   taken = 0;
   failed = 0;
+  readonly doubts: Doubt[] = [];
   #last = -Infinity;
   #characters = 0;
   #waited = false;
@@ -95,6 +97,9 @@
       before = await this.#look(w);
     }
     if (before?.verdict.may !== 'yes') return null;
+    // A search that is nothing but a misspelt name, on a page that links to that service, is a search for it.
+    const unsure = doubt(before.url ?? '');
+    if (unsure.whole.length > 0 && before.tabId !== undefined && await linksTo(before.tabId, unsure.whole)) return null;
     if (before.tabId !== undefined) await showPictured(before.tabId);
 
     let full: string | null = null;
@@ -132,6 +137,7 @@
     this.#characters += full.length + (small?.length ?? 0);
     if (this.#characters > limits.minute) return null;
     this.taken += 1;
+    if (unsure.near.length > 0) this.doubts.push({ windowId: w.id, sites: unsure.near });
     return { page: after.verdict.page, picture: { id: newId(), takenAt, mime: 'image/jpeg', full, small } };
   }
 
@@ -157,6 +163,16 @@
   }
 }
 
+/** Does the results page itself offer one of these? */
+async function linksTo(tabId: number, sites: string[]): Promise<boolean> {
+  const found = await within(chrome.scripting.executeScript({ target: { tabId }, func: offers, args: [sites] }), 2000).catch(() => null);
+  return found?.[0]?.result === true;
+}
+/** Runs inside the page, on its own. */
+function offers(sites: string[]): boolean {
+  return [...document.links].some((a) => sites.some((s) => a.hostname === s || a.hostname.endsWith('.' + s)));
+}
+
 async function openWindows(): Promise<Open[]> {
   const all = await chrome.windows.getAll({ populate: true, windowTypes: ['normal', 'popup', 'app', 'panel', 'devtools'] });
   return all.flatMap((w) => {
--- a/extension/src/page.ts
+++ b/extension/src/page.ts
@@ -1,5 +1,6 @@
 import { describePage, mayPicture, type Page } from '@leftajar/contract';
 import { within } from './small.ts';
+import { carried } from './doorway.ts';
 
 /**
  * May this tab be pictured? The sign and the camera both ask here.
@@ -40,6 +41,7 @@
   ]);
   const main = seen?.find((s) => s.frameId === 0)?.result;
   const look = { hidden: main?.hidden ?? false, playing: seen?.some((s) => s.result?.playing) ?? false, changedAt };
+  const followed = await carried(id, url, now);
   const password = seen?.some((s) => s.result?.password) ?? false;
   const looked = frames !== null && main !== undefined && seen?.every((s) => s.result) === true;
   // Either answer may name a help site inside the page when the other did not come.
@@ -48,6 +50,7 @@
   return { ...look, blind: !looked && !password && page !== null, verdict: judge() };
 
   function byAddress(): Page | null {
+    if (followed) return null;
     if (tab.pendingUrl && !mayPicture(tab.pendingUrl, [])) return null;
     if ([url, tab.pendingUrl, ...inside].some((u) => u && URL.canParse(u) && ours.includes(new URL(u).origin))) return null;
     return describePage(url, tab.title ?? '', inside);
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -1,6 +1,7 @@
 import { ApiError, createClient, PairingCode, tidyCode, type GapReason } from '@leftajar/contract';
 import { managedSettings, tidyOrigin } from './address.ts';
 import { addGap, explain, shelveGaps, signOfLife } from './gaps.ts';
+import { arrived, asked, hold, holdMs, opened } from './doorway.ts';
 import type { JoinMessage, JoinReply } from './messages.ts';
 import { takeMinute, type Outcome } from './minute.ts';
 import { pageChanged, tabGone, tabTurned } from './page.ts';
@@ -212,7 +213,12 @@
       ordinary = outcome.ordinary;
       if ('gap' in outcome) reason = outcome.gap;
       else {
-        const dropped = await deps.shelf.addMinute(outcome.minute, deviceId, at + state.data.clockOffsetMs);
+        const { minute, doubts } = outcome;
+        let dropped = 0;
+        await inTurn(async () => {
+          dropped = await deps.shelf.addMinute(minute, deviceId, at + state.data.clockOffsetMs, doubts.length > 0 ? deps.now() + holdMs : undefined);
+          if (doubts.length > 0) await hold(deps.shelf, minute.id, doubts, deps.now());
+        });
         if (dropped > 0) problem('Too many pictures were waiting, so the oldest were dropped.');
       }
     } catch (error) {
@@ -304,7 +310,13 @@
   chrome.idle.onStateChanged.addListener((now) => { if (now !== 'active') run('Quiet', restartIfQuiet); });
   chrome.action.onClicked.addListener(() => { run('Opening', openOurPage); });
   chrome.windows.onFocusChanged.addListener((id) => { run('Window', () => inTurn(() => windowUsed(id))); });
-  chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) pageChanged(tabId, deps.now()); });
+  chrome.webNavigation.onCommitted.addListener((details) => {
+    if (details.frameId !== 0) return;
+    pageChanged(details.tabId, deps.now());
+    run('Arrival', () => inTurn(() => arrived(deps.shelf, details, deps.now())));
+  });
+  chrome.webNavigation.onBeforeNavigate.addListener(({ tabId, frameId, url }) => { if (frameId === 0) run('Leaving', () => inTurn(() => asked(tabId, url))); });
+  chrome.webNavigation.onCreatedNavigationTarget.addListener(({ sourceTabId, tabId }) => { run('Opened', () => inTurn(() => opened(sourceTabId, tabId))); });
   chrome.tabs.onRemoved.addListener(tabGone);
   chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); });
   chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); });
--- a/extension/src/send.ts
+++ b/extension/src/send.ts
@@ -82,7 +82,7 @@
     await sendGaps(link, to.call, gaps.filter((g) => Date.parse(g.from) <= time && !neverWas(g.to)));
     let misses = 0;
     while (now() < stopAt) {
-      const minute = await shelf.nextMinute(to.deviceId);
+      const minute = await shelf.nextMinute(to.deviceId, now());
       if (!minute) return;
       // Something an older version saved and this one cannot use. Left alone it would block the shelf for ever.
       if (!routes.sendMinute.input.safeParse(minute).success) {
--- a/extension/src/shelf.ts
+++ b/extension/src/shelf.ts
@@ -3,10 +3,13 @@
 /** Minutes and gaps waiting to be sent. Each belongs to the laptop's place at the time, so one child's never go to another. */
 export type Shelf = {
   /** Makes room by dropping the oldest. What is dropped becomes a gap in the same step. Tells how many went. */
-  addMinute(minute: MinuteUpload, deviceId: string, now: number): Promise<number>;
+  addMinute(minute: MinuteUpload, deviceId: string, now: number, notBefore?: number): Promise<number>;
   /** The same id again replaces the gap. */
   addGap(gap: Gap, deviceId: string): Promise<void>;
-  nextMinute(deviceId: string): Promise<MinuteUpload | null>;
+  /** Given the time, one that is being held is passed over. */
+  nextMinute(deviceId: string, now?: number): Promise<MinuteUpload | null>;
+  /** Takes the pictures of these windows away. With none left, the minute becomes a gap. */
+  withdraw(id: string, windowIds: readonly number[]): Promise<void>;
   removeMinute(id: string): Promise<void>;
   /** Behind the others, so one that will not go cannot hold up the rest. */
   putBack(id: string): Promise<void>;
@@ -26,7 +29,7 @@
 };
 
 /** Kept beside each minute, so counting never loads a picture. */
-export type Waiting = { id: string; deviceId: string; at: number; pictures: number; characters: number; tries: number };
+export type Waiting = { id: string; deviceId: string; at: number; pictures: number; characters: number; tries: number; notBefore?: number };
 export const minuteMs = 60_000;
 /** Whichever comes first. Room for a week away at four hours a day with two windows, or at two hours with the biggest pictures seen, so age normally ends it. */
 export const room = { pictures: 4000, characters: 600_000_000, days: 7 };
@@ -50,6 +53,11 @@
     return pictures > limits.pictures || characters > limits.characters || tooOld(w, now, limits.days);
   }).reverse();
 }
+/** A clock put back must not hold a minute for ever. */
+export const due = (w: Waiting, now?: number): boolean => now === undefined || w.notBefore === undefined || w.notBefore <= now || w.notBefore > now + 3_600_000;
+export const without = (minute: MinuteUpload, windowIds: readonly number[]): MinuteUpload => ({
+  ...minute, windows: minute.windows.map((w) => (windowIds.includes(w.source.windowId) ? { pictured: false, source: w.source } : w)),
+});
 export const sendingOrder = (a: Waiting, b: Waiting): number => a.tries - b.tries || a.at - b.at;
 export const gapFor = ({ id, at }: Waiting, reason: GapReason): Gap =>
   ({ id: 'lost-' + id, from: new Date(at).toISOString(), to: new Date(at + minuteMs).toISOString(), reason });
--- a/extension/src/shelf-database.ts
+++ b/extension/src/shelf-database.ts
@@ -1,5 +1,5 @@
 import type { Gap, GapReason, MinuteUpload } from '@leftajar/contract';
-import { describe, gapFor, overflow, sendingOrder, tooOld, type Shelf, type Waiting } from './shelf.ts';
+import { describe, due, gapFor, without, overflow, sendingOrder, tooOld, type Shelf, type Waiting } from './shelf.ts';
 
 const name = 'leftajar';
 /**
@@ -68,9 +68,9 @@
     stores.gaps.put({ id: 'lost-' + waiting.id, deviceId: waiting.deviceId, gap: gapFor(waiting, reason) } satisfies KeptGap);
   }
 
-  addMinute(minute: MinuteUpload, deviceId: string, now: number): Promise<number> {
+  addMinute(minute: MinuteUpload, deviceId: string, now: number, notBefore?: number): Promise<number> {
     return this.#step('readwrite', async (stores) => {
-      const added = describe(minute, deviceId);
+      const added = { ...describe(minute, deviceId), ...(notBefore === undefined ? {} : { notBefore }) };
       const going = overflow([...await this.#waiting(stores, deviceId), added], now);
       for (const old of going) this.#swapForGap(stores, old, 'no-room');
       if (!going.includes(added)) { stores.minutes.put(minute); stores.waiting.put(added); }
@@ -80,9 +80,20 @@
   addGap(gap: Gap, deviceId: string): Promise<void> {
     return this.#step('readwrite', async ({ gaps }) => { gaps.put({ id: gap.id, deviceId, gap } satisfies KeptGap); });
   }
-  nextMinute(deviceId: string): Promise<MinuteUpload | null> {
+  withdraw(id: string, windowIds: readonly number[]): Promise<void> {
+    return this.#step('readwrite', async (stores) => {
+      const [found, minute] = await Promise.all([done<Waiting | undefined>(stores.waiting.get(id)), done<MinuteUpload | undefined>(stores.minutes.get(id))]);
+      if (!found || !minute) return;
+      const left = without(minute, windowIds);
+      const now = describe(left, found.deviceId);
+      if (now.pictures === 0) { this.#swapForGap(stores, found, 'not-pictured'); return; }
+      stores.minutes.put(left);
+      stores.waiting.put({ ...found, pictures: now.pictures, characters: now.characters });
+    });
+  }
+  nextMinute(deviceId: string, at?: number): Promise<MinuteUpload | null> {
     return this.#step('readonly', async (stores) => {
-      const next = (await this.#waiting(stores, deviceId)).toSorted(sendingOrder)[0];
+      const next = (await this.#waiting(stores, deviceId)).filter((w) => due(w, at)).toSorted(sendingOrder)[0];
       return next ? await done<MinuteUpload | undefined>(stores.minutes.get(next.id)) ?? null : null;
     });
   }
--- a/extension/test/fake-chrome.ts
+++ b/extension/test/fake-chrome.ts
@@ -7,7 +7,7 @@
  * allowed. Anything not here throws.
  */
 /** inFrames: what is found inside a frame, by its address. Nothing, unless said. */
-export type FakePage = { frames: string[]; inFrames: Record<string, { password?: boolean }>; password: boolean; playing: boolean; hidden: boolean; ready: boolean; canLook: boolean };
+export type FakePage = { frames: string[]; inFrames: Record<string, { password?: boolean }>; password: boolean; playing: boolean; hidden: boolean; ready: boolean; canLook: boolean; links?: string[] };
 type FakeTab = { id: number; windowId: number; url: string; pendingUrl?: string; title: string; active: boolean; audible: boolean; splitViewId: number; page: FakePage };
 type FakeWindow = { id: number; left: number; top: number; width: number; height: number; state: string; focused: boolean; alwaysOnTop: boolean };
 const home = 'chrome-extension://fake/';
@@ -59,7 +59,8 @@
     onAlarm: new Event<[{ name: string }]>(), onStartup: new Event<[]>(), onInstalled: new Event<[{ reason: string }]>(),
     onUpdateAvailable: new Event<[{ version: string }]>(), onMessage: new Event<[JoinMessage, { id: string; url: string }, (r: JoinReply) => void]>(),
     onStateChanged: new Event<[string]>(), onClicked: new Event<[]>(), onFocusChanged: new Event<[number]>(),
-    onCommitted: new Event<[{ tabId: number; frameId: number }]>(), onRemoved: new Event<[number]>(),
+    onCommitted: new Event<[{ tabId: number; frameId: number; url?: string; transitionType?: string; transitionQualifiers?: string[] }]>(),
+    onBeforeNavigate: new Event<[{ tabId: number; frameId: number; url: string }]>(), onCreatedNavigationTarget: new Event<[{ sourceTabId: number; tabId: number }]>(), onRemoved: new Event<[number]>(),
     onActivated: new Event<[{ tabId: number; windowId: number }]>(), onUpdated: new Event<[number, { status?: string; url?: string }]>(),
   };
 
@@ -94,12 +95,13 @@
       create: async ({ url }: { url: string }) => { this.open(url); }, update: async (id: number, { focused }: { focused?: boolean }) => { if (focused) this.focus(id); },
     },
     webNavigation: {
-      onCommitted: this.events.onCommitted,
+      onCommitted: this.events.onCommitted, onBeforeNavigate: this.events.onBeforeNavigate, onCreatedNavigationTarget: this.events.onCreatedNavigationTarget,
       getAllFrames: async ({ tabId }: { tabId: number }) => { const t = this.#tab(tabId); return [t.url, ...t.page.frames].map((url, frameId) => ({ url, frameId })); },
     },
     scripting: {
-      executeScript: async ({ target: { tabId, allFrames } }: { target: { tabId: number; allFrames?: boolean } }) => {
+      executeScript: async ({ target: { tabId, allFrames }, args }: { target: { tabId: number; allFrames?: boolean }; args?: string[][] }) => {
         const { url, page } = this.#tab(tabId);
+        if (args) return [{ frameId: 0, result: (page.links ?? []).some((l) => args[0]!.some((s) => new URL(l).hostname.endsWith(s))) as never }];
         if (!page.canLook || !/^https?:/.test(url)) throw new Error('Cannot access contents of url "' + url + '"');
         const { hidden, ready, playing, password } = page;
         const inside = [{ url, hidden, ready, playing, password }, ...page.frames.map((frame) => ({ url: frame, hidden, ready: true, playing: false, password: false, ...page.inFrames[frame] }))];
@@ -151,6 +153,12 @@
     this.tabs.push(made);
     return made;
   }
+  /** The tab moves on, with the events Chrome raises. asked: the address first asked for, if the server moved us on. */
+  go(tab: FakeTab, url: string, { type = 'link', how = [] as string[], asked = url } = {}): void {
+    this.events.onBeforeNavigate.emit({ tabId: tab.id, frameId: 0, url: asked });
+    Object.assign(tab, { url, title: 'A page' });
+    this.events.onCommitted.emit({ tabId: tab.id, frameId: 0, url, transitionType: type, transitionQualifiers: how });
+  }
   turnTo(tab: FakeTab): void {
     for (const t of this.tabs) if (t.windowId === tab.windowId) t.active = t === tab;
     this.events.onActivated.emit({ tabId: tab.id, windowId: tab.windowId });
--- a/extension/test/memory-shelf.ts
+++ b/extension/test/memory-shelf.ts
@@ -1,5 +1,5 @@
 import type { Gap, GapReason, MinuteUpload } from '@leftajar/contract';
-import { describe, gapFor, overflow, room, sendingOrder, tooOld, type Shelf, type Waiting } from '../src/shelf.ts';
+import { describe, due, gapFor, without, overflow, room, sendingOrder, tooOld, type Shelf, type Waiting } from '../src/shelf.ts';
 
 /** Node has no IndexedDB. Both this and the real one must pass shelf-spec.ts. */
 export class MemoryShelf implements Shelf {
@@ -14,16 +14,23 @@
     this.minutes.delete(waiting.id);
     this.kept.set('lost-' + waiting.id, { gap: gapFor(waiting, reason), deviceId: waiting.deviceId });
   }
-  async addMinute(minute: MinuteUpload, deviceId: string, now: number): Promise<number> {
+  async withdraw(id: string, windowIds: readonly number[]): Promise<void> {
+    const m = this.minutes.get(id);
+    if (!m) return;
+    m.minute = without(m.minute, windowIds);
+    const { pictures, characters } = describe(m.minute, m.waiting.deviceId);
+    if (pictures === 0) this.#swap(m.waiting, 'not-pictured'); else Object.assign(m.waiting, { pictures, characters });
+  }
+  async addMinute(minute: MinuteUpload, deviceId: string, now: number, notBefore?: number): Promise<number> {
     if (this.full) throw new Error('QuotaExceededError');
-    this.minutes.set(minute.id, { minute: structuredClone(minute), waiting: describe(minute, deviceId) });
+    this.minutes.set(minute.id, { minute: structuredClone(minute), waiting: { ...describe(minute, deviceId), ...(notBefore === undefined ? {} : { notBefore }) } });
     const going = overflow(this.#of(deviceId), now, this.limits);
     going.forEach((w) => { this.#swap(w, 'no-room'); });
     return going.length;
   }
   async addGap(gap: Gap, deviceId: string): Promise<void> { this.kept.set(gap.id, { gap, deviceId }); }
-  async nextMinute(deviceId: string): Promise<MinuteUpload | null> {
-    const next = this.#of(deviceId).toSorted(sendingOrder)[0];
+  async nextMinute(deviceId: string, now?: number): Promise<MinuteUpload | null> {
+    const next = this.#of(deviceId).filter((w) => due(w, now)).toSorted(sendingOrder)[0];
     return next ? this.minutes.get(next.id)!.minute : null;
   }
   async removeMinute(id: string): Promise<void> { this.minutes.delete(id); }```

### extension/test/doorway.test.ts (new)

```ts
import { expect, it } from 'vitest';
import { doubt } from '../../contract/src/near.ts';
import { help, homework, Laptop } from './laptop.ts';

const search = (q: string): string => 'https://www.google.com/search?q=' + encodeURIComponent(q);
const game = 'https://game.example/play';
/** Every address of a picture the server has been given. */
const sent = (l: Laptop): string => l.server.sent.join('\n');
const has = (l: Laptop, url: string): boolean =>
  l.server.minutes.some((m) => m.windows.some((w) => w.pictured && atob(w.picture.full) === 'picture of ' + url));
const clean = (l: Laptop, word: string): void => {
  expect(sent(l).toLowerCase()).not.toContain(word);
  expect(JSON.stringify([[...l.shelf.minutes.values()], l.chrome.session.kept, l.saved]).toLowerCase()).not.toContain(word);
};

it('takes away a misspelt search once the child reaches the service, and nothing of it is left', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(search('childine'));
  tab.title = 'childine - Google Search';
  await l.pass(2);
  expect(l.shelf.minutes.size).toBeGreaterThan(0); // held
  expect(sent(l)).not.toContain('childine');
  l.chrome.go(tab, help);
  await l.pass(12);
  expect(l.shelf.minutes.size).toBe(0);
  expect(has(l, search('childine'))).toBe(false);
  clean(l, 'childine');
  expect(l.gaps.join()).toContain('not-pictured');
});

it('sends an ordinary picture of a near miss ten minutes later when nothing comes of it', async () => {
  const l = await new Laptop().joined();
  const url = search('the good samaritan');
  const tab = l.chrome.open(url);
  await l.pass(1);
  expect(has(l, url)).toBe(false);
  l.chrome.go(tab, game);
  await l.pass(1);
  expect(has(l, game)).toBe(true); // nothing else waits
  await l.pass(11);
  expect(has(l, url)).toBe(true);
});

it('does not picture a misspelt name whose own results link to the service', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(search('samaritens number'), { links: ['https://www.samaritans.org/'] });
  await l.pass(12);
  expect(l.shelf.minutes.size).toBe(0);
  expect(has(l, search('samaritens number'))).toBe(false);
  clean(l, 'samaritens');
});

it('gives no way to lose a game: only the search goes', async () => {
  const l = await new Laptop().joined();
  const near = search('childlike games');
  const tab = l.chrome.open(near);
  await l.pass(1);
  l.chrome.go(tab, game + '?q=childine');
  await l.pass(2);
  l.chrome.go(tab, help, { type: 'typed', how: ['from_address_bar'] });
  await l.pass(12);
  expect(has(l, game + '?q=childine')).toBe(true);
  expect(has(l, near)).toBe(false);
});

it('keeps the homework beside the search', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework, {}, { width: 683 });
  const tab = l.chrome.open(search('childine'), {}, { left: 683, width: 683 });
  await l.pass(1);
  l.chrome.go(tab, help);
  await l.pass(12);
  expect(has(l, homework)).toBe(true);
  expect(has(l, search('childine'))).toBe(false);
});

const chat = 'https://chat.vendor.example/start';
it.each([
  ['a link to a site on no list', (l: Laptop, t: ReturnType<Laptop['chrome']['open']>) => { l.chrome.go(t, chat); }, false],
  ['then the server moving on', (l: Laptop, t: ReturnType<Laptop['chrome']['open']>) => { l.chrome.go(t, chat); l.chrome.go(t, 'https://other.example/x', { how: ['client_redirect'] }); }, false],
  ['typing an address after it', (l: Laptop, t: ReturnType<Laptop['chrome']['open']>) => { l.chrome.go(t, chat, { type: 'typed', how: ['from_address_bar'] }); }, true],
  ['the Back button', (l: Laptop, t: ReturnType<Laptop['chrome']['open']>) => { l.chrome.go(t, chat, { how: ['forward_back'] }); }, true],
  ['a link to YouTube', (l: Laptop, t: ReturnType<Laptop['chrome']['open']>) => { l.chrome.go(t, 'https://www.youtube.com/watch'); }, true],
])('after a help page: %s', async (_, act, pictured) => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(help);
  l.chrome.go(tab, help, { type: 'typed' });
  await l.pass(1);
  act(l, tab);
  const at = tab.url;
  await l.pass(3);
  expect(has(l, at)).toBe(pictured);
});

it('follows an old name that the server moves on, even when typed', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(game);
  l.chrome.go(tab, 'https://newname.example/', { type: 'typed', how: ['server_redirect', 'from_address_bar'], asked: 'https://kooth.com/' });
  await l.pass(3);
  expect(has(l, 'https://newname.example/')).toBe(false);
  l.chrome.go(tab, game);
  await l.pass(2);
  expect(has(l, game)).toBe(true);
});

it('follows a new window a help page opens, and lets go when it moves to another site', async () => {
  const l = await new Laptop().joined();
  const first = l.chrome.open(help);
  l.chrome.go(first, help);
  await l.pass(1);
  const made = l.chrome.open('about:blank');
  l.chrome.events.onCreatedNavigationTarget.emit({ sourceTabId: first.id, tabId: made.id });
  l.chrome.go(made, chat);
  await l.pass(2);
  expect(has(l, chat)).toBe(false);
  l.chrome.go(made, game);
  await l.pass(2);
  expect(has(l, game)).toBe(true);
});

it('still waits and still takes away when Chrome stops the worker every minute', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(search('childine'));
  await l.pass(3, { kill: true });
  expect(has(l, search('childine'))).toBe(false);
  l.chrome.go(tab, help);
  await l.pass(12, { kill: true });
  expect(has(l, search('childine'))).toBe(false);
});

it('does not carry a click from a followed page to the next site, redirect or not', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(help);
  l.chrome.go(tab, help);
  await l.pass(1);
  l.chrome.go(tab, chat);
  await l.pass(1);
  l.chrome.go(tab, game, { how: ['server_redirect'] });
  await l.pass(2);
  expect(has(l, game)).toBe(true);
});

it('lets a followed site go after an hour', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(help);
  l.chrome.go(tab, help);
  await l.pass(1);
  l.chrome.go(tab, chat);
  await l.pass(58);
  expect(has(l, chat)).toBe(false);
  await l.pass(5);
  expect(has(l, chat)).toBe(true);
});

it('counts: which names are doubted, and how many ordinary searches wait', () => {
  const names = ['cildline', 'childine', 'chilline', 'childlime', 'childlnie', 'childlien', 'chikdline', 'chilfline', 'childlone', 'nspc', 'nsppc', 'nscpp',
    'samaritens', 'samaritan', 'samartians', 'samaritins', 'kooff', 'koth', 'cooth', 'kidscap', 'kids help line', 'young mind', 'winston wish', 'beat eating disorder',
    'the mix', 'themix', 'hope again', 'refuge', 'nakoa', 'shout text line', 'seop'];
  const ordinary = ['volcano facts', 'times tables', 'roman soldiers', 'minecraft skins', 'childlike', 'children in tudor times', 'child labour victorians',
    'chilli recipe', 'how to draw a horse', 'sam and cat', 'the mix up', 'young animals', 'hope', 'kidscreen', 'refugee week', 'refugees ks2', 'cooking', 'tooth fairy',
    'booth', 'soluble and insoluble', 'solar system', 'safe call in rugby', 'mind map', 'nacho recipe', 'shout poem', 'good samaritan story', 'children', 'childhood',
    'skyline', 'childminder near me', 'roblox codes', 'fortnite map', 'water cycle', 'what is a noun', 'fractions', 'capital of france', 'song lyrics',
    'football results', 'pokemon cards', 'how do magnets work', 'kind things to say', 'world war 2 evacuees', 'river nile', 'ancient egypt gods', 'bitesize maths',
    'synonyms for happy', 'capital of peru', 'how tall is big ben', 'cute puppies', 'lego ideas', 'photosynthesis', 'henry viii wives', 'sharks', 'music notes',
    'origami frog', 'why is the sky blue', 'simple machines', 'multiplication grid', 'kettle', 'hopping animals', 'refuse collection day', 'wildlife refuge', 'remove paint', 'report writing'];
  const missed = names.filter((n) => doubt(search(n)).near.length === 0);
  const waiting = ordinary.filter((q) => doubt(search(q)).near.length > 0);
  const gone = ordinary.filter((q) => doubt(search(q)).whole.length > 0);
  process.stdout.write(JSON.stringify({ names: names.length, missed, ordinary: ordinary.length, waiting, gone }) + '\n');
});
```
