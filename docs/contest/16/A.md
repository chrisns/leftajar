# YouTube: school clips, suggestions, Shorts

23 December 2026. **PROVEN** = read in our code or run in our tests (a pretend Chrome, never a laptop). **DOCUMENTED** = a vendor page or source says so. **GUESS** = not yet seen.

## Answer

**Add no YouTube feature.** Treat YouTube as a website: two lines on the parent's list, two Google settings, three patches already written, and one small patch below. One sitting on a real Chromebook. If it fails, YouTube is closed on the laptop, which is a fine answer.

Nothing changes in 0.1 (pictures only) and a child on Family Link stays on it until 0.2 is proven.

For each child a parent chooses one: **allowed** (`youtube.com` = "Fun, at times school") or **closed**. `youtube.com/shorts` is closed either way.

## Exact behaviour in 0.2, for a child allowed YouTube

### School clips

| How the clip arrives | What happens | Label |
|---|---|---|
| Inside Classroom, Docs, Slides or a listed school page | Free. The list judges the tab, not what is framed in it | Free: PROVEN by reading (`network.ts` is `main_frame` only, `judge.ts` judges the tab's address). That it plays with the service off and Strict on: GUESS (sitting, row 2) |
| A link to one video | Uses fun time unless the child presses **For school**. That video alone is then free, even with fun used up or closed. Parents see the press and the pictures | PROVEN, tests below |
| The same link when fun has gone or not yet opened | Our page stands in its place, with **For school** | PROVEN, existing test "one video for school opens" |
| A `youtu.be` link | Handled as the video it stands for, to press or to ask | PROVEN: NP13's tests (the ask, and our page going on to the video) and ours (the press with no fun left, unlisted "either" and "ask") |
| A playlist, a channel page, a `@name/live` page | No button. It costs fun. A parent can give the time back, or open YouTube for a while | PROVEN after the patch (`@name/live` by reading) |

What counts as school work is meant to be decided by context, and that design is not written yet (`docs/context/DESIGN.md` does not exist). This plan adds no new rule for it. The press on one video is today's behaviour, and the kind on the `youtube.com` line stays the one thing that is swapped.

### Suggestions

**Nothing is hidden.** Sidebar, end screens and autoplay stay. What limits them is that each video is a new address:

- A school press never follows to the next video, however the child got there. The next one uses fun time. PROVEN.
- With fun gone, the next video is covered and muted, and a fresh load of it is redirected. PROVEN. The cover pauses it too (read in `curtain.ts`).
- How fast this happens on real YouTube is a GUESS.
- **No button on search, channel, hashtag or post pages** (needs the patch, see below).
- Signed out, Home is often empty. GUESS here: reported by others, never seen here.
- A child who walks away from autoplay goes on losing fun time, because a playing video counts as in use. This is already on file (`swarm/redteam/1.md`). Turn Autoplay off on set-up day.

### Shorts

- `youtube.com/shorts/...` is shut, whether loaded or reached by a tap inside YouTube. PROVEN. It applies to `m.` and coded spellings too.
- A parent who opens all of YouTube for an hour does not open Shorts. PROVEN.
- **The same clip at `/watch?v=...` plays** as an ordinary video and costs fun. GUESS that YouTube serves it. Nothing in an address says "this is a Short", so do not try to detect it.
- Shorts tiles still appear in search and on channels. Tapping one covers the page.

## The patch: three faults, a few lines

**1. "For school" is offered on YouTube's search and channel pages.** `isAlone()` in `extension/src/enforce/address.ts` lists the pages that get **no** button, and leaves out `/results`, `/@name`, `/channel/`, `/c/`, `/user/`, `/hashtag/` and `/post/`. So one press makes that page free for as long as homework is (the accepted press is PROVEN by test; that anything playing on it then counts as school is by reading `worker.ts`). The fix turns the list round: a button only on one video.

**2. The queued first list (T19.1) leaves Shorts open** as fun. The fix adds the closed line, and keeps the sheet's words true.

**3. The queued first list gives `youtube-nocookie.com` its own "just fun" line.** Our code already treats that name as YouTube. The extra line is a closer match, so a parent who sets `youtube.com` to closed leaves it open. The fix removes the line. `docs/future/youtube/PLAN.md` had spotted this; the queued patch still carries it.

Apply after NE9, T19.1 and NP13:

```diff
--- a/extension/src/enforce/address.ts
+++ b/extension/src/enforce/address.ts
@@ -45,8 +45,10 @@
 export function isAlone(url: string): boolean {
   const { hostname, pathname, searchParams } = new URL(url.replace(/^blob:/, ''));
   if (!/(^|\.)youtube(-nocookie)?\.com\.?$/.test(hostname)) return true;
-  if (pathname.startsWith('/embed/')) return !/^\/embed\/(videoseries|live_stream)\b/.test(pathname) && !searchParams.has('list') && !searchParams.has('playlist');
-  return !/^\/(tv|playlist|feed|gaming|shorts)?(\/|$)/.test(pathname) || /^\/shorts\/[\w-]+$/.test(pathname);
+  // One video and nothing else. Search, channels and the rest play other videos beside them, so no press on those.
+  if (pathname === '/watch') return searchParams.has('v');
+  return /^\/(embed|live|clip|shorts)\/[\w-]+$/.test(pathname) && !/^\/embed\/(videoseries|live_stream)$/.test(pathname)
+    && !searchParams.has('list') && !searchParams.has('playlist');
 }
 
 /** Stands for a site on no list. .invalid never resolves. */
--- a/parent/src/saving.ts
+++ b/parent/src/saving.ts
@@ -36,9 +36,9 @@
  * A YouTube video may still be claimed for school, one video at a time.
  */
 const firstSites: RulesDraft['sites'] = [
-  ...['cloudgame.example', 'cloudgame.example', 'play.cloudgame.example', 'youtube-nocookie.com'].map((domain) => ({ domain, path: null, kind: 'just-play' as const })),
+  ...['cloudgame.example', 'cloudgame.example', 'play.cloudgame.example'].map((domain) => ({ domain, path: null, kind: 'just-play' as const })),
   { domain: 'play.cloudgame.example', path: null, kind: 'just-play' },
-  { domain: 'youtube.com', path: null, kind: 'play' },
+  { domain: 'youtube.com', path: null, kind: 'play' }, { domain: 'youtube.com', path: '/shorts', kind: 'closed' },
 ];
 /** Where a family starts. Placeholders, shown to a parent and never saved without them. */
 export const firstRules = (timeZone: string, day: string): RulesDraft => {
--- a/parent/src/sheets/limits.ts
+++ b/parent/src/sheets/limits.ts
@@ -62,7 +62,7 @@
       const { beforeSchool, other } = rules.nights;
       const waiting = waitingRules(control());
       return html`${first && html`<p class="heads-up">${name} has no limits yet: nothing is counted or shut. These numbers are only a place to start.</p>
-          <p class="soft">These sites start as fun: ${rules.sites.map(siteWords).join(', ')}. After saving, add other games and the sites school sets.</p>`}
+          <p class="soft">These sites start as fun: ${rules.sites.filter((s) => s.kind !== 'closed').map(siteWords).join(', ')}. YouTube Shorts starts shut. After saving, add other games and the sites school sets.</p>`}
         ${waiting && html`<p class="heads-up">${waiting.savedBy} has changed these, starting tomorrow. You are looking at tomorrow's.</p>`}
         ${chips('showing', 'Which days?', (Object.keys(dayNames) as DayType[]).map((d) => ({ value: d, words: dayNames[d] })), showing)}
         ${stepper('fun', `${at(showing)}, fun for`, minutesOf(plan.funMinutes), plan.funMinutes > 0, plan.funMinutes < mostFunMinutes)}
--- a/parent/test/judge.test.ts
+++ b/parent/test/judge.test.ts
@@ -93,7 +93,7 @@
   const want = {
     'https://cloudgame.example/': 'just-play', 'https://cloudgame.example/game/x': 'just-play', 'https://play.cloudgame.example/landing': 'just-play',
     'https://play.cloudgame.example/menu': 'just-play', 'https://play.cloudgame.example/': 'just-play',
-    'https://www.youtube.com/watch?v=1': 'play', 'https://m.youtube.com/': 'play', 'https://youtube-nocookie.com/embed/x': 'just-play',
+    'https://www.youtube.com/watch?v=1': 'play', 'https://m.youtube.com/': 'play', 'https://youtube-nocookie.com/embed/x': 'play', 'https://www.youtube.com/shorts/x': 'closed',
     'https://shop.example/dp/x': unlisted, 'https://docs.google.com/document/d/x/edit': 'school', 'https://accounts.youtube.com/': 'neutral',
   };
   expect(Object.fromEntries(Object.keys(want).map((url) => [url, kindOf(url)]))).toEqual(want);
```

## Setting up

1. Google Admin, the child's unit, never the top: **YouTube service off**. Google says a non-school user can then still watch, much as if signed out [1]. DOCUMENTED. Seeing it on a real account: GUESS.
2. Chrome policy: `ForceYouTubeRestrict` = 2 (Strict) [2]. Patch `one-RT1` already adds the row, at 1 (Moderate) with 2 as the other choice: use 2. Drop to 1 only if a school or help video is refused. Google says Restricted Mode also hides comments, and its filtering is not perfect [4]. DOCUMENTED.
3. Never approve the Android YouTube app. The policy does not reach it [2], and neither do our list, clock or pictures.
4. On set-up day, in the child's own profile, a parent opens youtube.com once and answers any cookie question (why: "What this gives up").
5. Apply NE9, T19.1, NP13, then the patch above. Take T20.2 too: without it the Childline line on our cover over YouTube is drawn small.

## The sitting (a parent, a pretend child, a real Chromebook)

| | Do | Pass |
|---|---|---|
| 1 | `chrome://policy`, then watch ten ordinary videos over two days | Restricted Mode locked. No age question, no "are you a bot". **Any of those: closed** |
| 2 | A set video in Classroom, one in Slides, one on the Childline site | All play |
| 3 | 0.2. Tap a Shorts tile in search and on a channel | Covered within 2 s, silent |
| 4 | 0.2. Press For school on a video, let the next one play | The next one uses fun time |
| 5 | 0.2. The same with no fun left | The next one is covered and silent |
| 6 | 0.2. Leaving a school video for other YouTube pages | Charged, or covered and silent. Note what the address bar shows |
| 7 | Autoplay off. Restart, look a day later | Still off. If not, say so in the parent guide |
| 8 | Clear YouTube's cookies, then open a video link | Note whether the address becomes `consent.youtube.com` or a box appears over the video. A box is fine. A new address needs the parent's answer again |

## Proof

Run on a fresh copy of `leftajar-next/trial` with NE9, T19.1 and NP13 applied (all three apply together), each run with one worker. All in a pretend Chrome.

**Before the patch below:** `npx vitest run` on an early `yt.test.ts` (six tests) and a throwaway probe file (six prints), `--maxWorkers=1`.

```
 Test Files  1 failed | 1 passed (2)
      Tests  5 failed | 7 passed (12)
```

Four failures show the faults:

- "only a single video can be said to be for school": `/results?search_query=volcano`, `/@somebody`, `/channel/UC1`, `/c/name`, `/user/name`, `/hashtag/x`, `/post/Ugk1` and `/watch` with no video each offered `['for-school']`.
- "a search page cannot be claimed": the press was accepted, "OK. A grown-up can look at the pictures later."
- "closing the one youtube.com line": the `youtube-nocookie.com` embed read `just-play`.
- "the first list keeps Shorts shut": Shorts read `play`.

The fifth failure, "a school video stays free", was a mistake in the test itself, corrected for the last run. "A parent opens a closed YouTube" passed already.

**After the patch:** `npx vitest run extension/test/enforce extension/test/parts.test.ts parent/test/judge.test.ts --maxWorkers=1`. The one failure was the same test mistake.

```
 Test Files  1 failed | 9 passed (10)
      Tests  1 failed | 105 passed (106)
```

`node scripts/typecheck.mjs`: every project "ok".

**Last run,** the corrected file with the `youtu.be` and cookie page tests added: `npx vitest run extension/test/enforce/yt.test.ts --maxWorkers=1`.

```
 Test Files  1 passed (1)
      Tests  9 passed (9)
```

The tests, as `extension/test/enforce/yt.test.ts`:

```ts
import { builtInSites, closest } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { firstRules } from '../../../parent/src/saving.ts';
import { asYouTube } from '../../src/enforce/address.ts';
import { homework, juniper, Laptop, leaving, told, video } from './laptop.ts';

const yt = 'https://www.youtube.com';

test('only a single video can be said to be for school', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  const tab = l.chrome.open(homework);
  await l.boot();
  const at = async (path: string) => { l.chrome.slip(tab, yt + path); await l.look(); return told(tab)?.cover?.buttons ?? 'open'; };
  for (const path of ['/results?search_query=volcano', '/@somebody', '/channel/UC1', '/c/name', '/user/name', '/hashtag/x', '/post/Ugk1', '/watch']) expect.soft(await at(path), path).toEqual([]);
  for (const path of ['/watch?v=abc', '/watch?v=def&list=RDdef', '/embed/ghi', '/live/jkl', '/clip/Ugkx1']) expect.soft(await at(path), path).toEqual(['for-school']);
});

test('a school video stays free, and the next one by itself is covered and muted once fun has gone', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  await l.boot();
  const tab = l.chrome.open(homework, { playing: true });
  await l.look();
  // A move inside the page: Chrome's own rules never see it, so our cover has to.
  l.chrome.slip(tab, yt + '/watch?v=abc');
  await l.look();
  expect(told(tab)?.cover?.buttons).toEqual(['for-school']);
  await l.act({ what: 'press', button: 'for-school' }, tab);
  expect(told(tab)?.cover).toBeNull();
  l.chrome.slip(tab, yt + '/watch?v=next');
  await l.look();
  expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
  expect(tab.mutedInfo.muted).toBe(true);
  expect(l.chrome.routed(yt + '/watch?v=next')).not.toBe(yt + '/watch?v=next');
  expect(l.chrome.routed(video)).toBe(video);
});

test('a parent opens a closed YouTube for an hour: videos open, Shorts stays shut', async () => {
  const sites = juniper.sites.map((s) => (s.domain === 'youtube.com' && s.path === null ? { ...s, kind: 'closed' as const } : s));
  const order = { id: 'o', by: 'Alex', at: '2026-12-08T17:00:00Z', what: { kind: 'open-site', site: { domain: 'youtube.com', path: null }, as: 'play', from: '2026-12-08T17:00:00Z', to: '2026-12-08T18:00:00Z' } };
  const l = new Laptop({ rules: [{ ...juniper, sites }], orders: [order as never] });
  const tab = l.chrome.open(homework);
  await l.boot();
  const at = async (path: string) => { l.chrome.slip(tab, yt + path); await l.look(); return told(tab)?.cover?.title ?? 'open'; };
  expect(await at('/watch?v=a')).toBe('open');
  expect(await at('/shorts/a')).toBe('This site is closed');
  await l.pass(61 * 60);
  expect(await at('/watch?v=a')).toBe('This site is closed');
});

test('closing the one youtube.com line closes the other address of the same videos', () => {
  const { sites, unlisted } = firstRules('Europe/London', '2026-12-23');
  const closed = sites.map((s) => (s.domain === 'youtube.com' && s.path === null ? { ...s, kind: 'closed' as const } : s));
  const kind = (url: string) => closest([...builtInSites, ...closed], url)?.kind ?? unlisted;
  expect([kind(yt + '/watch?v=a'), kind('https://www.youtube-nocookie.com/embed/a'), kind('https://m.youtube.com/shorts/a')]).toEqual(['closed', 'closed', 'closed']);
});

test('a search page cannot be claimed, so what plays over it is not free', async () => {
  const l = new Laptop({ rules: [juniper] });
  const tab = l.chrome.open(yt + '/results?search_query=volcano', { playing: true });
  await l.boot();
  expect(await l.act({ what: 'press', button: 'for-school' }, tab)).toContain('Error');
  await l.pass(120);
  expect(l.counted['school'] ?? 0).toBe(0);
  expect(l.counted['fun']).toBeGreaterThan(110);
});

test('the first list keeps Shorts shut', () => {
  const { sites, unlisted } = firstRules('Europe/London', '2026-12-23');
  const kind = (url: string) => closest([...builtInSites, ...sites], url)?.kind ?? unlisted;
  expect([kind(yt + '/shorts/a'), kind(yt + '/watch?v=a')]).toEqual(['closed', 'play']);
});

for (const unlisted of ['either', 'ask'] as const) {
  test('a youtu.be link with no fun left can still be pressed for school, unlisted sites ' + unlisted, async () => {
    const l = new Laptop({ rules: [{ ...juniper, unlisted }], used: leaving(0) });
    await l.boot();
    const short = 'https://youtu.be/abc?si=x';
    expect(l.chrome.routed(short)).not.toBe(short);
    // What our page in its place sends: see our-page.ts.
    await l.chrome.send({ kind: 'leftajar-ours', url: asYouTube(short), do: { what: 'press', button: 'for-school' } });
    await l.enforcer.settled();
    expect(l.chrome.routed(asYouTube(short))).toBe(asYouTube(short));
  });
}

test('the cookie page in front of YouTube is shut, even after a video was claimed', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  await l.boot();
  await l.chrome.send({ kind: 'leftajar-ours', url: video, do: { what: 'press', button: 'for-school' } });
  await l.enforcer.settled();
  const cookies = 'https://consent.youtube.com/m?continue=' + encodeURIComponent(video);
  expect(l.chrome.routed(video)).toBe(video);
  expect(l.chrome.routed(cookies)).not.toBe(cookies);
});
```

## Left out, on purpose

| Not built | Why |
|---|---|
| Hiding suggestions, comments or Shorts tiles | Breaks whenever YouTube changes its page. Strict already hides comments |
| A shelf of approved videos, or approval by channel | A parent can give time back. Build only if a child on closed misses it |
| Stopping autoplay, or "Still watching?" | The loss is at most that day's fun |
| Watch history, the YouTube API, reading titles to judge school | The pictures show it. Nothing software says may take time away |
| A `youtu.be` list line and the `typed-site.ts` edit (older plan) | NP13 handles the link without either |
| Lines for `youtubeeducation.com`, `youtube-nocookie.com`, `youtubekids.com` | The first only matters inside school pages, which are already free. The second is already YouTube. The third is just another unlisted site |
| `URLBlocklist` or DNS blocking | A parent could not open it from our page. It may break set videos (GUESS) |

## Cost

Money: none. Server, storage, models: none. Code: the patch above plus three already written. A parent's time: the settings, then the sitting.

## What this gives up

- **With fun gone, the child cannot search YouTube for a school video.** Today one press on a search page lets them. They can find it on Google, which is free, open the result and press there, or ask.
- Finding a clip on YouTube costs a few seconds of fun each time.
- A teacher's playlist or channel link needs a parent.
- "For school" on one video is a child's word. A child can claim any single video, one press at a time. A parent who sees that changes the line to plain "Fun" (`swarm/redteam/6.md`).
- **A cookie page at `consent.youtube.com` would be shut once fun has gone, even after a press on the video, and this patch removes its button.** Today's code would offer "For school" on that page. PROVEN in our tests that it is shut. Whether YouTube ever sends a UK desktop browser there is a GUESS. A parent answers the question, or gives time. No code for it unless the sitting sees it.
- Videos framed in Docs, Slides or a school page are free whatever they are. The pictures are the only check.
- Music playing in a background tab spends fun time, even during homework.
- A child reads "This site is closed" on a Short, although only Shorts is shut.
- Strict can hide a good video or pass a bad one [4].
- A Childline video on YouTube is pictured like any page. The Childline site never is.
- Signed out means no saved playlists or subscriptions [1], and adverts (a managed account cannot buy Premium: relayed from `docs/future/youtube/challenge.md`, not reopened).

## Links, opened 23 December 2026

1. Google, YouTube on or off, updated 17 December 2026: https://knowledge.workspace.google.com/admin/users/access/turn-youtube-on-or-off-for-users?hl=en
2. Chromium, `ForceYouTubeRestrict`, undated: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceYouTubeRestrict.yaml
3. YouTube Help, Miniplayer, undated: https://support.google.com/youtube/answer/9162927?hl=en-GB&co=GENIE.Platform%3DDesktop
4. YouTube Help, Restricted Mode, undated: https://support.google.com/youtube/answer/174084?hl=en-GB
