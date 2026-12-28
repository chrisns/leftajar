# YouTube: school clips, suggestions and Shorts

23 December 2026. All of it is 0.2 except the Google settings. Code read and tested: `leftajar-next/trial/` (the trial), from a copy.

Labels: **PROVEN** = run here. **PROVEN by reading** = our code read, not run. **DOCUMENTED** = the maker says so, link and date given. **GUESS** = nobody has checked.

## 1. The answer in one table

| Moment | The child gets | The parents get |
|---|---|---|
| Teacher's video inside Classroom | It plays. Nothing of ours touches it | Pictures, as now |
| Teacher's ordinary YouTube link | One press of **For school** on that video. It works after fun has shut, if the parents chose "stays free" | The press, the video (a link they can open), the minutes |
| A Short somebody sent | It plays as **one ordinary video**, with a length and an end | Counted and pictured like any video |
| The endless Shorts list | A plain page: "Shorts that someone sends you still play, one at a time." | A setting, shown before the first save: one at a time / as YouTube / shut |
| The next video starts by itself after a school video | Paused once: "That one started by itself. Press play if you want it. It uses fun time." | Fewer minutes of video that nobody chose |
| Suggestions beside the video | Left alone | Restricted Mode filters them. Each new video is counted |
| Fun nearly gone | "This video is 14 minutes. You have 6." | The limit does not move |

**Also:** add `youtubekids.com` to the starting fun list (T19.1); run B shows it is on no list today.

**Parents' choice for YouTube:** "Fun, at times school" (the code calls it `play`). Each parent decides this.

**What the choices add up to:** no video is cut off for a suggestion or a Short, nothing is hidden by guesswork, a friend's link still works, and every free minute is a press the parents can see.

## 2. Exact behaviour

### 2.1 Settings outside our code (free, do before 0.2)

1. **YouTube service OFF for the children** in the Admin console, as `redteam/22.md` already asks. That note says whether YouTube then plays at all "is not checked". **Google answers it:** a signed-in Workspace user with the service off "can still use YouTube". The same sentence goes on to say they cannot use or save account information, like somebody signed out. Only Education accounts are shut out. The project's plan is Cloud Identity Free, not Education; the page is about Workspace and never names Cloud Identity, so carrying it over is an inference. Google's pages here were read through a summarising tool, not line by line. DOCUMENTED, [Turn YouTube on or off](https://knowledge.workspace.google.com/admin/users/access/turn-youtube-on-or-off-for-users?hl=en), updated 17 December 2026, read 23 December. That it behaves so on a real free account is a GUESS until test P1.
2. **So design for a signed-out child:** no subscriptions, watch history, playlists or likes.
3. **Chrome policy `ForceYouTubeRestrict` = 1 (Moderate)** for the children's unit. It sets a minimum the child cannot lower. It does nothing to the Android YouTube app. DOCUMENTED, [Chromium policy file](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceYouTubeRestrict.yaml), read 23 December. Restricted Mode also hides comments: DOCUMENTED, [YouTube Help](https://support.google.com/youtube/answer/174084?hl=en), read 23 December. Do not rely on the Admin console's YouTube settings: they do not apply to signed-out users ([Google](https://knowledge.workspace.google.com/admin/youtube/manage-your-organizations-youtube-settings?hl=en), updated 17 December 2026).
4. **The Android YouTube app must be off** for the children. If it cannot be, say on the parent page that it is neither pictured, counted nor filtered. Whether a free account on an unenrolled Chromebook can block one Android app is a GUESS (test P3).

### 2.2 Shorts

- `/shorts/<code>` becomes `/watch?v=<code>`. A page load: a Chrome redirect rule (PROVEN on real YouTube, run D). A move inside the page, which no request rule sees: the content script calls `location.replace`, not `tabs.update`, or Back would loop (not built or run). Nothing after "?" is carried over.
- **A trap, found by running it:** write the rule as `/shorts/([\w-]+)`. With `{11}` in it Chrome refuses the rule as `memoryLimitExceeded`, whatever follows it (run E), and a rule file holding it does nothing (line 7 of run A). Ask `isRegexSupported` in the test.
- `/shorts` alone and `/feed/shorts`: our not-open page, unless the parents chose "as YouTube".
- If the parents **shut** `youtube.com/shorts`, no redirect: the Short is shut. Otherwise the redirect would open what they shut.
- The redirect goes in the session rules **above** the list's allow rules, or they would win. GUESS: not run with the trial's list loaded.
- No Shorts shelf is hidden with page styling. YouTube changes its page; we would be mending it for ever. A tap on the shelf lands in the ordinary player.

### 2.3 School clips

- **Set player** (Classroom, and others): untouched. Google says it is the default player in Classroom, that students can play only what was assigned, and that they do not need the YouTube site. DOCUMENTED, [Player for Education](https://support.google.com/youtube/answer/18481571?hl=en), undated, read 23 December. It is already free with the document around it (G37).
- **Ordinary link:** YouTube is listed as fun at times school. The child presses **For school**. It covers that video only, by its code. The next video needs its own press.
- **For school appears only on a single video.** Not on search results, a channel, a playlist page or the home page, where previews and trailers play (fault 3 below).
- **The press does not settle that it was school** (decision 9). The parent sees: what video, how long, what came before in the strip. They decide.
- **Fun all gone and no button** (the "uses fun time" choice): the child asks, and the ask names the video (2.6).

### 2.4 Suggestions and the video that starts by itself

- Suggestions stay. Each new video is a new address: a school claim does not follow it, and fun starts counting. PROVEN by reading, `claims.ts` and `judge.ts`.
- **The one new rule:** the previous video was marked For school, the address is now another video, and there was no click or key in the page for 5 seconds: pause it once and show the line in the table. Press play and it runs, counted as fun.
- **The mechanism works on real YouTube** (run C): a 22 second Short, opened at `/watch`, moved on by itself inside the page (a long ordinary video was not seen to its end); a small script paused the next one at 0 seconds; one click played it. The trial script paused after **any** video; limiting it to school ones needs the worker to tell it, and that part is not built.
- Autoplay was **on** by default signed out (run C). YouTube says it is off for signed-in users aged 13 to 17 ([YouTube Help](https://support.google.com/youtube/answer/6172631?hl=en), read 23 December); a signed-out child gets no such protection here.
- It needs the address and the `<video>` element only. No YouTube class names.
- **Why it is worth it:** today a video that starts by itself counts while it moves or sounds, **with nobody there** (`look.ts`: busy means counted). A child who watches the set clip and goes to write on paper loses fun time to videos they never saw. PROVEN by reading. A paused page with nobody at the keyboard costs nothing after two minutes (`look.ts`, `idleSeconds`).
- It pauses; it takes no time away. It is our software saving time, never spending it.
- **Not** done for ordinary fun watching: an autoplaying evening of fun is the parents' minutes being used as set.

### 2.5 Time running out

- When a video is on show and its length is more than the fun left, the corner strip says both numbers once. Then the usual 10 and 3 minute notes.
- **No automatic "finish this video".** A ten-hour video would make that a way round the limit. A parent's "15 more minutes" exists already.

### 2.6 Asking, and what parents see

- Claims and asks carry `video`: the 11-character code, nothing else. No search words, no time stamp, no list.
- Parent card: "Juniper asks about **a YouTube video**: [Watch it] [Give 15 minutes] [No]". The claim line becomes "Juniper said: for school, on [this video] (3 hours 2 minutes long), 17:02 to 17:14." The length is already read for 2.5, and it makes a very long or live "For school" stand out.
- "Yes to this one video" needs a new order kind (`open-video`): a path rule cannot name a video, because the code is after "?". Leave it for later; minutes cover the case when the hours are open.
- A help search is never involved: no search address is sent. A help **video** on YouTube would have its code kept. It is already pictured and titled (G24), but the notice should say so.

## 3. Faults in the trial that any YouTube answer must mend

None of 1 to 3 is in `must-fix.md`, `FIX-QUEUE.md`, `TUNE-QUEUE.md` or `ACCEPTED-GAPS.md` as far as my searches found.

| # | Fault | Steps | Evidence |
|---|---|---|---|
| **1** | **An ask from the closed page names no video.** With YouTube on "Ask first" or shut, the parent is asked to allow "youtube.com/watch" with no title, and "Look at the page" opens an empty watch address. With fun simply used up, the closed page offers only "Ask for 15 more minutes", which names no page at all | Set YouTube to "Ask first" or shut. Open a teacher's link. On the not-open page press "Ask for this site" | PROVEN for the values (run B builds the ask as `worker.ts` does): `{"url":"https://www.youtube.com/watch","title":""}`. The page itself was not driven in a browser. PROVEN by reading: `cover-words.ts` says which cover offers which button; `worker.ts` `fromOurs` passes the title as `''`; `reportableUrl` drops `?v=`. Already known (`spec/9-code.md` 8.1, `spec/19.md` S5 and P3): the only site that can be offered is all of YouTube. New here: the empty title and the missing code |
| **2** | **The parents' line for a For school press never says what was pressed on.** The pictures for that stretch do show titles; the line gives no name and no link | Press For school on any video. Open that stretch | PROVEN by reading: `parent/src/told.ts` `claimLine` uses the button, words and times, never `page`. Pressed from the closed page, the stored page is also titleless and codeless (PROVEN, run B) |
| **3** | **For school is offered on YouTube search results, channel and hashtag pages.** One press there keeps that page open free, with whatever it previews or plays on it | Read `isAlone` | PROVEN (run B): the button is offered on `/results`, `/@name`, `/channel/`, `/c/`, `/hashtag/`. The test joins `decide()` and `isAlone()` as `judge.ts` does; it does not call `judge.of()`. `isAlone` in `enforce/address.ts` only excludes `/`, `tv`, `playlist`, `feed`, `gaming` and bare `shorts`. That previews play there is a GUESS |
| **4** | **A video that starts by itself spends fun time with nobody there** | Autoplay on, leave the laptop | PROVEN that YouTube moves on by itself from a short video opened at `/watch` (run C; a long video was not seen to its end). PROVEN by reading that a moving or sounding video counts when idle (`look.ts`, `busy`). The two were not run together |

Fault 4 follows the trial's own rule for use (`spec/16.md` F3 and F4), so the parents may want it. `spec/22.md` fault 1 already raises nearly this, for a video left on at a second laptop. This adds the one laptop and a video nobody chose.

Known already, and not claimed here: how long a "For school" press lasts, and how it sits with "Stop fun", is still to be decided (`redteam/6.md`); videos inside Docs are free (G37); NE9, NF7, NE16; every video has one address in the records (`spec/29.md`); YouTube is on no list until a parent adds it (T19.1).

## 4. What was run

All one process at a time, on a copy of the trial. Browser runs: Playwright's Chromium, headless, signed out, cookies rejected, throwaway profiles, 23 December 2026. **Not a Chromebook, not a managed account.**

| Run | Question | Result |
|---|---|---|
| **A** | Does a linked Short play as an ordinary video? Does Restricted Mode hide comments? | **PROVEN.** In the Shorts player ArrowDown moved to another Short. The same code at `/watch` played (22 s), and wheel and ArrowDown left the address alone. With a hand-set `YouTube-Restrict: Strict` header, comments were hidden. Moderate and the Chrome policy itself were not run |
| **B** | What do the trial's real functions do with these addresses? | 5 tests passed. Output below |
| **C** | After a Short's code at `/watch` ends, does the next video start by itself, and can we pause it? | **PROVEN**, both. Not tried from a long video |
| **D** | Does a redirect rule move a Short to `/watch`, even with YouTube's service worker in charge? | **PROVEN** yes, with it and without it |
| **E** | Is the trial's own For school video rule too big for Chrome? (I suspected so) | **No.** Chromium 151 takes it. No fault there. The same run shows `{11}` is what broke my first Shorts rule |

What failed along the way, so nobody repeats it: my first redirect rule did nothing (the `{11}` trap, not the service worker, which the control showed); seeking to the end of a long video broke the player ("Something went wrong"), so run C lets a short one end by itself.

Run B:
```
www.youtube.com/watch?v=aqz-KE-bpKQ  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/watch?v=aqz-KE-bpKQ
www.youtube.com/watch?v=aqz-KE-bpKQ&list=PL1  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/watch?v=aqz-KE-bpKQ
www.youtube.com/  play  shut=no-time-left  isAlone=false  button=false  key=youtube.com/
www.youtube.com/results?search_query=vikings  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/results?search_query=vikings
www.youtube.com/@somebody  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/@somebody
www.youtube.com/channel/UC1  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/channel/UC1
www.youtube.com/c/somebody  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/c/somebody
www.youtube.com/playlist?list=PL1  play  shut=no-time-left  isAlone=false  button=false  key=youtube.com/playlist?list=PL1
www.youtube.com/shorts/abc123def45  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/shorts/abc123def45
www.youtube.com/feed/subscriptions  play  shut=no-time-left  isAlone=false  button=false  key=youtube.com/feed/subscriptions
www.youtube.com/hashtag/history  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/hashtag/history
www.youtube.com/live/abc123def45  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/live/abc123def45
music.youtube.com/watch?v=aqz-KE-bpKQ  play  shut=no-time-left  isAlone=true  button=true  key=music.youtube.com/watch?v=aqz-KE-bpKQ
www.youtube-nocookie.com/embed/aqz-KE-bpKQ  play  shut=no-time-left  isAlone=true  button=true  key=youtube.com/watch?v=aqz-KE-bpKQ
www.youtubekids.com/  either  shut=no-time-left  isAlone=true  button=true  key=youtubekids.com/
www.youtubeeducation.com/embed/aqz-KE-bpKQ  either  shut=no-time-left  isAlone=true  button=true  key=youtubeeducation.com/embed/aqz-KE-bpKQ
claim page sent home: {"url":"https://www.youtube.com/watch","title":""}  kept on the laptop: youtube.com/watch?v=aqz-KE-bpKQ
ask sent home: {"url":"https://www.youtube.com/watch","title":""}
what the parent is offered for it: {"choices":[{"domain":"youtube.com","path":null}],"note":"One video cannot be chosen by itself yet. This is all of YouTube."}
just-play buttons: []
(one line of output left out: how a parent's Stop fun meets a claimed video is still to be decided)
 Test Files  1 passed (1)
      Tests  5 passed (5)
```
Run A:
```
cookies: rejected
1 bare /shorts ->
   {"path":"/shorts/tOFekzy2Xq4","seconds":22,"at":1,"playing":true,"error":null,"autoplayToggle":"true"}
2 ArrowDown in the Shorts player changes the address: true
3 the same Short at /watch: {"path":"/watch?v=tOFekzy2Xq4","seconds":22,"at":7,"playing":true,"error":null,"autoplayToggle":"true"}
   after wheel and ArrowDown the address is unchanged: true
4 an ordinary video: {"path":"/watch?v=aqz-KE-bpKQ","seconds":635,"at":7,"playing":true,"error":null,"autoplayToggle":"true"}
5 left alone at the end of that video: {"path":"/watch?v=aqz-KE-bpKQ","seconds":null,"at":0,"playing":false,"error":"Something went wrong. Refresh or try again later. Learn more","autoplayToggle":"true"}
   {"sameDocument":true,"trustedInputSeen":false,"endedSeen":false}
cookies: rejected
6 Strict header: {"path":"/watch?v=aqz-KE-bpKQ","seconds":635,"at":0,"playing":true,"error":null,"autoplayToggle":"true"}
   comments area says: "Restricted Mode has hidden comments for this video."
7 with the rule, /shorts/tOFekzy2Xq4 lands on: {"path":"/shorts/tOFekzy2Xq4","seconds":22,"at":6,"playing":true,"error":null,"autoplayToggle":"true"}   <- the refused {11} rule was loaded here: it did nothing
```
Run C (lines D and E of its own output; its lines A to C used the refused rule and are replaced by run D):
```
D script=false started www.youtube.com/watch?v=tOFekzy2Xq4 ; 50 s later, hands off: www.youtube.com/watch?v=ADpDJwyORkE {"sameDocument":true,"playing":true,"at":24,"seconds":42,"pausedByUs":null}
  5 s more: {"sameDocument":true,"playing":true,"at":29,"seconds":42,"pausedByUs":null}
D script=true started www.youtube.com/watch?v=tOFekzy2Xq4 ; 50 s later, hands off: www.youtube.com/watch?v=OPpwShZsTso {"sameDocument":true,"playing":false,"at":0,"seconds":143,"pausedByUs":"OPpwShZsTso"}
  5 s more: {"sameDocument":true,"playing":false,"at":0,"seconds":143,"pausedByUs":"OPpwShZsTso"}
E one click: www.youtube.com/watch?v=OPpwShZsTso {"sameDocument":true,"playing":true,"at":4,"seconds":143,"pausedByUs":"OPpwShZsTso"}
```
Run D:
```
allow rule: {"asFirstWritten":{"isSupported":false,"reason":"memoryLimitExceeded"},"asRewritten":{"isSupported":true},"rulesets":["short"]}
allow controlled by a service worker: true
allow /shorts/<id> lands on /watch?v=tOFekzy2Xq4
block rule: {"asFirstWritten":{"isSupported":false,"reason":"memoryLimitExceeded"},"asRewritten":{"isSupported":true},"rulesets":["short"]}
block controlled by a service worker: false
block /shorts/<id> lands on /watch?v=tOFekzy2Xq4
```
Run E:
```
claim rule: ^https?://([a-z]+\.)?youtube(-nocookie)?\.com/(watch\?(.*&)?v=aqz-KE-bpKQ(&.*)?|embed/aqz-KE-bpKQ(\?.*)?)$
Chromium 151.0.7922.34
{
 "isRegexSupported": {
  "isSupported": true
 },
 "listWithoutClaim": "taken, 20 rules held",
 "listWithOneVideoClaim": "taken, 21 rules held",
 "plainerRule": {
  "isSupported": true
 },
 "shorts": {
  "([\\w-]{11})(?:[/?#].*)?$": false,
  "([\\w-]{11}).*": false,
  "([\\w-]+)(?:[/?#].*)?$": true,
  "([\\w-]+).*": true
 },
 "plainest": {
  "isSupported": true
 }
}
```

## 5. What it costs

- **Money:** none. No accounts beyond those planned, no API key, no outside calls.
- **Code:**
  - One small pure file of address rules, written and in the appendix.
  - `judge.ts`: one line (`mayBeForSchool` in place of `isAlone`).
  - `network.ts`: two rules.
  - Content script: `location.replace` for Shorts, the pause, the "14 minutes, you have 6" line. About a screenful. The pause needs to be told by the worker that the last video was claimed.
  - Contract: an optional `video` on claim and ask. Server first: the schema drops unknown fields, so a new laptop against an old server loses the code silently (PROVEN by reading: plain `z.object`).
  - Parent page: the card and the claim line.
- **Upkeep:** the addresses `/watch`, `/shorts/` and `youtu.be`. Nothing tied to YouTube's page layout.
- **Order:** 1. Faults 1 to 3 and the code field. 2. Shorts. 3. The pause. 4. The "you have 6" line. Stop after 2 if time is short.
- **Not worth doing:** hiding suggestions or comments with styling; judging whether a video is educational (`context/research/6.md`: nobody can, from the video); YouTube's API; a shelf of approved videos (`topics/blocking.md`), which is a second product.

## 6. How to prove it

**On a desktop computer:** the address tests in the appendix; then, with the existing `enforce-browser.ts` sites: a Short typed, linked and moved to inside the page lands on `/watch`; Back leaves it; with `/shorts` shut it stays shut; a press on the closed page reaches home with the code; a second video with no input is paused, and one reached by a click is not.

**On a real Chromebook with the child's account (before 0.2 is trusted):**

| | Do | Pass |
|---|---|---|
| **P1** | YouTube service off. Open youtube.com signed in | It plays. No birthday is asked. **If it asks, stop** |
| **P2** | Open a real set video from Classroom, and a teacher's plain link | Both play with Restricted Mode Moderate. Note any refused |
| **P3** | Look for the YouTube app in the launcher | Gone, or written on the parent page as unseen |
| **P4** | A Short from a message, then the Back key | One video; Back goes to the message |
| **P5** | Set video, For school, let it end, hands off for 10 minutes | Paused. No fun time gone |
| **P6** | Press next on the player, use the keyboard media key, a game controller | Click: not paused. The other two are a GUESS: they may pause once |

## 7. What it gives up

- **A child with a YouTube account of their own loses it here:** subscriptions, history, playlists, and Family Link's supervised YouTube if the family uses it. That is the biggest loss and nothing here mends it. If it matters more than one account, YouTube stays on devices signed in to that account.
- **Suggestions remain.** Restricted Mode misses things and also hides good ones.
- **A Short is still a Short.** A child can follow one after another from suggestions; only the swipe is gone. A Short at `/watch` also moves on by itself when it ends (run C), and outside school videos nothing pauses it.
- **How long one "For school" press lasts** if the parents chose "stays free" is still to be decided. Bedtime for homework, or listing YouTube as plain Fun, bounds it.
- **A film inside a Google slide** stays free (G37).
- **The pause can be beaten:** press play. It saves a child who was not looking, and does nothing against one who is.
- **The pause may annoy** when the child meant the next part to follow (a two-part lesson): one extra press.
- **Autoplay from fun to fun** still counts with nobody there. The same rule could cover it, if the parents prefer.
- **Restricted Mode hides all comments**, friendly ones too.
- **Signed-out YouTube shows adverts.** We do nothing about them.
- **No "yes" to one video** until `open-video` exists.

## 8. Open choices

1. YouTube: fun at times school (suggested), plain fun, or shut?
2. Shorts: one at a time (suggested), as the rest of YouTube, or shut?
3. Restricted Mode Moderate (suggested) or Strict?
4. Should a video that starts by itself during ordinary fun also pause once?

## Appendix: proposed address rules and the test

To run again: `cp -R leftajar-next/trial $COPY`, save the files below in it, then `cd $COPY` and
```
npx vitest run rules/test/zz-youtube.test.ts --maxWorkers=1 --disableConsoleIntercept
node yt-real.mjs     # run A
node yt-real2.mjs    # run C (needs yt-ext/)
node yt-real3.mjs    # run D (needs yt-ext2/)
node yt-rules.mjs    # run E (needs yt-ext2/)
```
(`$COPY` in the scripts stands for the copy's full path.) The browser scripts visit real YouTube, so their output will change as YouTube does.

`extension/src/enforce/youtube.ts (proposed)`

```ts
// What an address says about YouTube. No page is read and nothing is sent anywhere.
import { isAlone } from './address.ts';
const youtube = /(^|\.)youtube(-nocookie)?\.com$/;
// "videoseries" and "live_stream" are eleven characters too, and each is many videos.
const code = /^(?!videoseries$|live_stream$)[\w-]{11}$/;
const read = (url: string) => {
  try { const u = new URL(url.replace(/^blob:/, '')); return { u, host: u.hostname.replace(/\.$/, ''), parts: u.pathname.split('/').filter(Boolean) }; } catch { return null; }
};
export const isYouTube = (url: string): boolean => { const a = read(url); return a !== null && (youtube.test(a.host) || a.host === 'youtu.be'); };
/** The one video a page is, or null. Never the search words or anything else after "?". */
export function videoOf(url: string): string | null {
  const a = read(url);
  if (!a || !isYouTube(url)) return null;
  const [first, second] = a.parts;
  const found = a.host === 'youtu.be' ? first
    : first === 'watch' && a.parts.length === 1 ? a.u.searchParams.get('v')
    : first === 'shorts' || first === 'live' || first === 'embed' ? second : null;
  return found && code.test(found) ? found : null;
}
/** A Short is played as an ordinary video: one thing, with a length, and no endless list under it. */
export function shortAsVideo(url: string): string | null {
  const a = read(url);
  const id = a && youtube.test(a.host) && a.parts[0] === 'shorts' ? videoOf(url) : null;
  return id && 'https://www.youtube.com/watch?v=' + id;
}
/** The list with no end, asked for by itself. */
export function isSwipeFeed(url: string): boolean {
  const a = read(url);
  return a !== null && youtube.test(a.host) && /^(shorts|feed\/shorts)$/.test(a.parts.join('/'));
}
/** "For school" needs what isAlone() already asks (no playlist, no run of videos) AND, on YouTube, one video. */
export const mayBeForSchool = (url: string): boolean => isAlone(url) && (!isYouTube(url) || videoOf(url) !== null);
```

`rules/test/zz-youtube.test.ts`

```ts
import { expect, test } from 'vitest';
import { Ask, builtInSites, closest, describePage, reportableUrl, type RulesDraft } from '@leftajar/contract';
import { decide } from '../src/index.ts';
import { isAlone, onePage } from '../../extension/src/enforce/address.ts';
import { press } from '../../extension/src/enforce/claims.ts';
import { firstRules } from '../../parent/src/saving.ts';
import { isSwipeFeed, mayBeForSchool, shortAsVideo, videoOf } from '../../extension/src/enforce/youtube.ts';
import { readSite } from '../../parent/src/typed-site.ts';

const now = '2027-01-11T17:00:00Z'; // a Monday in term, 17:00
const draft = (kind: 'play' | 'just-play', more: Partial<RulesDraft> = {}): RulesDraft => ({ ...firstRules('Europe/London', '2026-12-23'), sites: [{ domain: 'youtube.com', path: null, kind }], ...more });
const rules = (d: RulesDraft) => ({ ...d, childId: 'juniper', version: 1, startsOn: '2026-12-23', savedBy: 'Alex', savedAt: now });
const funGone = { day: '2027-01-11', funSeconds: 3600, trustSeconds: 0 };
const ask = (url: string, d: RulesDraft) => decide({ url, now, rules: rules(d), orders: [], used: funGone, claim: null });
const vid = 'https://www.youtube.com/watch?v=aqz-KE-bpKQ';

test('which pages offer "For school" on a site listed "at times school"', () => {
  const urls = [vid, vid + '&list=PL1', 'https://www.youtube.com/', 'https://www.youtube.com/results?search_query=vikings', 'https://www.youtube.com/@somebody',
    'https://www.youtube.com/channel/UC1', 'https://www.youtube.com/c/somebody', 'https://www.youtube.com/playlist?list=PL1', 'https://www.youtube.com/shorts/abc123def45',
    'https://www.youtube.com/feed/subscriptions', 'https://www.youtube.com/hashtag/history', 'https://www.youtube.com/live/abc123def45', 'https://music.youtube.com/watch?v=aqz-KE-bpKQ',
    'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ', 'https://www.youtubekids.com/', 'https://www.youtubeeducation.com/embed/aqz-KE-bpKQ'];
  for (const url of urls) {
    const v = ask(url, draft('play'));
    console.log([url.replace('https://', ''), v.site, 'shut=' + v.shut, 'isAlone=' + isAlone(url), 'button=' + (v.buttons.includes('for-school') && isAlone(url)), 'key=' + onePage(url)].join('  '));
  }
});

test('a press on the closed page: what a parent is told', () => {
  // worker.ts: fromOurs() calls act(s, url, '', what), so the title is '' whenever the child is on not-open.html.
  const data = { claims: [] as any[] };
  const judged = { ...ask(vid, draft('play')), question: null, claim: null } as any;
  expect(judged.shut).toBe('no-time-left');
  press(data as any, { url: vid, title: '', judged, since: Date.parse(now) }, 'for-school', Date.parse(now));
  console.log('claim page sent home:', JSON.stringify(data.claims[0].claim.page), ' kept on the laptop:', data.claims[0].page.key);
  // worker.ts ask(): url = reportableUrl(url), title = that same ''.
  const made = Ask.parse({ id: crypto.randomUUID(), at: now, words: 'my teacher set it', kind: 'site', url: reportableUrl(vid), title: '' });
  console.log('ask sent home:', JSON.stringify({ url: (made as any).url, title: (made as any).title }));
  console.log('what the parent is offered for it:', JSON.stringify(readSite((made as any).url)));
});

test('a listed "Fun" YouTube, fun gone: no way in for a set video but all of YouTube', () => {
  console.log('just-play buttons:', JSON.stringify(ask(vid, draft('just-play')).buttons));
});

test('one claimed video, stays free: minutes it stays open after 17:00 (fun used up)', () => {
  const claim = { id: 'c', button: 'for-school' as const, from: now, to: '2027-01-12T04:00:00Z', pressedAt: now, finishedAt: null, words: null, page: describePage(vid, '', []) };
  let open = 0;
  for (let m = 0; m < 660; m++) {
    const v = decide({ url: vid, now: new Date(Date.parse(now) + m * 60000).toISOString(), rules: rules(draft('play')), orders: [{ id: 'o', by: 'Alex', at: now, what: { kind: 'stop-fun', from: now, to: '2027-01-12T04:00:00Z' } } as any], used: funGone, claim });
    if (!v.shut) open++;
  }
  console.log('open minutes with a parent\'s Stop fun in force:', open, 'of 660');
});

test('proposed address rules', () => {
  const Y = 'https://www.youtube.com';
  expect([shortAsVideo(Y + '/shorts/abc123def45'), shortAsVideo('https://m.youtube.com/shorts/abc123def45?feature=share'), shortAsVideo(Y + '/shorts'), shortAsVideo(Y + '/shorts/%2e%2e'), shortAsVideo('https://evil.example/shorts/abc123def45')])
    .toEqual([Y + '/watch?v=abc123def45', Y + '/watch?v=abc123def45', null, null, null]);
  expect([isSwipeFeed(Y + '/shorts'), isSwipeFeed(Y + '/shorts/'), isSwipeFeed(Y + '/feed/shorts'), isSwipeFeed(Y + '/shorts/abc123def45')]).toEqual([true, true, true, false]);
  const offered = ['/watch?v=aqz-KE-bpKQ', '/live/aqz-KE-bpKQ', '/shorts/aqz-KE-bpKQ', '/', '/results?search_query=x', '/@somebody', '/channel/UC1', '/c/x', '/playlist?list=1', '/hashtag/x', '/watch'].map((p) => mayBeForSchool(Y + p));
  expect(offered).toEqual([true, true, true, false, false, false, false, false, false, false, false]);
  const many = ['/embed/videoseries?list=PL1', '/embed/live_stream?channel=UC1', '/embed/aqz-KE-bpKQ?list=PL1'].map((p) => mayBeForSchool(Y + p));
  expect(many).toEqual([false, false, false]);
  expect([videoOf(Y + '/embed/videoseries?list=PL1'), videoOf(Y + '/embed/live_stream')]).toEqual([null, null]);
  expect([videoOf('https://youtu.be/aqz-KE-bpKQ?t=3'), videoOf('https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ'), mayBeForSchool('https://en.wikipedia.org/wiki/Vikings')]).toEqual(['aqz-KE-bpKQ', 'aqz-KE-bpKQ', true]);
});
```

`yt-ext/manifest.json`

```json
{
 "manifest_version": 3,
 "name": "Trial of two YouTube behaviours",
 "version": "1",
 "permissions": [
  "declarativeNetRequest"
 ],
 "host_permissions": [
  "*://*.youtube.com/*"
 ],
 "declarative_net_request": {
  "rule_resources": [
   {
    "id": "short",
    "enabled": true,
    "path": "rules.json"
   }
  ]
 },
 "content_scripts": [
  {
   "matches": [
    "*://*.youtube.com/*"
   ],
   "js": [
    "ran-on.js"
   ],
   "run_at": "document_start"
  }
 ]
}
```

`yt-ext/rules.json (the refused form, kept as run; use the yt-ext2 one)`

```json
[
 {
  "id": 1,
  "priority": 1,
  "action": {
   "type": "redirect",
   "redirect": {
    "regexSubstitution": "https://www.youtube.com/watch?v=\\1"
   }
  },
  "condition": {
   "regexFilter": "^https?://(?:www\\.|m\\.)?youtube\\.com/shorts/([\\w-]{11})(?:[/?#].*)?$",
   "resourceTypes": [
    "main_frame"
   ]
  }
 }
]
```

`yt-ext/ran-on.js`

```js
// A video that starts by itself, after a different one, is paused once. Nothing of YouTube's page is read but the address and <video>.
const video = () => (location.pathname === '/watch' ? new URLSearchParams(location.search).get('v') : null);
let input = -1e9, last = video();
for (const type of ['pointerdown', 'keydown']) addEventListener(type, (e) => { if (e.isTrusted) input = performance.now(); }, true);
document.addEventListener('playing', (e) => {
  const now = video();
  if (!(e.target instanceof HTMLVideoElement) || !now) return;
  if (last && now !== last && performance.now() - input > 5000) { e.target.pause(); document.documentElement.dataset.leftajarPaused = now; }
  last = now;
}, true);
```

`yt-ext2/manifest.json (with bg.js holding one comment line)`

```json
{
 "manifest_version": 3,
 "name": "Trial of two YouTube behaviours",
 "version": "1",
 "permissions": [
  "declarativeNetRequest"
 ],
 "host_permissions": [
  "*://*.youtube.com/*"
 ],
 "declarative_net_request": {
  "rule_resources": [
   {
    "id": "short",
    "enabled": true,
    "path": "rules.json"
   }
  ]
 },
 "background": {
  "service_worker": "bg.js"
 }
}
```

`yt-ext2/rules.json (the working rule)`

```json
[
 {
  "id": 1,
  "priority": 1,
  "action": {
   "type": "redirect",
   "redirect": {
    "regexSubstitution": "https://www.youtube.com/watch?v=\\1"
   }
  },
  "condition": {
   "regexFilter": "^https?://(?:www\\.|m\\.)?youtube\\.com/shorts/([\\w-]+).*",
   "resourceTypes": [
    "main_frame"
   ]
  }
 }
]
```

`yt-real.mjs`

```js
// Signed-out visits to real YouTube in Playwright's Chromium. One page at a time, nothing signed in, cookies rejected, profile thrown away.
import { chromium } from 'playwright';
const say = (...a) => console.log(...a);
const browser = await chromium.launch({ channel: 'chromium', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function fresh(headers) {
  const context = await browser.newContext({ locale: 'en-GB', timezoneId: 'Europe/London', viewport: { width: 1366, height: 768 }, ...(headers ? { extraHTTPHeaders: headers } : {}) });
  const page = await context.newPage();
  await page.goto('https://www.youtube.com/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await wait(3000);
  const no = page.getByRole('button', { name: /reject all|reject the use/i }).first();
  if (await no.count()) { await no.click({ timeout: 10000 }).catch(() => {}); await wait(4000); say('cookies: rejected'); } else say('cookies: no dialog, at', new URL(page.url()).host);
  return { context, page };
}
const state = (page) => page.evaluate(() => {
  const v = document.querySelector('video.html5-main-video') || document.querySelector('video');
  return { path: location.pathname + location.search.replace(/&.*/, ''), seconds: v ? Math.round(v.duration) : null, at: v ? Math.round(v.currentTime) : null, playing: !!v && !v.paused,
    error: document.querySelector('.ytp-error-content-wrap-reason, yt-playability-error-supported-renderers')?.textContent?.trim().slice(0, 160) || null,
    autoplayToggle: document.querySelector('.ytp-autonav-toggle-button')?.getAttribute('aria-checked') ?? null };
});
try {
  let { context, page } = await fresh();
  let shortId;
  say('1 bare /shorts ->');
  await page.goto('https://www.youtube.com/shorts/', { waitUntil: 'domcontentloaded' }); await wait(6000);
  say('  ', JSON.stringify(await state(page)));
  const id = /\/shorts\/([\w-]{11})/.exec(page.url())?.[1];
  shortId = id;
  if (id) {
    await page.keyboard.press('ArrowDown'); await wait(3000);
    say('2 ArrowDown in the Shorts player changes the address:', !page.url().includes(id));
    await page.goto('https://www.youtube.com/watch?v=' + id, { waitUntil: 'domcontentloaded' }); await wait(7000);
    say('3 the same Short at /watch:', JSON.stringify(await state(page)));
    const before = page.url();
    await page.mouse.wheel(0, 2000); await page.keyboard.press('ArrowDown'); await wait(3000);
    say('   after wheel and ArrowDown the address is unchanged:', page.url() === before);
  } else say('  no Short id seen; steps 2 and 3 not run');
  await page.goto('https://www.youtube.com/watch?v=aqz-KE-bpKQ', { waitUntil: 'domcontentloaded' }); await wait(8000);
  say('4 an ordinary video:', JSON.stringify(await state(page)));
  await page.evaluate(() => {
    window.__sameDocument = true; window.__gesture = 0; window.__ended = 0; window.__moves = [];
    for (const t of ['pointerdown', 'keydown']) addEventListener(t, (e) => { if (e.isTrusted) window.__gesture = Date.now(); }, true);
    document.addEventListener('ended', (e) => { if (e.target.tagName === 'VIDEO') window.__ended = Date.now(); }, true);
    const v = document.querySelector('video'); v.currentTime = v.duration - 3; v.play();
  });
  await wait(25000);
  say('5 left alone at the end of that video:', JSON.stringify(await state(page)));
  say('  ', JSON.stringify(await page.evaluate(() => ({ sameDocument: !!window.__sameDocument, trustedInputSeen: window.__gesture > 0, endedSeen: window.__ended > 0 }))));
  await context.close();
  ({ context, page } = await fresh({ 'YouTube-Restrict': 'Strict' }));
  await page.goto('https://www.youtube.com/watch?v=aqz-KE-bpKQ', { waitUntil: 'domcontentloaded' }); await wait(8000);
  await page.mouse.wheel(0, 1500); await wait(5000);
  say('6 Strict header:', JSON.stringify(await state(page)));
  say('   comments area says:', JSON.stringify(await page.evaluate(() => document.querySelector('ytd-comments')?.innerText?.trim().slice(0, 160) ?? null)));
  await context.close();
  // The same, with the two-file trial extension loaded.
  const withUs = await chromium.launchPersistentContext('$COPY/yt-profile', { channel: 'chromium', headless: true, locale: 'en-GB', viewport: { width: 1366, height: 768 },
    args: ['--disable-extensions-except=$COPY/yt-ext', '--load-extension=$COPY/yt-ext', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  try {
    const p = await withUs.newPage();
    await p.goto('https://www.youtube.com/', { waitUntil: 'domcontentloaded' }); await wait(3000);
    const no2 = p.getByRole('button', { name: /reject all|reject the use/i }).first();
    if (await no2.count()) { await no2.click({ timeout: 10000 }).catch(() => {}); await wait(4000); }
    if (shortId) {
      await p.goto('https://www.youtube.com/shorts/' + shortId, { waitUntil: 'domcontentloaded' }); await wait(6000);
      say('7 with the rule, /shorts/' + shortId + ' lands on:', JSON.stringify(await state(p)));
    }
    await p.goto('https://www.youtube.com/watch?v=aqz-KE-bpKQ', { waitUntil: 'domcontentloaded' }); await wait(8000);
    await p.evaluate(() => { window.__sameDocument = true; const v = document.querySelector('video'); v.currentTime = v.duration - 3; v.play(); });
    await wait(25000);
    const first = await state(p); await wait(6000); const later = await state(p);
    say('8 with the script, left alone at the end:', JSON.stringify(first), '6 s later at', later.at, 'paused by us:', await p.evaluate(() => document.documentElement.dataset.leftajarPaused ?? null));
    await p.locator('#movie_player video').click({ timeout: 8000 }).catch((e) => say('   click failed', e.message.split('\\n')[0])); await wait(5000);
    say('9 one click on the player:', JSON.stringify(await state(p)));
  } finally { await withUs.close(); }
} finally { await browser.close(); }
```

`yt-real2.mjs`

```js
// Signed out, cookies rejected, throwaway profiles. (1) Does a redirect rule still act once YouTube's service worker is in? (2) What starts by itself?
import { chromium } from 'playwright';
import { rmSync } from 'node:fs';
const say = (...a) => console.log(...a);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SHORT = 'tOFekzy2Xq4';
async function open(name, { ext = true, sw = 'allow' } = {}) {
  const dir = '$COPY/p-' + name;
  rmSync(dir, { recursive: true, force: true });
  const context = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, locale: 'en-GB', viewport: { width: 1366, height: 768 }, serviceWorkers: sw,
    args: [...(ext ? ['--disable-extensions-except=$COPY/yt-ext', '--load-extension=$COPY/yt-ext'] : []), '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  await wait(1500);
  return { context, page: await context.newPage(), dir };
}
async function go(page, url) { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch((e) => say('  goto:', e.message.split('\n')[0])); await wait(5000); }
async function reject(page) { const b = page.getByRole('button', { name: /reject all|reject the use/i }).first(); if (await b.count()) { await b.click({ timeout: 8000 }).catch(() => {}); await wait(4000); } }
const controlled = (page) => page.evaluate(() => !!navigator.serviceWorker?.controller).catch(() => null);
const where = (page) => { const u = new URL(page.url()); return u.host + u.pathname + u.search.slice(0, 16); };
for (const sw of ['allow', 'block']) {
  const { context, page, dir } = await open('sw-' + sw, { sw });
  try {
    await go(page, 'https://www.youtube.com/shorts/' + SHORT);
    say(sw, 'A first ever visit to /shorts/<id> lands on', where(page));
    await reject(page);
    await go(page, 'https://www.youtube.com/'); await go(page, 'https://www.youtube.com/');
    say(sw, 'B home page: controlled by a service worker =', await controlled(page));
    await go(page, 'https://www.youtube.com/shorts/' + SHORT);
    say(sw, 'C /shorts/<id> again lands on', where(page), ' controlled =', await controlled(page));
  } finally { await context.close(); rmSync(dir, { recursive: true, force: true }); }
}
for (const ext of [false, true]) {
  const { context, page, dir } = await open('auto-' + ext, { ext, sw: 'allow' });
  try {
    await go(page, 'https://www.youtube.com/'); await reject(page);
    await go(page, 'https://www.youtube.com/watch?v=' + SHORT);
    const first = where(page);
    await page.evaluate(() => { window.__sameDocument = true; });
    await wait(50000);
    const look = () => page.evaluate(() => { const v = document.querySelector('video.html5-main-video'); return { sameDocument: !!window.__sameDocument, playing: !!v && !v.paused, at: v ? Math.round(v.currentTime) : null, seconds: v && Math.round(v.duration), pausedByUs: document.documentElement.dataset.leftajarPaused ?? null }; });
    say('D script=' + ext, 'started', first, '; 50 s later, hands off:', where(page), JSON.stringify(await look()));
    await wait(5000);
    say('  5 s more:', JSON.stringify(await look()));
    if (ext) { await page.locator('#movie_player video').click({ timeout: 8000 }).catch((e) => say('  click:', e.message.split('\n')[0])); await wait(4000); say('E one click:', where(page), JSON.stringify(await look())); }
  } finally { await context.close(); rmSync(dir, { recursive: true, force: true }); }
}
```

`yt-real3.mjs`

```js
// Is Chrome willing to take the rule, and does it act with and without YouTube's service worker?
import { chromium } from 'playwright';
import { rmSync } from 'node:fs';
const say = (...a) => console.log(...a);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const sw of ['allow', 'block']) {
  const dir = '$COPY/p3-' + sw; rmSync(dir, { recursive: true, force: true });
  const context = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, locale: 'en-GB', serviceWorkers: sw,
    args: ['--disable-extensions-except=$COPY/yt-ext2', '--load-extension=$COPY/yt-ext2', '--mute-audio'] });
  try {
    const bg = context.serviceWorkers().find((w) => w.url().startsWith('chrome-extension:')) ?? await context.waitForEvent('serviceworker', { timeout: 8000 }).catch(() => null);
    if (bg) say(sw, 'rule:', JSON.stringify(await bg.evaluate(async (res) => ({
      asFirstWritten: await chrome.declarativeNetRequest.isRegexSupported({ regex: res[0], requireCapturing: true }),
      asRewritten: await chrome.declarativeNetRequest.isRegexSupported({ regex: res[1], requireCapturing: true }),
      rulesets: await chrome.declarativeNetRequest.getEnabledRulesets() }), ["^https?://(?:www\\.|m\\.)?youtube\\.com/shorts/([\\w-]{11})(?:[/?#].*)?$", "^https?://(?:www\\.|m\\.)?youtube\\.com/shorts/([\\w-]+).*"])));
    else say(sw, 'no extension worker seen');
    const page = await context.newPage();
    await page.goto('https://www.youtube.com/', { waitUntil: 'domcontentloaded' }).catch((e) => say(e.message.split('\n')[0])); await wait(4000);
    const no = page.getByRole('button', { name: /reject all|reject the use/i }).first();
    if (await no.count()) { await no.click({ timeout: 8000 }).catch(() => {}); await wait(4000); }
    await page.goto('https://www.youtube.com/', { waitUntil: 'domcontentloaded' }).catch(() => {}); await wait(5000);
    say(sw, 'controlled by a service worker:', await page.evaluate(() => !!navigator.serviceWorker?.controller).catch(() => '?'));
    await page.goto('https://www.youtube.com/shorts/tOFekzy2Xq4', { waitUntil: 'domcontentloaded' }).catch((e) => say(e.message.split('\n')[0])); await wait(6000);
    const u = new URL(page.url()); say(sw, '/shorts/<id> lands on', u.pathname + u.search.slice(0, 16));
  } finally { await context.close(); rmSync(dir, { recursive: true, force: true }); }
}
```

`yt-rules.mjs`

```js
// The trial's own compile(), one "For school" claim on a video, handed to a real Chromium as the trial's apply() would.
import { chromium } from 'playwright';
import { rmSync } from 'node:fs';
import { compile } from './extension/src/enforce/network.ts';
const say = (...a) => console.log(...a);
const now = Date.parse('2027-01-11T17:00:00Z');
const judge = { rules: {}, broken: false, sites: [{ domain: 'youtube.com', path: null, kind: 'play' }], of: () => ({ shut: null }) };
const claim = (url, key) => ({ orders: [], claims: [{ claim: { finishedAt: null }, page: { key, url } }] });
const video = compile(claim('https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'youtube.com/watch?v=aqz-KE-bpKQ'), judge, now, 'chrome-extension://x/not-open.html');
const none = compile({ orders: [], claims: [] }, judge, now, 'chrome-extension://x/not-open.html');
const mine = video.now.at(-1);
say('claim rule:', mine.condition.regexFilter);
const dir = '$COPY/p4'; rmSync(dir, { recursive: true, force: true });
const context = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, args: ['--disable-extensions-except=$COPY/yt-ext2', '--load-extension=$COPY/yt-ext2'] });
try {
  const bg = context.serviceWorkers().find((w) => w.url().startsWith('chrome-extension:')) ?? await context.waitForEvent('serviceworker', { timeout: 10000 });
  say('Chromium', context.browser()?.version() ?? await bg.evaluate(() => navigator.userAgent.match(/Chrome\/[\d.]+/)?.[0]));
  say(JSON.stringify(await bg.evaluate(async ({ mine, without, withClaim }) => {
    const dnr = chrome.declarativeNetRequest;
    const update = async (rules) => {
      try { await dnr.updateSessionRules({ removeRuleIds: (await dnr.getSessionRules()).map((r) => r.id), addRules: rules }); return 'taken, ' + (await dnr.getSessionRules()).length + ' rules held'; }
      catch (e) { return 'REFUSED: ' + String(e.message).slice(0, 200) + ' | ' + (await dnr.getSessionRules()).length + ' rules held'; }
    };
    return {
      isRegexSupported: await dnr.isRegexSupported({ regex: mine.condition.regexFilter, isCaseSensitive: true }),
      listWithoutClaim: await update(without),
      listWithOneVideoClaim: await update(withClaim),
      plainerRule: await dnr.isRegexSupported({ regex: '^https?://(www\\.|m\\.)?youtube\\.com/watch\\?(.*&)?v=aqz-KE-bpKQ', isCaseSensitive: true }),
      shorts: Object.fromEntries(await Promise.all(['{11})(?:[/?#].*)?$', '{11}).*', '+)(?:[/?#].*)?$', '+).*'].map(async (end) => ['([\\w-]' + end,
        (await dnr.isRegexSupported({ regex: '^https?://(?:www\\.|m\\.)?youtube\\.com/shorts/([\\w-]' + end, requireCapturing: true })).isSupported]))),
      plainest: await dnr.isRegexSupported({ regex: '[?&]v=aqz-KE-bpKQ', isCaseSensitive: true }),
    };
  }, { mine, without: none.now, withClaim: video.now }), null, 1));
} finally { await context.close(); rmSync(dir, { recursive: true, force: true }); }
```

