# YouTube on a managed account

Research for Leftajar, 22 December 2026. All links opened that day unless a line says otherwise. Google's help pages mostly carry no date; where one does, it is given.

**How I read them.** Web pages and Chromium source came through a summarising fetch tool, not line by line. Nothing here was tried on a Chromebook or a managed account.

Labels: **PROVEN** = read in our code, or arithmetic. **DOCUMENTED** = a primary source says so. **REPORTED** = a news site, blog or vendor says so. **GUESS** = my reasoning.

This builds on topics/blocking.md section 6, topics/roadmap.md section 4 and topics/homework-model.md. It does not repeat them.

## The answer

1. **Treat YouTube as a website, not as an account.** Everything good about supervised YouTube needs a personal account. The under-16 rules due on 26 May 2027 are aimed at accounts. A plan with no YouTube account in it survives both.
2. **For a child allowed YouTube: list it as play, shut `/shorts`, force Strict in Chrome policy.** The 0.2 code already has the parts. No YouTube-specific build is needed.
3. **For a child not allowed YouTube: keep it closed.** Build the shelf of parent-picked videos only if they miss it. The shelf is the most lasting option, because it needs no account and no feed.
4. **Two corrections to earlier notes.** Chrome's forced Restricted Mode does not reach `youtube-nocookie.com`, which helps the shelf and leaves a hole elsewhere. And turning YouTube off in Google Admin may not close YouTube at all.
5. **One fairness fault to settle before limits start.** If a video autoplays after the child walks away, it can spend all their play time.

## What is true today

### Restricted Mode

| Claim | Label |
|---|---|
| `ForceYouTubeRestrict` sets a floor. 2 is Strict, 1 is Moderate. The child cannot go below it. It does nothing to the Android YouTube app ([policy source](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceYouTubeRestrict.yaml)) | DOCUMENTED |
| Chrome does it by adding a `YouTube-Restrict` header to requests, sub-requests included ([throttle](https://raw.githubusercontent.com/chromium/chromium/main/chrome/common/google_url_loader_throttle.cc), [header](https://raw.githubusercontent.com/chromium/chromium/main/components/safe_search_api/safe_search_util.cc)). So it should work signed out too | DOCUMENTED for the header, GUESS for signed out |
| Only hosts of the form `youtube.<country ending>` and their subdomains get the header ([host check](https://raw.githubusercontent.com/chromium/chromium/main/components/google/core/common/google_util.cc)). **`youtube-nocookie.com` and `youtubeeducation.com` do not** | DOCUMENTED in source, effect untested |
| It hides comments, and filters on signals such as title, description and metadata. Google does not claim it is precise ([help](https://support.google.com/youtube/answer/174084?hl=en-GB)) | DOCUMENTED |
| Admin console YouTube settings beat device and network settings for a signed-in user, and do not apply when signed out ([Google](https://knowledge.workspace.google.com/admin/youtube/manage-your-organizations-youtube-settings), updated 17 December 2026) | DOCUMENTED |
| It misses 20 to 30% of what parents would object to. The figure comes from [a company selling an alternative](https://whitelist.video/blog/youtube-restricted-mode-review), with no method given | REPORTED. Do not quote it |

I found no independent, recent measurement of Restricted Mode. Treat it as a coarse sieve. It also says nothing about whether a video is worth watching.

**A trap.** Error 151 on a video inside Slides or another page usually means a Restricted Mode or account setting blocked it ([ChromeStory](https://chromestory.com/2026/08/youtube-playback-error-embedded-chrome/), 19 December 2026, REPORTED). If a child says "my teacher's video is broken", look there first.

### Supervised experience

- **Not available to schools or organisations.** Google says so ([help](https://support.google.com/youtube/answer/10315824?hl=en)). DOCUMENTED. A Cloud Identity account set up by a family is an organisation account. GUESS that there is no exception.
- **Google's under-18 YouTube for managed accounts is Education only** ([age controls](https://knowledge.workspace.google.com/admin/getting-started/editions/control-access-to-google-services-by-age), updated 17 December 2026). DOCUMENTED. It would have removed comments, live chat and Shorts creation. A family cannot have it.
- **The lost account may be treated as an adult's.** Two defaults differ by age: Autoplay is off for ages 13 to 17, and Shorts Autoscroll is on by default on computers for most over-18s ([help](https://support.google.com/youtube/answer/6327615?hl=en)). DOCUMENTED. That a Cloud Identity child gets the adult side is a GUESS.
- **It still works on other screens** through a parent's own YouTube app. See topics/roadmap.md.

### YouTube Kids on the laptop

- It can be used without signing in ([help](https://support.google.com/youtubekids/answer/6130561?hl=en-GB)). But "Approve content yourself", the useful mode, asks a parent to sign in, and child profiles are described as inside the app only ([help](https://support.google.com/youtubekids/answer/7554914?hl=en-GB)). DOCUMENTED.
- So on a laptop where other accounts are refused, expect at best the unapproved version. GUESS. **Keep Kids on a tablet or TV, if a family has one.** If `youtubekids.com` is ever opened, list it as play.

### Shorts

- **There is no admin switch for Shorts** that I could find. Google's own settings page does not mention them. One vendor blog names a "BlockYouTubeShorts" policy; I found no trace of it in Google's pages. Treat it as false.
- **The parent's Shorts limit is for supervised accounts only.** YouTube said in January 2026 that zero was coming ([Engadget](https://www.engadget.com/entertainment/youtube/youtube-adds-more-parental-controls-including-a-way-to-block-teens-from-watching-shorts-151329673.html), 14 January 2026). [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/keep-underage-children-off-your-platforms-ofcom-tells-tech-firms) says parents can now set zero (12 March 2026, updated 15 June 2026). DOCUMENTED. The YouTube help pages I read give no range. None of it reaches the managed laptop.
- **A Short is an ordinary video of three minutes or less** ([help](https://support.google.com/youtube/answer/12319243?hl=en-GB&co=GENIE.Platform%3DDesktop)). DOCUMENTED. Shutting `/shorts` shuts the endless swipe, not the clip: the same ID should open at `/watch?v=`. GUESS. That is the right result. The swipe is the problem, not the length.
- **Our code already shuts it**, including odd spellings of the address, and opening YouTube does not open Shorts (PROVEN: `enforce/test/address.test.ts`, `rules/test/worked.test.ts`). A child who taps a Shorts tile inside YouTube moves without a page load, so our own tab check must catch it, not Chrome's list.

### Watch history

- **No API gives it.** Google closed that in September 2016 ([revision history](https://developers.google.com/youtube/v3/revision_history)). DOCUMENTED. I found no admin report or admin switch for it either.
- **Pausing it is in the user's hands.** The account holder can pause or delete it, and nothing watched while paused is saved ([help](https://support.google.com/youtube/answer/95725?hl=en)). DOCUMENTED. A record the child can empty is not one for parents to rely on.
- **It is useful as an off switch for the feed.** Google says turning off and deleting history removes recommendations from Home ([help](https://support.google.com/youtube/answer/6342839?hl=en)). DOCUMENTED. Signed out, Home often shows only "Try searching to get started". REPORTED on forums. So a signed-out YouTube may be the calmer one.
- **Our own record is better, with one gap.** We have titles and minutes. We drop everything after "?", so every video has the same address and only the title tells them apart (PROVEN: `find/src/day.ts`). A parent can read the title but cannot open the video. See "Possible" below.

### Adverts

A Workspace account cannot buy or join YouTube Premium, bar two exceptions that do not fit ([help](https://support.google.com/youtube/answer/13187688?hl=en)). DOCUMENTED. **Expect adverts on the laptop.** Do not block them: it breaks YouTube's terms and starts a repair job with no end.

## What changes on 26 May 2027

The [draft regulations](https://www.legislation.gov.uk/ukdsi/2027/9780348289893) were laid on 8 December 2026. They still need Parliament's approval. All DOCUMENTED unless marked.

| Point | Source |
|---|---|
| Services must ensure under-16s "are not normally able to access the service by means of an account" | [Regulation 3](https://www.legislation.gov.uk/ukdsi/2027/9780348289893/regulation/3) |
| "Account" includes anything reasonably equivalent to one | [Regulation 2](https://www.legislation.gov.uk/ukdsi/2027/9780348289893/regulation/2) |
| The duty is on YouTube. I saw none on parents | Regulation 3 |
| The government expects YouTube to be on the list. Ofcom publishes it by 7 May 2027 | [GOV.UK](https://www.gov.uk/guidance/social-media-and-under-16s-what-schools-and-colleges-should-know), 8 December 2026 |
| A parent's consent is not good enough as an age check, in Ofcom's draft guidance. The consultation closes on 27 January 2027 | [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/raising-the-age-for-children-to-access-social-media-ofcom-sets-out-practical-industry-guidance-on-age-checks-at-16), 10 December 2026 |
| Watching with no account is not restricted by these rules | [Explanatory memorandum](https://www.gov.uk/government/publications/raising-the-age-of-access-to-social-media-explanatory-memorandum/raising-the-age-of-access-to-social-media-explanatory-memorandum), 8 December 2026 |
| A second set, due to be laid by May 2027, is meant to stop things like endless feeds for logged-out users | [GOV.UK](https://www.gov.uk/government/news/childhood-first-government-raises-social-media-age-to-16-from-may-2027) |
| Education is exempt only where it is the service's *primary* function. Children's video is not a listed exemption | [Regulation 5](https://www.legislation.gov.uk/ukdsi/2027/9780348289893/regulation/5) |

What follows for us (all GUESS):

- **A family-run managed account is not a way round it.** The exemptions are about the service, not who manages the account. YouTube may ask for an age check, or sign the child out.
- **Supervised YouTube is likely to go**, as it did in [Australia](https://blog.google/intl/en-au/products/whats-changing-on-youtube-in-australia/). There, signed-out watching carried on and YouTube Kids was untouched. I found no UK statement from Google about either.
- **YouTube Kids is unsettled.** Neither the regulations nor the ministers' pages I read name it.
- **Logged-out YouTube may get calmer later in 2027**, if endless feeds go. Do not build a feed-hider now for a feed the law may remove.
- **An embedded video needs no account and shows no feed**, so the shelf has the least to lose. No official page I found mentions embeds.

## Possible set-ups

| Option | Needs | Good | Bad | Verdict |
|---|---|---|---|---|
| **A. YouTube as play, no Shorts, Strict** | Two list entries, one policy | Works with 0.2 as built | Search and side suggestions stay | **Do this for a child allowed YouTube** |
| **B. A, with the child signed out of YouTube** | Perhaps one Admin switch | No history, perhaps an empty Home. Ready for May | Google's pages do not say clearly what happens | **Test. Prefer it if it works** |
| **C. Closed** | One list entry | Simple | A teacher's link needs a grown-up | **Do this for a child not allowed YouTube** |
| **D. Shelf of picked videos** | A page and a list | No feed, search, comments or account | Parents must feed it | **Later, if C is missed** |
| **E. Hide feeds and suggestions by restyling YouTube** | A script on YouTube | Calmer page | Breaks when YouTube changes. [One such project](https://github.com/codemuji/unhook) warns of exactly that | **No** |
| **F. Admin "approved videos"** | Google Admin | Google's own | Page still implies an Education account | **No** |
| **G. Supervised account inside the laptop** | A second sign-in | Real content levels | Opens the door we shut on other accounts. Likely gone in May | **No** |

### A in detail

For a child allowed YouTube, the parents' list needs:

| Site | Kind |
|---|---|
| `youtube.com` | `play` (one video can still be claimed "For school") |
| `youtube.com/shorts` | `closed` |
| `youtube-nocookie.com` | `just-play` |
| `youtubeeducation.com` | `school`, as topics/homework-model.md already says |

- Until YouTube is listed it counts as "either", so "For school" opens all of it. That is known: swarm/redteam/6.md, hole 1.
- The third line is new. Our list judges a tab's own address, not frames (PROVEN: `network.ts` uses `main_frame`), so lesson videos inside school pages still play. It stops the bare player being used as an unfiltered YouTube. Google says a player address typed by hand usually fails with error 153 anyway ([help](https://support.google.com/youtube/answer/171780?hl=en)), but a link from another page may not.
- For a child not allowed YouTube, make the first and third lines `closed`.
- Policy: `ForceYouTubeRestrict` = 2 in either case. Drop to 1 only if real homework videos fail.
- **The parent page cannot open one single video yet** (PROVEN: `parent/src/typed-site.ts` says so). Until it can, a teacher's plain YouTube link is awkward for a child on option C. This is the one YouTube build I would put first, ahead of the shelf.

### B: what does "YouTube off" in Google Admin do?

The sources disagree.

- YouTube Help: the user sees "Sorry, you can't access YouTube with your Google Account" ([help](https://support.google.com/youtube/answer/1074205?hl=en)). DOCUMENTED.
- A reseller's blog: with YouTube off, a signed-in person can still watch, like a signed-out visitor ([xSquare](https://xsquare.com.sg/youtube-channel-google-workspace/), 12 November 2026). REPORTED.

Both may be true: the *account* is refused and the *site* still plays. **So never count the Admin switch as a block.** Our list is the block.

### D: the shelf, if it is ever built

- **Use the `youtube-nocookie.com` player.** topics/blocking.md feared that Strict might stop an approved video. By Chromium's source, the header is not sent to that host, so the parent's choice should win. It also keeps viewing from shaping YouTube's suggestions, and its adverts are not personalised ([help](https://support.google.com/youtube/answer/171780?hl=en)).
- **It must be a page on our server**, sending a referrer. Without one the player shows error 153. Set `Referrer-Policy: strict-origin-when-cross-origin`. Extension pages send none.
- **The end screen still suggests videos.** `rel=0` only keeps them to the same channel ([player](https://developers.google.com/youtube/player_parameters)). DOCUMENTED. Remove the player when the video ends.
- **At zero, remove the player. Do not cover it.** YouTube forbids drawing over it ([rules](https://developers.google.com/youtube/terms/required-minimum-functionality)). Our cover does draw over pages, so the shelf needs its own ending.
- **Pick single videos first, whole channels later.** Channel feeds have been returning 404 on and off since at least October 2026 ([RSS-Bridge](https://github.com/RSS-Bridge/rss-bridge/pull/5117)). The proper route is Google's API: free, 10,000 units a day, 1 unit a call ([quota](https://developers.google.com/youtube/v3/determine_quota_cost)). It needs a key, so it is a parent's step.
- **Some videos will never play**: age-restricted ones, and any whose owner forbids embedding.
- Google also asks sites for children to declare themselves, and to check each video's "made for kids" mark through the API before embedding ([revision history](https://developers.google.com/youtube/v3/revision_history), 15 October 2020). Read that rule properly before building.

### Showing parents which video

Add one optional field to the record for later (0.3): the 11-character video ID, for YouTube only. It lets the parent page link to the video. It is not a sign-in token. Tell the child, in the same place as the rest. Do not send anything else after the "?".

Do not look titles up with Google. The tab already gives us the title, and asking would tell Google what a family is reviewing.

## Counting time fairly

What the code does now (PROVEN: `enforce/src/look.ts`):

| Case | Counts? | Fair? |
|---|---|---|
| Video playing on show, muted or not | Yes | Yes |
| Playing aloud in a hidden tab | Yes | Yes. Say why on the clock |
| Floating video over homework | Yes | Yes |
| Paused, child still there | Yes, until two minutes after the last touch | Fine |
| Paused, child gone | No, after those two minutes | Yes |
| Choosing what to watch | Yes | Yes. Browsing is most of the pull |
| Adverts | Yes | Roughly. See below |
| **Autoplay running, child gone** | **Yes, until play time is gone** | **No** |
| A video inside a school page | No, it is homework | Yes, and the picture shows it |
| A video inserted in Slides | No | Known hole. swarm/redteam/6.md, hole 7 |

**The autoplay fault.** Google's help says Autoplay stops by itself after 30 minutes idle on a mobile network, or 4 hours on Wi-Fi ([help](https://support.google.com/youtube/answer/6327615?hl=en)). DOCUMENTED; blogs give other figures for computers. With an hour of play, a child called to tea could come back to none. The planned "Still playing?" does not cover it: that is for when nothing is playing (design-draft.md).

Suggested rule, for the parents to accept or refuse:

> On a play site, if a **new** video starts by itself and nobody has touched the laptop for 10 minutes, pause and ask "Still watching?" Time stops until they tap.

- It never breaks into one long film, because it acts only when the video changes. `onePage()` already tells two videos apart.
- 10 minutes is a GUESS. Try it, then change it.
- Until it exists, a parent can give the time back.

**Ending.** Do not cut a video off with a minute to go. topics/child-ux.md already plans "Finish my go": five minutes, once a day. That is enough. Reading each video's length to work out a perfect ending is more code for little gain. Not worth it.

**Autoplay itself is worth turning off.** In a University of Washington study, autoplay made it harder for young children to stop and led to more parents stepping in ([summary](https://www.washington.edu/news/2018/05/01/apps-for-children-should-emphasize-parent-and-child-choice-researchers-say/), 1 May 2018; [paper](https://dl.acm.org/doi/10.1145/3173574.3173828), read only through search results). The same work found a hard lock-out did not reduce viewing. Limits: pre-schoolers, and not YouTube today. I found no policy for it, so turn the player's Autoplay switch off by hand on set-up day and see whether it stays off.

**Adverts.** Do not subtract them. We would have to read YouTube's player, which changes. If they turn out heavy, give a slightly larger allowance. Simple and honest.

**Shorts and pictures.** At 20 seconds each, an hour of Shorts is 180 clips and at most 60 pictures, so two in three are never seen (PROVEN, arithmetic; the 20 seconds is a GUESS). With ordinary videos, one picture a minute is plenty. This is a second good reason to shut `/shorts`.

**Minutes are not a verdict.** Twenty minutes of a volcano film and twenty of pranks cost the same. Only a person should judge that. "For school" on one video, plus the pictures, is the right tool. Do not use YouTube's own categories.

## Costs

| Item | Cost |
|---|---|
| Options A, B, C | £0 |
| Shelf | £0 to run. Google's API is free at this size |
| YouTube Premium on the laptop | Not sold to this kind of account |
| A paid approved-channels product | See topics/buy-vs-build.md. Not needed |

The real cost is parents' attention: a shelf nobody refills is soon a dull shelf.

## Dates

| When | What | Do |
|---|---|---|
| Day limits start | YouTube must be on the list | Add the table under "A in detail" |
| 27 January 2027 | Ofcom's consultation closes | Nothing needed. A parent could ask about supervised and managed accounts |
| Spring 2027 | Ofcom's final guidance | Look for "supervised", "managed" and "YouTube Kids" |
| 7 May 2027 | Ofcom's list | Check YouTube and YouTube Kids |
| 26 May 2027 | Account rules start | Have every child's laptop on option B or C before this |
| Later in 2027 | Rules on logged-out feeds | Look again at whether Home and Shorts still need us |

A new managed account may also find YouTube limited for its first 30 days ([Google](https://knowledge.workspace.google.com/admin/youtube/access-to-youtube-during-your-google-workspace-trial), updated 17 December 2026). It lists uploads, comments and channels, not watching, so it should not matter here.

## Measure later, on a real Chromebook

Use the pretend child's managed account. One sitting.

1. **Strict, signed out.** Policy at 2. Open youtube.com. Pass: the Restricted Mode switch is on and locked, and comments are hidden.
2. **YouTube off in Admin.** Turn it off for the test unit, wait for it to apply, reload. Write down which happens: refusal page, or plays signed out. Then note whether Home is empty and whether Shorts appear.
3. **The nocookie gap.** Find a video Strict refuses on youtube.com. On an ordinary test web page, embed it twice, from `www.youtube.com/embed/` and `www.youtube-nocookie.com/embed/`. Expect the first refused and the second to play. If both are refused, drop the shelf advice about nocookie.
4. **Shorts, from inside.** With `/shorts` closed, tap a Shorts tile on Home, in search and on a channel. Pass: covered within two seconds each time, and no sound left playing. Then open the same ID at `/watch?v=`.
5. **Hover previews.** Rest the pointer on a tile on Home for three minutes. Note whether the clock moves and what it says.
6. **Walk away.** Autoplay on, 60 minutes of play, touch nothing. Record when YouTube stops by itself and what is left.
7. **Autoplay switch.** Turn it off. Sign out and in, restart, wait a day. Is it still off?
8. **Adverts.** Watch ten ordinary videos with a stopwatch. Advert seconds as a share of the total. Over 15%, consider a larger allowance.
9. **A teacher's video.** One real Classroom link and one video in Slides. Note the player's host and any error 151.

Tests 2, 3 and 6 decide something. The rest confirm.

## Dead ends

- **Supervised YouTube, under-18 mode or Premium on Cloud Identity.** Not offered.
- **Reading watch history from Google.** No API since 2016.
- **Player for Education on our own shelf.** Only for education platforms that have bought it ([help](https://support.google.com/youtube/answer/18481571?hl=en)).
- **Turning Shorts into ordinary pages by redirect.** Chrome allows it, but shutting the swipe already does the job. One more rule to keep for little gain.
- **Private front ends to YouTube, or downloading videos to our server.** Against YouTube's [terms](https://www.youtube.com/t/terms?hl=en-GB&gl=GB), and fragile.
- **DNS for Restricted Mode.** Covers home only, and Chrome policy already does it everywhere.

## What I could not check

- Refused to my tool: Australia's eSafety pages, two UK law firm notes, the CHI 2018 paper, and YouTube's April 2026 evidence to Parliament.
- Ofcom's consultation PDF was not readable by my tool. **If anyone reads one more thing, read that**, looking for supervised and organisation accounts.
- Whether Google knows, or will guess, that a Cloud Identity user is a child.
- Whether the YouTube Kids website works at all under a managed account.
