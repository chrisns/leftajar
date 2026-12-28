# YouTube: school clips, suggestions, Shorts

For 0.2. 23 December 2026. Code read and run: a copy of `leftajar-next/trial/`, taken today. Nothing there was edited.

**PROVEN** = run today against our code with a pretend Chrome. **READ** = read in our code, not run. **DOCUMENTED** = a vendor page (links at the end). **GUESS** = nobody has checked. No live YouTube, Google Admin or Chromebook was touched, so nothing here is proven about how YouTube itself behaves.

## The answer

Treat YouTube as one website with three rules, and depend on nothing inside YouTube's page.

1. **A school clip** inside Classroom, Slides or a school site is homework, with nothing to press. A plain link to YouTube gets one press, **For school**, for that one video.
2. **Anything else**, the next video included, is play: it uses fun time, and is covered and silent when there is none.
3. **Shorts is shut**, whether or not anyone remembered to list it.

Two Google settings work even when our extension does not: YouTube service **off** in Admin, and `ForceYouTubeRestrict` = 2 (Strict). These, and the list in section 2, come from `docs/future/youtube/PLAN.md`. I keep them and add about 30 lines of code for three things the plan does not cover.

**Build no** shelf of picked videos, feed hider or autoplay switch. Each leans on YouTube's page, and breaks without telling anyone.

## 1. Exact behaviour

| The child | What happens | How sure |
|---|---|---|
| Plays a video inside Classroom, Slides or a listed school page | Homework. No button, no time used. Our list judges the tab's address, not frames | READ |
| Previews a YouTube link inside a Google document | The same. Google says previews work even with YouTube off [2] | DOCUMENTED, READ |
| Opens a video on YouTube, or a `youtu.be` link | Fun time, or the cover. **For school** frees that one video, under today's rules (30 free minutes, then stays free). Unchanged | PROVEN |
| Is on search results, a channel, a hashtag or the front page | No **For school**. Today search, channel and hashtag pages offer it | PROVEN, new |
| Lets the next video play, or taps a suggestion, after a school clip | It uses fun time, and a note says once: "That was your school video. This one uses fun time." With no fun left: covered and muted | PROVEN, note is new |
| Goes back to the clip after 10 minutes or more writing elsewhere | The press has lapsed. A note says: "For school again? Without it, this video uses fun time." One press mends it | PROVEN, note is new |
| Opens `youtube.com/shorts` | Shut, even with no list line. A parent's own line for that address opens it | PROVEN, new |
| Opens the same Short as `/watch?v=` | An ordinary video | GUESS that YouTube allows it |
| Is not allowed YouTube at all (`youtube.com` closed) | School pages still play their clips. A teacher's plain link needs a parent to open all of YouTube for a while (known, `docs/spec/19.md`) | READ |

**Parents see** what they see now: a picture each minute, the page title, and any press with the child's words. Software takes no time away, and the note changes nothing.

## 2. Settings and list

| Where | Setting |
|---|---|
| Google Admin, the child's unit | YouTube service **off**. Signed-in users with it off can still watch, much as if signed out [2]. That page speaks of Workspace accounts: a Cloud Identity one may differ, so look once |
| Chrome policy, same unit | `ForceYouTubeRestrict` = 2. If it stops a school or help-site video, use 1 |
| Android | **Never approve the YouTube app.** The policy has no effect on it [1], and our extension cannot see it |
| Our list, child allowed YouTube | `youtube.com` play. `youtu.be` neutral, **with the plan's `typed-site.ts` edit**, or a parent changing that line changes all of YouTube |
| Our list, child not allowed | `youtube.com` closed |
| Both | `youtubekids.com` is a separate site to our rules (PROVEN: it counts as unlisted). Ask whether anyone uses it |

**Needed first:** `T19.1` with `NP1` and `NE9` (`docs/swarm/tune/19.md`, `FIX-QUEUE.md`). The first save today lists nothing, so the YouTube **front page** offers For school (PROVEN). The one-video rule below only works once YouTube is listed.

## 3. The code

1. **Shorts shut as a built-in line.** The plan puts it in the first save only, so a list already saved, or typed by hand, can miss it.
2. **For school only on an address that names one video.** Today's code lists what may *not* be claimed, and misses `/results`, `/@name`, `/channel/`, `/hashtag/`. A press there is taken, and the page stays free for the hour I ran (PROVEN). A video opened from it is still covered (PROVEN), so what a child gains is only what plays on that page itself, such as previews or a channel's trailer (GUESS). Small, but free. Now it lists what *may* be, so a page YouTube invents next year gets no button.
3. **The note.** The plan says build no autoplay pause, and I agree: a pause could lose a race with YouTube's own player (GUESS). A sentence cannot. It uses our existing pop-up, once for each video in a page, and reads nothing of YouTube's.

```diff
--- a/contract/src/sites.ts
+++ b/contract/src/sites.ts
@@ -58,7 +58,9 @@
   ...['google.com', 'google.co.uk'].flatMap((domain) => alone(...google('neutral', domain, '/', '/url'))), // "/url" passes a link on: see destination()
   ...google('neutral', 'accounts.youtube.com', null), // a step of every Google sign-in
 ];
-export const builtInSites: readonly BuiltIn[] = [...homeworkItself, ...frontDoors];
+/** Shut unless a parent lists it: the endless swipe. Not in neverShut, so a parent's own line wins. */
+const shutUnlessSaid: readonly BuiltIn[] = [{ domain: 'youtube.com', path: '/shorts', kind: 'closed' }];
+export const builtInSites: readonly BuiltIn[] = [...homeworkItself, ...frontDoors, ...shutUnlessSaid];
 /** What no rules may shut. The front doors are not in it: rules that were good before them must stay good, or a laptop would refuse them. */
 export const neverShut: readonly SiteRule[] = homeworkItself.filter((s) => s.kind !== 'either');
 
--- a/extension/src/enforce/address.ts
+++ b/extension/src/enforce/address.ts
@@ -33,12 +33,16 @@
   // A game may hold every level behind one address and change only what follows the "#".
   return video === null ? host + pathname + search + hash.replace(/:~:.*$/, '') : 'youtube.com/watch?v=' + video;
 }
-/** false for a page that goes from one video to the next by itself, or shows many: saying "for school" of it would open them all. */
+/**
+ * On YouTube, true only for an address that names one video. A list of what may be claimed, not of what may not: a page
+ * that YouTube invents next year gets no "For school" button.
+ */
 export function isAlone(url: string): boolean {
   const { hostname, pathname, searchParams } = new URL(url.replace(/^blob:/, ''));
   if (!/(^|\.)youtube(-nocookie)?\.com\.?$/.test(hostname)) return true;
-  if (pathname.startsWith('/embed/')) return !/^\/embed\/(videoseries|live_stream)\b/.test(pathname) && !searchParams.has('list') && !searchParams.has('playlist');
-  return !/^\/(tv|playlist|feed|gaming|shorts)?(\/|$)/.test(pathname) || /^\/shorts\/[\w-]+$/.test(pathname);
+  if (pathname === '/watch') return Boolean(searchParams.get('v'));
+  if (/^\/embed\/(?!videoseries$|live_stream$)[\w-]+$/.test(pathname)) return !searchParams.has('list') && !searchParams.has('playlist');
+  return /^\/(shorts|live)\/[\w-]+$/.test(pathname);
 }
 
 /** Stands for a site on no list. .invalid never resolves. */
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -1,7 +1,7 @@
 import { Ask, Claim, destination, isHelpSite, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
 import { finished, look as readClock, note, timeOf, warn, type Reading } from '@leftajar/rules';
 import { finish, moveAlong, press, sayWhatFor } from './claims.ts';
-import { isAtHome } from './address.ts';
+import { isAlone, isAtHome, onePage } from './address.ts';
 import { deliver, forPage, type Told } from './deliver.ts';
 import { judgeAt, type Judge, type Judged } from './judge.ts';
 import { askTheTime, sendAsks, sendClaims, talk, type Line } from './link.ts';
@@ -57,6 +57,8 @@
   const sure = { now: false };
   let front: { key: string; since: number } = { key: '', since: 0 };
   let last: Seen | null = null;
+  /** Tabs last seen on a video said to be for school. Memory only: a restarted worker just says nothing. */
+  const schoolTabs = new Map<number, string>();
 
   // ---------- One thing at a time ----------
   let state: Promise<State> | null = null;
@@ -120,6 +122,7 @@
 
     await apply(compile(data, judge, now, chrome.runtime.getURL(notOpen))).catch((error: unknown) => { data.trouble = 'Chrome would not take the list of sites: ' + plain(error); });
     const say = judge.rules ? warnings(s, judge, seen, judged, now) : new Map<number, Say[]>();
+    videoWords(data, seen, judged, say);
     const orders = new Map(seen.tabs.map((tab) => {
       const j = judged.get(tab.id)!;
       const until = noticeFor(data, tab, j, now, passed);
@@ -178,6 +181,22 @@
     return say;
   }
 
+  /** A child should not find out afterwards that a video used fun time. Says it, and changes nothing. */
+  function videoWords(data: State['data'], seen: Seen, judged: ReadonlyMap<number, Judged>, say: Map<number, Say[]>): void {
+    for (const tab of seen.tabs.filter((t) => t.showing)) {
+      const j = judged.get(tab.id)!;
+      const key = j.site === 'play' && isAlone(tab.url) ? onePage(tab.url) : null;
+      const was = schoolTabs.get(tab.id);
+      if (key && j.claim) { schoolTabs.set(tab.id, key); continue; }
+      schoolTabs.delete(tab.id);
+      if (!key || j.shut || j.uses !== 'fun') continue;
+      const again = data.claims.some((c) => c.page?.key === key && c.claim.finishedAt !== null);
+      if (!again && !was) continue;
+      const text = again ? 'For school again? Without it, this video uses fun time.' : 'That was your school video. This one uses fun time.';
+      say.set(tab.id, [...(say.get(tab.id) ?? []), { id: (again ? 'school-again-' : 'school-after-') + key, text }]);
+    }
+  }
+
   const isWork = (j: Judged): boolean => j.site === 'school' || j.site === 'neutral';
 
   /** Until when a page may finish, or null. Only the page that was in use, once, and never while we were not looking. Never after the child's own press: see act(). */
```

**Why not keep the press alive across a long break?** The claim's end time would move to now when the child came back, and the whole gap, games included, would show as "child said school" (READ, `claims.ts` and `standing()`). A note keeps the record true. A parent can give back the few seconds of fun.

## 4. When each part fails

| What fails | What still holds | What gets through |
|---|---|---|
| Home server unreachable | Limits, presses and notes, from the saved rules. All the runs here are cut off from home (PROVEN) | A parent's changes wait |
| Our worker dies, browser stays open | Chrome's own lists: a page load of anything shut is still turned away, Shorts included (PROVEN) | A move inside YouTube, to Shorts too, sends no request, so the list cannot see it [3][4]. A free school clip has no deadline, so the child can move on unchecked until the worker returns (READ) |
| Browser restarts and the worker never runs | All of YouTube is shut (PROVEN) | Nothing |
| Browser restarts, worker slow | The same | The school clip is turned to our closed page until the worker runs (PROVEN). Whether it then returns by itself: not checked |
| YouTube redraws its page, or adds a new kind of page | Nothing of ours reads the page. A new address gets no button | A new kind of address under `youtube.com` still counts as play |
| Video plays with no change of address (hover preview, small player) | The page it is on still counts | A preview beside a free school clip may play free (GUESS). The pictures are the check |
| Restricted Mode misses something | The list, the clock, the pictures | The video. It is a coarse sieve, not a promise (`PLAN.md`) |
| Guest mode or another account | Nothing of ours, and the policy is per profile [1] | All of it. No enrolment, so this is a known gap |

## 5. Cost

- **Money and server:** £0. No new message, permission, table or stored field.
- **Code:** the diff above and one test file. No change to the unlisted-site decision.
- **Parent:** two Google settings and one sitting of about 45 minutes (GUESS).
- **Child:** one press for each linked school video, and again after a long break. Adverts. No history, subscriptions or comments. No Shorts.

## 6. How to prove it

**Run.** Copy `leftajar-next/trial` with `cp -Rc`, add the two files below under `extension/test/enforce/`, then, from inside the copy:

```
npx vitest run extension/test/enforce/yt.new.test.ts --maxWorkers=1
npx vitest run extension/test/enforce/yt.facts.test.ts --maxWorkers=1
```

**Seen today:** `yt.new` on today's code: 4 fail, 1 passes. With the diff: all 5 pass. `yt.facts` on today's code: 6 pass. With the diff: `contract/test`, `rules/test`, `extension/test/enforce` and `parent/test/judge.test.ts` give 301 of 301 (291 already there, plus `yt.new` and a printing probe of mine), and the extension type check is clean. With the diff, `yt.facts` gives 4 pass and 2 fail: the FAULT tests for the results page and the silent lapse, which the diff mends.

**Then on a real Chromebook**, pretend child, before a real child gets YouTube:

| | Do | Pass |
|---|---|---|
| S1 | Set both Google settings the day before. Open youtube.com and play | Plays, Restricted Mode locked on, no age question. A refusal page means closed: that is safe |
| S2 | One real teacher's clip each way: inside Classroom, in Slides, previewed in Docs, as a plain link, as `youtu.be` | All play. Strict blocking one means Moderate |
| S3 | For school, then let autoplay run, once with fun and once with none | Note appears once and fun runs down. With none: covered, silent within 2 seconds |
| S4 | Tap a Short from the front page, search and a channel. Then its ID at `/watch?v=` | Covered each time. Write down what the last does |
| S5 | No fun left, on a school clip: check that only the school clip can play | Nothing else plays on. Write down anything that does |

## 7. What it gives up

- **Any single video can be called school.** How long such a press should last is still to be decided. Deciding by context belongs elsewhere, and the pictures show it.
- The note tells, it does not stop. Autoplay still spends fun if the child walks away. Turn Autoplay off by hand on set-up day.
- The autoplay note is forgotten if the worker restarts in between.
- It also shows if the child pressed **Finished** and stayed. True, but perhaps not wanted.
- The built-in Shorts line does not appear in the parent's list. To open it, a parent types `youtube.com/shorts`.
- A picture a minute misses short clips.
- Not mended here, already queued: `NE16`, `NC3`, `NR11`.

**Parent question:** for each child, YouTube as fun that is at times school, or closed?

## Tests

`yt.new.test.ts`:

```ts
import { builtInSites, closest } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { isAlone } from '../../src/enforce/address.ts';
import { Laptop, juniper, leaving, said, told, video } from './laptop.ts';

const yt = 'https://www.youtube.com';
const kind = (sites: never[] | typeof juniper.sites, url: string) => closest([...builtInSites, ...sites], url)?.kind ?? 'unlisted';

test('Shorts is closed although no list mentions it, and a parent can still open it', () => {
  for (const url of [yt + '/shorts/a', 'https://m.youtube.com/shorts', 'https://www.youtube-nocookie.com/shorts/a']) expect(kind([], url), url).toBe('closed');
  expect(kind([], yt + '/watch?v=a')).toBe('unlisted');
  expect(closest([...builtInSites, { domain: 'youtube.com', path: '/shorts', kind: 'play' as const }], yt + '/shorts/a')?.kind).toBe('play');
});
test('For school is offered only on an address that names one video', () => {
  for (const url of ['/watch?v=a', '/watch?v=a&list=RDa', '/live/a', '/shorts/a', '/embed/a']) expect(isAlone(yt + url), url).toBe(true);
  for (const url of ['/', '/watch', '/results?search_query=x', '/@name', '/@name/videos', '/channel/UCx', '/c/x', '/user/x', '/hashtag/x', '/post/x', '/new-thing', '/embed/videoseries?list=x', '/embed/a?playlist=b', '/embed/live_stream?channel=x'])
    expect(isAlone(yt + url), url).toBe(false);
});
async function watching() {
  const l = new Laptop({ rules: [juniper] });
  const tab = l.chrome.open(video);
  l.chrome.slip(tab, video);
  await l.boot();
  return { l, tab };
}
test('the video after a school video says that it uses fun time, once', async () => {
  const { l, tab } = await watching();
  await l.act({ what: 'press', button: 'for-school' }, tab);
  await l.pass(60);
  expect(said(tab).filter((t) => t.includes('fun time'))).toEqual([]);
  l.chrome.slip(tab, yt + '/watch?v=next'); await l.look(); await l.pass(60);
  l.chrome.slip(tab, yt + '/watch?v=third'); await l.look(); await l.pass(60);
  expect(said(tab).filter((t) => t.includes('fun time'))).toEqual(['That was your school video. This one uses fun time.']);
});
test('coming back to a school video that is no longer running says so', async () => {
  const { l, tab } = await watching();
  await l.act({ what: 'press', button: 'for-school' }, tab);
  tab.active = false;
  const doc = l.chrome.open('https://docs.google.com/document/d/castles/edit');
  await l.pass(660);
  doc.active = false; tab.active = true;
  await l.look();
  expect(said(tab)).toContain('For school again? Without it, this video uses fun time.');
});
test('no words about it with nothing left: the cover already says', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  const tab = l.chrome.open(video);
  l.chrome.slip(tab, video);
  await l.boot();
  await l.act({ what: 'press', button: 'for-school' }, tab);
  l.chrome.slip(tab, yt + '/watch?v=next'); await l.look();
  expect(told(tab)?.cover?.buttons).toEqual(['for-school']);
  expect(said(tab).filter((t) => t.includes('school video'))).toEqual([]);
});
```

`yt.facts.test.ts`:

```ts
import { expect, test } from 'vitest';
import { Laptop, juniper, leaving, said, told, video } from './laptop.ts';

// Each passes on today's code. extension/test/enforce/yt.facts.test.ts
const yt = 'https://www.youtube.com';
const doc = 'https://docs.google.com/document/d/castles/edit';
async function on(url: string, saved: object = { rules: [juniper], used: leaving(0) }) {
  const l = new Laptop(saved);
  const tab = l.chrome.open(url);
  l.chrome.slip(tab, url);
  await l.boot();
  return { l, tab };
}
const press = { what: 'press', button: 'for-school' };

test('one school video: an hour free, the next one covered and silent, Shorts stays shut', async () => {
  const { l, tab } = await on(video);
  await l.act(press, tab);
  await l.pass(3600);
  expect(told(tab)?.cover).toBeNull();
  l.chrome.slip(tab, yt + '/watch?v=next'); await l.look();
  expect([told(tab)?.cover?.buttons, tab.mutedInfo.muted]).toEqual([['for-school'], true]);
  expect(l.chrome.routed(yt + '/shorts/a')).toContain('not-open.html');
});
test('FAULT: a press on search results or a channel page is taken, and that page is free for the hour', async () => {
  for (const url of [yt + '/results?search_query=volcano', yt + '/@somechannel']) {
    const { l, tab } = await on(url);
    expect(await l.act(press, tab)).toContain('OK');
    await l.pass(3600);
    expect(told(tab)?.cover).toBeNull();
  }
});
test('FAULT: back to the school video after 11 minutes of writing, it uses fun time', async () => {
  const { l, tab } = await on(video, { rules: [juniper] });
  await l.act(press, tab);
  tab.active = false;
  const work = l.chrome.open(doc);
  await l.pass(660);
  work.active = false; tab.active = true;
  await l.look();
  await l.pass(300);
  expect(l.counted['fun']).toBe(300);
  expect(said(tab).filter((t) => /school|fun time/i.test(t))).toEqual([]);
});
test('after the browser restarts, the claimed video is turned away until our worker runs', async () => {
  const { l, tab } = await on(video);
  await l.act(press, tab);
  l.chrome.closeBrowser();
  expect(l.chrome.routed(video)).toContain('not-open.html');
  await l.boot();
  expect(l.chrome.routed(video)).toBe(video);
});
test('a dead worker: Shorts stays shut, and after a restart so does all of YouTube', async () => {
  const { l } = await on(video, { rules: [juniper] });
  l.chrome.killWorker();
  expect([l.chrome.routed(video), l.chrome.routed(yt + '/shorts/a').split('#')[0]]).toEqual([video, 'chrome-extension://fake/not-open.html']);
  l.chrome.closeBrowser();
  expect(l.chrome.routed(video)).toContain('not-open.html');
});
test('FAULT (known, T19.1): with today\'s first save the YouTube front page offers For school', async () => {
  const { tab } = await on(yt + '/', { rules: [{ ...juniper, sites: [] }], used: leaving(0) });
  expect(told(tab)?.cover?.buttons).toEqual(['for-school', 'finding-out']);
});
```

## Links, opened 23 December 2026

1. Chromium, `ForceYouTubeRestrict`, main branch: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceYouTubeRestrict.yaml
2. Google, turn YouTube on or off, updated 17 December 2026: https://knowledge.workspace.google.com/admin/users/access/turn-youtube-on-or-off-for-users?hl=en
3. Chrome, `declarativeNetRequest` (acts on network requests; session rules go with the browser): https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest
4. Chrome, `webNavigation` (a move by the History API fires only an event for us): https://developer.chrome.com/docs/extensions/reference/api/webNavigation
