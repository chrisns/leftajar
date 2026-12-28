# Plan: YouTube on the managed laptop

Written 22 December 2026. Nothing here has been run, set or tried on a laptop.

**PROVEN** = read in our own code. **DOCUMENTED** = a vendor or legal page says so. **GUESS** = needs a test. Pages [1] to [5] were opened again for this plan on 22 December 2026, through a summarising tool; other claims come from the earlier research.

## Verdict: try first

Two Google settings, three lines in the sites list, one small patch, then one sitting on a real Chromebook. If the sitting fails, YouTube is **closed** on the laptop. That is a good answer, not a failure.

**Do not build:** a shelf of picked videos, a feed-hider, an autoplay pause, advert counting, or anything that reads watch history. "When to look again" says what would change that.

**Never:**
- Never approve the Android YouTube app. It escapes our list, clock and pictures, and Strict does not reach it [3]. DOCUMENTED for Strict.
- Never treat "YouTube off" in Google Admin as a block. Our list is the block.
- Never put `youtube.com` in Chrome's `URLBlocklist`. It is one way to close the site, but a parent could not then open it from our page, and it might break videos inside school pages. GUESS.
- Never use a DNS service that forces YouTube's Restricted Mode. It would act at home only, and could break school videos there. GUESS.

## Background

Leftajar is a Chrome extension forced on by a free managed Google account, plus a home server and a parent page. 0.1 takes pictures. **0.2 adds limits and blocking.** Until 0.2 is proven a child stays on Family Link, so nothing here is urgent.

| Fact | Label |
|---|---|
| Supervised YouTube and the under-18 mode are not offered to an account like ours | DOCUMENTED |
| With the YouTube service off, a non-school user can still watch, much like someone signed out [1]. Another YouTube page describes a refusal. Ours has not been seen | DOCUMENTED, unsettled |
| With it on, Admin's setting beats Chrome's for a signed-in user, even if looser. It does not apply when signed out, and restrictions need the service on [2]. So "on" may weaken Strict and "off" should not | DOCUMENTED, then GUESS |
| `ForceYouTubeRestrict` at 2 is Strict. The child cannot lower it [3]. Strict hides comments [4]. It is a coarse sieve, not a promise | DOCUMENTED |
| Chrome does not send Strict to `youtube-nocookie.com` | DOCUMENTED in source, effect untested |
| Our list judges a tab's own address, not a frame inside it. So videos in school pages play whatever the list says | PROVEN, `network.ts` |
| Draft UK rules would stop under-16s having **accounts** on listed services from 26 May 2027 [5]. Watching signed out is not covered | DOCUMENTED, still a draft |

## Smallest useful version

**For every child:** YouTube service **off** in Admin, Strict **on** in Chrome. Then one of these:

| Site | Child allowed YouTube | Child not allowed | Why |
|---|---|---|---|
| `youtube.com` | Fun, at times school (`play`) | Closed | `play` lets one video be claimed "For school" |
| `youtube.com/shorts` | Closed | Closed | The endless swipe. Keep it closed either way, so that a parent opening YouTube for an hour does not open Shorts. The same clip still opens as an ordinary video (GUESS) |
| `youtube-nocookie.com` | no line, see below | no line | Counts as YouTube, once the mending below has landed |
| `youtu.be` | `neutral` | `neutral` | Only passes the link on (GUESS). YouTube's own line then decides |

**The code moved while this was written.** On 22 December the uncommitted 0.2 trial copy of `contract/src/sites.ts` (`oneName`) began to treat `youtube-nocookie.com` as YouTube. It also keeps `accounts.youtube.com` open, a step of every Google sign-in that a closed YouTube line would otherwise shut. The frozen copy has neither. Search that file for `oneName` and `accounts.youtube.com`. **If either is missing, do not close YouTube for a real child yet.**

One idea was to list `youtubeeducation.com` as school. **Leave it out:** it does nothing for a video inside Classroom. For a child who overuses "For school", list `youtube.com` as plain Fun. A set video then needs a parent.

## Steps, in order

**0. Ask question 1 below.** If the child does not watch YouTube on the laptop, it is Closed: skip Y1, Y2 and Y4.

**1. Google settings, in the guide.** Files: `leftajar/INSTALL.md` and the 0.2 install guide.
- YouTube off is **already written** in step 1 of `docs/future/google-account-ages/PLAN.md`, with birthdays and other services. Apply that. Do not write a second version.
- The unit is `Trial` in today's guide, and `Leftajar` once the planned change to it is applied. A setting on `Trial` alone does not reach a real child.
- Replace the paragraph starting "Before a real child uses an account like this, also decide on" with:

> **Needed before a real child uses an account like this:** `ForceGoogleSafeSearch` = `true` and `ForceYouTubeRestrict` = `2` (Strict). Set them on the same unit as the rest of our policies, never at the top. Google leaves both off outside schools. Check both in `chrome://policy`. YouTube also needs its service turned off: see "Keep Google from closing the account over age".

**2. Prove it before any code: Y1 to Y4.** They need only 0.1. If Y1 fails, YouTube is Closed. The patch is still worth having, because it lists Shorts and `youtu.be` correctly when a parent opens YouTube for a while.

**3. First list.** All in the 0.2 trial copy (run the merge's `pack.ts` afterwards, or the work is lost). Apply **T19.1** with **NP1** and **NE9** first. T19.1 lists YouTube as fun but **leaves out Shorts and `youtu.be`**. If `oneName` is there, remove T19.1's `nocookie` line as below: a parent who closes YouTube could forget it, and it would stay open. If not, keep that line. Then:

```diff
--- a/parent/src/saving.ts   (after T19.1, in firstSites)
-  { domain: 'youtube.com', path: null, kind: 'play' }, { domain: 'youtube-nocookie.com', path: null, kind: 'just-play' },
+  { domain: 'youtube.com', path: null, kind: 'play' }, // its other name comes with it: see oneName() in the contract
+  { domain: 'youtube.com', path: '/shorts', kind: 'closed' }, { domain: 'youtu.be', path: null, kind: 'neutral' },
--- a/parent/src/sheets/limits.ts   (the line T19.1 adds)
-These sites start as fun: ${rules.sites.map(siteWords).join(', ')}.
+These sites start as fun: ${rules.sites.filter((s) => s.kind === 'play' || s.kind === 'just-play').map(siteWords).join(', ')}. YouTube Shorts starts closed.
--- a/parent/src/typed-site.ts
-  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(domain) && (domain.endsWith('youtu.be') || parsed.pathname === '/watch')) {
+  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(domain) && (domain.endsWith('youtu.be') ? parsed.pathname !== '/' : parsed.pathname === '/watch')) {
```

**The third edit must go with the first.** Without it, **Change** on the `youtu.be` line opens `youtube.com` instead, and saving would make all of YouTube free. PROVEN by reading `sites.ts` and `typed-site.ts`. Together they also avoid NP13 (a `youtu.be` ask that cannot be approved) for new lists. No new kind, route, message or database step.

**4. Set the child's list.** A parent, on **Homework and other sites**. The first save gives the "allowed" column. For a child who is not allowed, change `youtube.com` to Closed. If limits were saved before step 3, add the lines by hand, after the `typed-site.ts` edit is live.

**5. The rest of the sitting:** Y5 to Y8, once 0.2 is on the test laptop. Correct the guide with what was really seen.

**6. Set-up day, for a child allowed YouTube.** Turn the player's Autoplay off by hand. Say: "Pause before you walk away. A video left playing uses your fun time."

## Tests

**Fail today.** Add to `parent/test/judge.test.ts`. The first goes inside "a site is replaced", after T19.1's own `kindOf`:

```ts
expect(['https://www.youtube.com/shorts/a', 'https://m.youtube.com/watch?v=1', 'https://youtu.be/abc'].map(kindOf)).toEqual(['closed', 'play', 'neutral']);
```
```ts
// in "typed addresses"
expect(words('youtu.be')).toEqual(['youtu.be']); // today: youtube.com
expect(words('https://youtu.be/abc')).toEqual(['youtube.com']); // must not change
```
And in `leftajar` and the 0.2 trial copy: `grep -c 'ForceYouTubeRestrict. = .2' INSTALL.md` prints 0, and should print 1.

**A guard, should pass today (by reading, not run).** In `extension/test/enforce/shutting.test.ts`: `juniper` with `youtu.be` as `neutral` and no fun left. `routed('https://youtu.be/abc')` stays as it is, and `routed(video)` is still `notOpen(video)`.

**On a real Chromebook**, by a parent, pretend child in `Trial`. Make the settings two days before. If anything asks for an age, close it and submit nothing. Y1 to Y4 need only 0.1.

| | Do | Pass |
|---|---|---|
| **Y1** | `chrome://policy`, then youtube.com. Search, and play ten ordinary videos over two days | Videos play. Restricted Mode is on and locked. No comments. No age question, no "not a bot" wall. **Refused or walled: use Closed** |
| **Y2** | Note whether Home is empty, and whether Shorts show in search | Nothing to pass. Write it down |
| **Y3** | Open a real video from a school page, one in Slides, and one on the Childline site | All play. **If Strict stops a help or school video, set 1 (Moderate) and repeat Y1** |
| **Y4** | Autoplay off. Sign out and in, restart, look a day later | Still off. If not, say so in the guide |
| **Y5** | 0.2. Tap a Shorts tile in search and on a channel | Covered within two seconds, no sound left playing |
| **Y6** | 0.2. Paste a `youtu.be` link with fun left, then with none | Opens the video, then shows the closed page. "For school" opens that one video only |
| **Y7** | 0.2. Child not allowed: youtube.com, then a school page with a video in it. Then sign out and in, and sign in to a test school account if there is one | Closed, then plays. **Sign-in completes** |
| **Y8** | 0.2. A parent opens youtube.com for one hour from their phone, for the Y7 child | Opens within a minute or two, Shorts stays closed, and it all shuts by itself |

**Gate for a real child on YouTube:** Y1 and Y3 to Y6 passed. For Closed: Y3, Y7 and Y8.

## What needs a parent

1. **Does the child watch YouTube on the laptop at all?** If it is mostly the TV, choose Closed and stop here. For the TV, see `docs/future/tv-streaming/PLAN.md` (the parent code). Start its tally, two school weeks, **before** closing YouTube on the laptop. (A project ruling, 22 December 2026, to match `../tv-streaming/PLAN.md`.)
2. **For each child: allowed, or closed?** The suggestion is closed, unless the child would miss it. The research says closed below 10.
3. **A teacher's link, for a child on Closed.** The parent page cannot open one video, only all of YouTube for a time. Is an hour, sitting with the child, good enough? Probably.
4. **Playlists and subscriptions** stay on the old account. With the service off, nothing new is saved. Accept?

## Cost, privacy, undoing it

- **Running cost: £0.** No server load, storage or model. About an hour of set-up and one sitting. Expect adverts: this account cannot buy Premium.
- **Privacy: a little better.** Signed out, Google keeps no history on the child's account. It can still use cookies. We collect nothing new: titles and minutes, never the part after "?". A Childline **video on YouTube** is pictured like any page (an accepted gap). The Childline site never is. Closing YouTube does not touch help sites. Tell the child what is shut and why.
- **Known holes:** a video inside Slides counts as homework, and the picture shows it. A second Google account added in the browser might sign in to YouTube (GUESS). The list, clock and pictures still apply.
- **Undo:** change the lines on the sites page, from today. In Admin choose **Inherit** for the service, and unset the policy. Allow two days. No wipe, nothing deleted.

## When to stop, and when to look again

- **Stop at Closed** if Y1 fails, or if a "not a bot" wall appears twice in a week. A child cannot answer it.
- **Do not turn the service on to mend a fault.** It brings back the account risk. If a parent insists, set Strict in Admin too, and test it **signed in**.
- **Early May 2027:** read Ofcom's list, due by 7 May [5]. If every child is signed out or closed, there is nothing to do. YouTube Kids is unsettled, so do not make it the only fallback.

| Build only if | Then |
|---|---|
| A walked-away video empties the day twice in a month | One rule for every play site: playing, no touch for 30 minutes, ask "Still watching?" and stop the clock. Ask the parents first. Until then give the time back |
| A child on Closed misses it, and parents have opened YouTube for them four times in a month | A shelf of single videos. Start from "D: the shelf" in the research, after testing it on a network with no YouTube filter |
| Parents often cannot tell which video it was | One optional field with the video's ID. Tell the child first |

## Links

1. Google, YouTube on or off, updated 17 December 2026: https://knowledge.workspace.google.com/admin/users/access/turn-youtube-on-or-off-for-users?hl=en
2. Google, YouTube settings, updated 17 December 2026: https://knowledge.workspace.google.com/admin/youtube/manage-your-organizations-youtube-settings
3. Chromium, `ForceYouTubeRestrict`, undated: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceYouTubeRestrict.yaml
4. YouTube, Restricted Mode, undated: https://support.google.com/youtube/answer/174084?hl=en
5. Draft regulations, laid 8 December 2026: https://www.legislation.gov.uk/ukdsi/2027/9780348289893
