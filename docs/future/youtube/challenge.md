# Challenge: YouTube on a managed account

22 December 2026. Checks `research.md` beside this file. I opened its main sources as raw pages and raw Chromium source, not through a summarising tool, and read the frozen 0.2 code. All links were opened that day unless marked. Nothing was run or tried on a laptop.

Labels: **PROVEN** = read in our code or in our own VM results. **DOCUMENTED** = a primary source says so. **REPORTED** = press, blog or vendor. **GUESS** = my reasoning.

## Verdict

The direction is right: treat YouTube as a website, shut `/shorts`, never rely on a supervised account. **The recommended set-up is not.** It recommends option A (signed in, Strict by Chrome policy) and leaves option B (YouTube off in Google Admin, so the child is treated as signed out) as something to test. Turn that round:

> **For a child allowed YouTube: turn the YouTube service off in Google Admin now, keep `ForceYouTubeRestrict` at 2, list YouTube as play, shut `/shorts`. For a child not allowed it: the same, but list YouTube as closed.**

Three reasons, strongest first:

1. Signed in, Google Admin's YouTube setting may cancel Chrome's Strict. By Google's own note that setting applies only while the YouTube service is on, so with it off only Chrome's Strict is left. DOCUMENTED for Workspace, GUESS for Cloud Identity.
2. `future/google-account-ages/research.md` tells us to turn YouTube off anyway, to avoid a birthday prompt that could lose the account.
3. It is where the May 2027 rules would push us.

It costs nothing and needs no new build (known faults: section 7). It still needs one sitting on a real Chromebook before a child relies on it.

## What is wrong or out of date

### 1. "The sources disagree" about YouTube off in Admin. On our kind of account they mostly agree. (High)

The research sets YouTube Help against a reseller's blog and calls the answer unknown. It missed Google's own page for the switch, [Turn YouTube on or off for users](https://knowledge.workspace.google.com/admin/users/access/turn-youtube-on-or-off-for-users?hl=en), updated 17 December 2026. DOCUMENTED:

- With the service off, users can still use YouTube but cannot use or save information, much like someone signed out.
- Being shut out of youtube.com altogether is described there for **Education** accounts only.

So Google's own page backs the blog. The refusal message in YouTube Help is real, but that page does not say which editions see it. "Never count the switch as a block" is right, and is now DOCUMENTED, not a guess. **Option B should be the starting plan, not an experiment.** Whether a Cloud Identity account gets the ordinary behaviour or the refusal page still has to be seen once. If it gets the refusal page, B becomes C, which fails safe.

### 2. Option A's Strict may not hold for a signed-in child. (High)

The research records that Admin settings beat device settings for signed-in users, then recommends A on Chrome policy alone and never joins the two. [Google's page](https://knowledge.workspace.google.com/admin/youtube/manage-your-organizations-youtube-settings) (updated 17 December 2026) says, DOCUMENTED:

- Admin settings override network **or device** settings, even when Admin is looser: its example has Strict on the network and the user getting Moderate.
- A user given "Unrestricted" can browse all of YouTube when signed in.
- Restrictions apply only once a tick-box is set, only while the service is on, and, by its own note, only to an Education account.

What Cloud Identity Free gets with that box untouched is not stated. Chrome's policy text promises that Strict is always active, so the two pages conflict. Either way "one policy, no build" is unproven for A.

**And the research's test 1 would miss it: it checks Strict signed out only.** It would pass, and A would then run signed in.

If a parent ever wants A, set Strict in Admin as well as in Chrome (`topics/blocking.md` section 6 already said to set both the same), and test it signed in.

### 3. It contradicts the account-safety report. (High)

`future/google-account-ages/research.md` says to turn all extra Google services off for the children, YouTube named, because Google lists "underage" as a reason for suspending a managed account and a typed birthday can trigger it. Option A turns YouTube back on. The research never mentions this. The dates table waits until 26 May 2027 to move to B or C. **Do it before a real child uses the account.** Whether YouTube itself asks for a birthday is a GUESS in that report too, so this is a cheap precaution, not a proven danger.

### 4. "No API gives watch history" is out of date. (Low, the conclusion stands)

The YouTube Data API does not. Google's [Data Portability API](https://developers.google.com/data-portability/schema-reference/my_activity) does: its activity records include YouTube "Watched" entries with the address, and [the UK is on its list](https://support.google.com/accounts/answer/14452558?hl=en). DOCUMENTED. `future/tv-streaming/research.md` already found this.

It still does not help here. Google's [overview](https://developers.google.com/data-portability/user-guide/overview) (updated 20 November 2024) says it does not support users under 18. Managed accounts may also be refused unless the administrator has allowed it, and with YouTube off there is no history to fetch. Keep our own record. Correct the reason.

### 5. "Chrome policy already does it everywhere" is wrong by the research's own evidence. (Medium)

That is the reason given for ruling out DNS. But the research also says, correctly, that Chrome does not send the Strict header to `youtube-nocookie.com`. I confirmed that in the raw source: `IsCanonicalHostYoutubeHostname` matches only the name `youtube` plus a country ending.

It missed the page that explains the gap. [Google's network guide](https://knowledge.workspace.google.com/admin/youtube/control-youtube-content-available-to-users?hl=en) (updated 17 December 2026) lists `www.youtube-nocookie.com` among the hosts to be sent the header or pointed at the restricted address. DOCUMENTED. So the bare player **can** be restricted. Chrome simply does not ask it to. Two results:

- **The shelf advice is fragile.** "The parent's choice should win" holds only while no DNS or network filter restricts that host. A family DNS service that forces Restricted Mode would break approved videos at home and not elsewhere, which would be baffling. The choice in `topics/blocking.md` leaves YouTube alone, so it is safe. Do not swap it for one that does not.
- **The gap could be closed by one rule of ours** that adds the same header to that host. GUESS that Chrome accepts it. **Not worth building now:** those frames show a video some site's owner chose. Look again if test 3 plays something the parents object to.

It also settles one of the research's guesses: Google gives headers and DNS as the way to restrict signed-out users, so Strict working signed out is DOCUMENTED.

### 6. The autoplay fault is real, not new, and the suggested fix covers half of it. (Medium)

- `swarm/redteam/1.md` already reports it, as "walks off with a film playing". It should not be counted as a new find.
- The suggested rule acts only when a **new** video starts by itself. A two-hour film, a ten-hour loop or a live stream drains the day in exactly the same way and never triggers it.
- The help page's 4 hours is DOCUMENTED. Blogs say 30 to 60 minutes on computers. REPORTED, and they disagree.
- The rule could be built: in our ChromeOS VM, Chrome reported idle 15 seconds after the last key while a video played on (PROVEN, `docs/vm-platform-tests.md` section 10).

**Do not build it yet.** The most a child can lose is that day's play time, and a parent can already give time back. Turn Autoplay off on set-up day and tell the child "pause before you walk away". If it still bites twice in a month, build one plain rule for every play site: something playing, nobody touching for 30 minutes, ask "Still watching?" and stop the clock until they tap. It would interrupt a film once each half hour. That is a parents' choice, so ask them. 30 is a GUESS.

### 7. "No build is needed" skips known faults. (Low)

Listing YouTube as play is right. But known items in `swarm/FIX-QUEUE.md` touch it: NE9 (a "For school" claim kept alive by YouTube), NE16 (claiming the front page) and NP13 (`youtu.be` asks cannot be approved). None stops the plan. Fix NE9 first, because it makes the parents' record wrong.

The research's list also **misses `youtu.be`**, the address teachers and friends paste. It is a separate site to our rules, and the parent page cannot list it: it turns `youtu.be` into `youtube.com` (PROVEN, `parent/src/typed-site.ts`). So:

- Where unlisted sites open ("either" or "just-play"), the link should pass on to youtube.com and be judged there. GUESS, from reading.
- Where unlisted sites are "ask first", it stops, and the ask cannot be answered yes. That is NP13. Fix NP13 before using "ask first" for a child allowed YouTube.

The list:

| Site | Child allowed YouTube | Child not allowed |
|---|---|---|
| `youtube.com` | `play` | `closed` |
| `youtube.com/shorts` | `closed` | not needed |
| `youtube-nocookie.com` | `just-play` | `closed` |
| `youtubeeducation.com` | `school` | `school` |

The nocookie line stops only the bare player filling a tab. It does nothing about frames in other pages, as the research says.

## What it missed

- **Which screen does the child watch YouTube on?** `future/tv-streaming/research.md` cites Ofcom: 54% of children's YouTube at home is on a TV. If that is so in a home, most of this topic is about the wrong screen. Ask first.
- **The Android YouTube app.** The research notes that Strict does not reach it and stops there. If Android is ever turned on for a managed account, that app escapes our list, our clock and our pictures of Chrome. **Never approve it.** `research/platform-apis.md` already says so; it belongs in this advice too. DOCUMENTED for Strict ([policy](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceYouTubeRestrict.yaml), which says to disallow the app).
- **Signed-out YouTube has its own nuisances.** Many 2026 guides describe "Sign in to confirm you're not a bot" blocking signed-out viewers, mostly on VPNs and shared networks. REPORTED. Google's cookie question may also come back whenever cookies are cleared. GUESS. A child cannot answer the first. If it shows up often at home, B is not usable and C is the answer.
- **YouTube Kids after May 2027.** The research says no source it read names it. The press does, and disagrees: June reports said it would be exempt; [one December report](https://www.aol.co.uk/articles/under-16s-banned-social-media-170946000.html) says it is caught as it stands, with ministers hoping Google will change it. REPORTED. "Unsettled" is still right, and a family should not make Kids on the TV its only fallback.

## What I tried to break and could not

| Claim | Result |
|---|---|
| Supervised accounts are for personal accounts only | Holds. [YouTube](https://support.google.com/youtube/answer/10315824?hl=en) says so |
| Under-18 mode is Education only | Holds. DOCUMENTED at the top of [Google's page](https://knowledge.workspace.google.com/admin/getting-started/editions/control-access-to-google-services-by-age) |
| The May 2027 duty is on services, about accounts, with signed-out watching left open | Holds in [regulation 3](https://www.legislation.gov.uk/ukdsi/2027/9780348289893/regulation/3) and the [memorandum](https://www.gov.uk/government/publications/raising-the-age-of-access-to-social-media-explanatory-memorandum/raising-the-age-of-access-to-social-media-explanatory-memorandum). Still a draft |
| Limits on signed-out features come later | Holds. The same memorandum says next year |
| Signed out, Home is often empty | Holds, and better supported than it says: a [YouTube Community thread](https://support.google.com/youtube/thread/480815333/want-to-access-youtube-but-screen-comes-up-try-searching-to-get-started?hl=en) calls it the signed-out home page. REPORTED (seen in search only) |
| No Premium on this account | Holds for our edition ([help](https://support.google.com/youtube/answer/13187688?hl=en)) |
| The Player for Education has no adverts or suggestions and uses its own address | Holds ([help](https://support.google.com/youtube/answer/18481571?hl=en)). At least one school app is on its list |
| `/shorts` is shut on moves inside the page | Holds in our tests (`shutting.test.ts`), against a pretend Chrome only |
| Do not build a feed-hider, do not subtract adverts, do not proxy YouTube | Agree with all three |

One figure is mislabelled: "two in three Shorts are never seen" is marked PROVEN but rests on a guessed 20 seconds. Call it a GUESS. The advice does not depend on it.

## Test plan, changed

Replace the research's tests 1 and 2 with these. Pretend child, real Chromebook.

1. **Option B, the one we would use.** YouTube service **off** for the test unit, `ForceYouTubeRestrict` = 2. Set it the evening before, since Admin changes can be slow to arrive (GUESS: up to a day). Open youtube.com in the child's ordinary window. Play ten ordinary videos over two days.
   - **Pass:** they play; the profile menu shows Restricted Mode on and locked; comments are hidden; no birthday prompt; no "not a bot" wall.
   - Write down: refusal page or not, whether Home is empty, whether Shorts tiles appear in search.
   - **Fail:** use option C.
2. **Only if a parent wants A.** Service on, Admin's YouTube content settings untouched, policy = 2. Pass: Restricted Mode is locked at Strict and comments are hidden **while signed in**. If not, set Strict in Admin and repeat.
3. **The nocookie gap** (research test 3), with one addition: first look up `www.youtube-nocookie.com` and `restrict.youtube.com` from the same network. If the answers match, the network is filtering and the test proves nothing about Chrome.

Keep the research's tests 4 (Shorts from inside), 7 (does the Autoplay switch stay off) and 9 (a teacher's real video), all with the test 1 settings: YouTube off plus Strict may change what a player inside another page will show. Drop 5, 6 and 8 unless a problem appears.

## Questions for the parents

1. Does the child watch YouTube on the laptop, or mostly on a TV or tablet?
2. Should YouTube be play, or closed?

## What I did not check

- Ofcom's consultation document, the 2018 autoplay study, and the shelf's channel-feed and API-quota claims.
- The exact behaviour of YouTube off on Cloud Identity Free. Google's page speaks of Workspace accounts.
- "Up to a day" for Admin changes is from memory, not from a page opened today. GUESS.
