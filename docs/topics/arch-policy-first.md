# Policy first: let Google lock the laptop, and write only the clock

Date: 2026-12-22. A proposal. Nothing here has run on a Chromebook or in a Google Admin account.

Tags: **[S#]** a policy file, source file or page read today, listed at the end. **[ran]** checked today in plain code on a desktop computer. **[report: name]** from a companion report. **[choice]** my judgement. **[test: row]** must be proved on a laptop; row numbers are those in `test-strategy.md`. "Fun" means play or leisure throughout.

## The proposal in one minute

1. **Google Admin does all the locking, for £0:** nothing removable, no Incognito, adult sites refused, safe search, side doors shut. That is 33 settings and no code.
2. **Google cannot do the one thing this project needs most.** I found no setting that gives a managed account a daily allowance, or lets homework not count. That takes an extension, whatever else is chosen.
3. **So write only three things:** a clock in the browser, a small home server that carries today's exceptions, and one parent page.
4. **The standing rules also travel through Google**, not from home. A laptop that is reset, away, or cut off from a dead server still gets its times and site lists.
5. **The first step has no code at all.** Set up the policies on a pretend child, on a real laptop, with no wipe, and hand in a real piece of homework. If that fails, nothing else matters.

**The price:** changing a standing number (say 45 minutes to 60) means pasting a small file into Google Admin at a computer. Daily things are one or two taps on a phone. If you are still changing the numbers more than twice a month after the first few weeks, move them to the parent page. The file format stays the same.

### Policy or code? One test

> **Google Admin may hold only what changes about once a term and must hold when our software is dead. Anything a parent might want changed tonight is code.**

Two facts force this. Google says changes usually land in minutes but can take 24 hours [S1]. And nothing our extension does can open a page that Google's block list has shut [S2, S4].

| Need | What Google Admin does | What it cannot do | Smallest code for the rest |
|---|---|---|---|
| Cannot be removed or dodged | Forced install, Incognito off, developer tools off, Linux and Android off | Stop a powerwash or developer mode | Notice a new installation |
| Adult and unsafe sites | Google's adult check, safe search, fixed block list | Explain, or offer Ask | Our "not open yet" page |
| Homework never uses fun time | Nothing | **All of it** | The clock |
| Daily fun limit | Nothing for managed accounts. ChromeOS starts its own daily limits only for Family Link children [report: platform-apis] | **All of it** | The clock |
| Bedtime | A weekly schedule, only on a paid, enrolled laptop. It shuts Childline too | Holidays, "ten more minutes" | The clock |
| Seeing what they do | Nothing useful without enrolment. Google's website reports are for "affiliated users" [S3], meaning an enrolled laptop | **All of it** | A list of sites |
| More time, or a new site, tonight | Too slow | **All of it** | Server and parent page |

**Why not a ready-made timer?** LeechBlock can do "all sites share 60 minutes except homework". But Google Admin cannot configure it on Chrome, and it has no parent view, asking, or shared allowance. SCOUT's daily limit counts homework [report: buy-vs-build]. LeechBlock is still a sensible free trial before any of this is built.

## 1. Accounts and enrolment

- **One managed account per child** on a Google domain the household controls, using Cloud Identity Free, each in its own organisational unit under "Children". A third unit, "Test", holds the pretend child.
- **Not enrolled, not wiped, no licence bought.** Add the account as another person at the laptop's sign-in screen. Chromium's own files mark none of the 33 settings as needing an enrolled device [ran].
- **Who owns the laptop decides the next step** [report: critic]:

| First account ever added | Do | Wipe? |
|---|---|---|
| A parent | As owner, turn guest off and limit who can sign in | No |
| A Family Link child | Keep that account. ChromeOS then forces guest off and asks for a parent's approval to add anyone | No |

- **Any old Family Link account stays**, locked to a very low limit, as the way back. Never delete it. Documents are copied, not moved [report: migration].
- **If the school issues Google accounts,** allow the school's domain beside yours, so that account can be added *inside* the child's session. Never add it at the sign-in screen, because our rules would not run there.
- **Before creating anyone,** turn off automatic licensing, or each child gets a paid licence [report: migration].
- **Admin account:** separate from daily use, with a security key. No Google admin login ever goes on the home server.
- **Enrol later** (£40 a laptop a year plus tax, and a wipe) only after an unexplained reset, or when a child is older. Nothing below changes.

**What could sink it:** whether a free account can create Google Docs on your domain. Google's pages disagree. The fallback is £5.90 a child a month plus tax [report: migration].

## 2. Components

~~~
 family file -> small script on a parent's computer -> pasted into Google Admin
 (times, term dates, sites)   (checks it first)               |
                                                   policies + standing rules
                                                              v
 static web address -> signed extension file ----------> THE LAPTOP
                                                   Chrome: locks, block list
                                                   our extension: clock, pages
                                                              |  every 30 seconds
                                                              v
                    parent phones -> private network -> HOME SERVER
                                                   today's exceptions, record
~~~

| Part | Job | Size budget [choice] |
|---|---|---|
| **Policy set** | 33 settings for each child, produced by the script | No code runs |
| **Script** | Turns one family file into the lists, and reports failure if a help or homework site would be shut | 150 lines. A draft exists |
| **Extension** | Counts, warns, closes, records, asks | 1,500 lines |
| **Server** | One Node program, one SQLite file, one container | 800 lines |
| **Parent page** | One screen | 400 lines |

If a part passes its budget, stop and cut something. No framework, no monorepo, no home automation system in the core. Kubernetes is not needed.

### The policy set

Built for two invented children and checked against Chromium's definition files: names, types and fixed choices are all legal, including inside lists [ran]. Free text, such as web addresses, is not checked. That is not proof they work. A star means the default is wrong for us on an unenrolled laptop, so do not assume it is already set.

| Setting | Value | Notes |
|---|---|---|
| ExtensionSettings | All others blocked. Ours forced, with `override_update_url` and **`toolbar_pin: force_pinned`** | The pin gives the child a permanent "this is on" sign for free. [test: A1.3, A1.4] |
| IncognitoModeAvailability * | 1 | Forced install does not cover Incognito |
| DeveloperToolsAvailability *, ExtensionDeveloperModeSettings * | 2, 1 | [test: A1.5] |
| TaskManagerEndProcessEnabled * | false | [test: A1.6] |
| ArcEnabled, CrostiniAllowed * | false, false | Android and Linux cannot be timed. [test: A1.8] |
| ChromeOsMultiProfileUserBehavior | not-allowed | |
| WebAppInstallByUserEnabled * | false | |
| SystemFeaturesDisableList * | crosh, terminal, web_store | |
| EnableMediaRouter * | false | Casting may escape the clock |
| **AllowedDomainsForApps** | Family domain, plus the school's if it issues accounts | **Settles a conflict.** Turning second accounts off altogether also blocks the school account. Google's text says "on a managed device", so unproved here. [test: A3.6] |
| SecondaryGoogleAccountSigninAllowed * | true if the school issues accounts, otherwise false | |
| ForceGoogleSafeSearch *, SafeSitesFilterBehavior * | true, 1 | The adult check sends addresses to Google. Sites on our allow list skip it [S4], so help sites are not sent |
| ForceYouTubeRestrict * | 2 | If an approved video will not play, use 1 |
| DefaultSearchProvider (3 settings) | Google's plain "Web" results, or Swiggle for a young child | See section 7 |
| SearchSuggestEnabled, TranslateEnabled * | false, false | Page translation is a side door |
| GenAiDefaultSettings, GeminiSettings, AIModeSettings, SearchContentSharingSettings * | 2, 1, 1, 1 | Google's terms bar under-18s from Workspace AI [report: platform-enrolment] |
| ProxySettings | direct | |
| **DnsOverHttpsMode**, DnsOverHttpsTemplates | automatic, Cloudflare for Families | **Settles a conflict** (`bypass.md` says off). The filter then travels with the laptop. Two cautions: "automatic" can fall back to ordinary DNS, so a home DNS log may still see help lookups; and Cloudflare's list could shut a help site, which our allow list cannot undo. Open every help site under it. [test: A4.7] |
| **SavingBrowserHistoryDisabled** | false in step 0, **true** once our extension records | **Settles a conflict.** Chrome then keeps no list, so a Childline visit should leave none there. Cost: fewer address suggestions, and we lose the "used without our rules" evidence in `reliability.md`. [test: A5.5] |
| SyncTypesListDisabled | typedUrls, tabs | "typedUrls" is Chromium's name for all history. Keeps browsing out of Google's sync |
| URLBlocklist, URLAllowlist | About 25 and 30 to 50 entries here. The limit is 1,000 each | Section 7 |
| ManagedBookmarks | Homework sites, Childline | The child's front door, with no code |

**Leave off on purpose:** screenshot blocking (it would stop any later "Look now"), Google's website and URL reports and locked history (they would hold help visits), the session length limit (the child just signs back in), and the restriction schedule (it closes Childline).

## 3. Data model

**Standing rules.** One file, kept on a parent's computer and backed up. The script writes each child's part into the extension's managed settings. It is about 1.5 KB in the example [ran]. The numbers below are placeholders.

~~~json
{ "version": 7, "zone": "Europe/London", "servers": ["https://main", "https://spare"],
  "fun": {"school": 45, "weekend": 90, "holiday": 90},
  "opens": "07:00", "funOpens": {"school": "15:30", "weekend": "08:00", "holiday": "08:00"},
  "night": {"beforeSchool": {"funCloses": "19:00", "laptopCloses": "19:30"},
            "other":        {"funCloses": "20:00", "laptopCloses": "20:30"}},
  "homeworkTapMin": 20, "calendar": {"terms": [], "closed": [], "bankHolidays": [], "validTo": ""},
  "sites": [["docs.google.com", "homework"], ["www.bbc.co.uk/iplayer", "fun"]] }
~~~

**Assume the child can read these settings** at `chrome://policy`. That suits "the child can see the rules". It also means **no secret may ever go in them**.

**Today's facts.** Small, dated, each with its own ID, held by the server and copied to the laptop:

| Fact | Ends |
|---|---|
| Give N minutes | 04:00 |
| Stop fun, or pause everything | Time chosen, 04:00 at the latest |
| Move tonight's closing time | 04:00 |
| Today is a holiday, or a school day | That day |
| This site or page is homework, or fun: today or always | 04:00, or until tidied into the family file |
| This site is closed | Until changed. Never a listed homework site or a help site |

**Records.**
- *Minutes:* installation, UTC minute, kind (fun, homework, homework tap), seconds.
- *Visits:* start, site and path, title, seconds.
- *Asks:* what, why, when, answer.
- *Laptops:* installation ID, key hash, last heard, versions.
- Searches and blank tabs create no minute. Help visits create no record of any kind.

**Kept:** visits 14 days, minutes 90 days. Backups are kept 14 days, so tell the children 28 days for visits.

## 4. Protocol

One request does everything. Every 30 seconds while in use, the laptop says:

> "Installation X, rules version 7 in force and read back correctly, self-test fine, my clock says 16:20. Here are my new minutes, visits and asks."

The server answers with its time, all live facts, the minutes used on any other laptop, and what it has safely stored.

- **Repeats are harmless.** Facts and minutes have IDs, so a lost reply, a double tap or a late upload changes nothing. The laptop sends again until told "stored".
- **No live connection in release one.** A 30 second check gives about 15 seconds on average. Add a WebSocket nudge only if parents complain.
- **The laptop checks the server.** It accepts only the facts above, at most 240 minutes a day, and never one that shuts a help site or, except during a parent's pause, homework in the standing rules. The server cannot touch Google's floor.
- **Joining.** The laptop makes its own random key and shows a code. A parent approves it on the parent page. The server keeps only a hash.
- **Reaching home.** Laptops use Tailscale Funnel and parents the private Tailscale network, as in `security-privacy.md`. No VPN on the Chromebooks.
- **Parent sign-in.** Release one relies on the private network and a locked phone. This departs from `security-privacy.md`, which wants passkeys. I think it is fair because this server holds no pictures and cannot change the standing rules. Add passkeys before either stops being true.

## 5. Homework

The rule comes from `homework-model.md`: **homework is a place, not a mode.**

- Pages on the homework list are free, with no button and no limit, until the laptop closes for the night.
- When fun runs out, only fun closes. Same account, same documents.
- On an unlisted page the child taps **"This is for homework"**: open at once, 20 minutes a day in all, and parents can see it. It never works on a listed fun site.
- **This is why the list lives in our extension and not in Google's.** If Google held it, a worksheet link at 17:00 would stay shut until a parent reached a computer.
- The list starts from the 53-entry UK catalogue, taking only the sites the school really sets.
- The child's own Docs are homework. A video playing inside Slides is fun.
- A teacher's video on `youtubeeducation.com` is homework. Ordinary YouTube is fun, or closed.

Learning games are homework or fun, with no third kind. A BBC game opened from Bitesize counts as homework; opened any other way it is fun.

## 6. Limits

Use `time-policy.md` and its 94 worked cases as the test suite, cut down for release one:

- **In:** one fun allowance a child a day; school day, weekend and holiday amounts; fun closes, then the laptop closes; the 04:00 day; UK time whatever the laptop says; a shut lid costs at most a minute; a playing video counts; warnings at 10 and 3 minutes; two minutes' notice if a rule change stops play early.
- **Out for now:** limits per site, rollover, film-night passes, "Finish my go", trip time zones.

**"Laptop closes" is soft.** The extension shuts every site except help. The desktop, files and calculator still work. A hard stop needs an enrolled laptop.

**Paper codes: more time without a server.** The script prints 40 one-time codes a term. A grown-up types one on the child's page, or reads it down the phone: 15 minutes, or one site for today.
- Each works once, with a pause after five wrong tries.
- Google's settings carry only scrambled copies. A child may see them but cannot usefully reverse them: 49 bits each, and slow to test [ran].
- Weakness: a reset laptop forgets which codes were used, until the server tells it.
- It replaces the in-person code planned for later in `parent-ux.md`, and still works when home is offline.

## 7. Blocking

Three layers, from the one that never changes to the one that changes tonight:

| Layer | Holds | Works if our extension is gone? |
|---|---|---|
| **Google's floor** | Adult check, safe search, translate and archive proxies, chatbots, other search engines, YouTube Shorts, local files | Yes |
| **Packed in the extension** | Shut everything; open help, Google sign-in and Docs | No |
| **Added while running** | Homework and neutral sites; fun sites *only while time remains* | No |

- An unlisted site shows our page: "This isn't open yet", with *For homework* and *Ask*. Until the server exists, *Ask* says "show a grown-up".
- Chrome's rules miss moves inside a page, and pages a site serves from its own store. So the extension also checks every address change and closes open tabs.
- **Each child starts on the approved list.** Opening the wider web to an older child is a later parental choice.

**Search needs no code.** Block `google.com/search` and allow `google.com/search?udm=14`, Google's plain results view. Pictures, AI Mode and AI Overviews should all fall away together. In my model of Chrome's matching this holds for ten awkward addresses, including doubled codes [ran].
- The `14` comes from companion reports, and Google may change it.
- A search typed on Google's own home page will probably be refused. The child uses the address bar.
- Swiggle's address was read from its search form, not tried. [test: A4.6, A4.7]

**A trap for whoever edits the lists.** In Chrome's order a longer *site* name beats a longer *path*. So blocking `bbc.co.uk/iplayer` while allowing `www.bbc.co.uk` leaves iPlayer **open** [S2, ran]. Write the full site name in both. The script checks help and homework sites, not every block, so test new blocks by hand.

**Optional strict setting, per child.** Google can also block *everything* and allow only the list. Then even a missing extension leaves only approved sites. The price: every "yes" to a new site needs an edit in Google Admin, and the homework tap stops working on new sites. Consider it for a young child after a month in which the list has barely moved.

**YouTube** starts closed on every laptop. A parent can open single videos by address. The picked-video shelf waits.

## 8. Oversight

- **Policy alone gives parents no remote view.** It is the weakest part of a policy-only plan and a main reason for the server.
- **What parents see:** sites, page titles, searches and videos, with minutes, homework and fun apart. New sites come first.
- **The child sees the same list** on their own page, plus who gave or stopped time.
- **Help sites leave nothing** in our records: no title, count, gap or "private" label. To a parent it looks like a new tab. Google, the site and the network may still keep something, so the wording is "we do not keep it", never "nobody can know".
- **Mail, banking and sign-in pages** keep the site name only. No typing, messages or document contents, ever.
- **Messages to parents:** an ask; a new or reset laptop; a fault lasting over 10 minutes. Silence alone sends nothing, because a shut lid looks the same.
- No pictures, no live view, no AI.

## 9. Failure behaviour

| What breaks | What still holds | Fun | Listed homework |
|---|---|---|---|
| Home server, broadband or tunnel | Everything except asking and phone taps. Paper codes work | Normal | Open |
| Laptop offline for days | Saved rules, saved minutes | Normal, new day at 04:00 | Open, as far as each site works offline |
| Google Admin unreachable | Last saved policy and rules | Normal | Open |
| A bad rules file | Laptop keeps the last good one and says so | Normal | Open |
| Extension crashes | Chrome should keep applying its last block rules [test: A6.4] | May stay open until the browser restarts | Open |
| **Extension removed** | Google's floor, or the approved list in strict mode | **Open and uncounted** | Open |
| Minutes unreadable | Rules | Shut until the server supplies them, or a paper code | Open |
| Laptop reset, step 1 (no server) | Policies, extension and rules return. **Guest mode may be open:** a parent should wipe again and sign in first | **Starts the day afresh.** Nobody is told | Open |
| Laptop reset, step 2 onwards | The same, and parents are told | **Shut until a parent rejoins it or types a paper code** | Open |
| Google Admin mistake | Whatever was pasted | Depends | At risk. Always paste into "Test" first |

- **Play before joining: none.** This settles the clash between `time-policy.md` (60 minutes) and `reliability.md` (none). Otherwise each reset earns an hour. It applies from step 2, because step 1 has nothing to join.
- **In step 1 the allowance is per laptop.** Sharing it across laptops starts with the server.
- **Extra minutes used are shown, never taken from tomorrow.**
- **Help is meant to stay open in every row.** Two outside things can still shut it: a Google Admin mistake, and Cloudflare's filter.
- **One gain over a server-led design:** nothing that enforces a limit depends on the house.
- **One loss:** Google becomes the single source of the rules, and the admin account becomes more valuable.

## 10. Build order

Each step ends at a gate. Do not start the next one early.

**Step 0. No code.**
1. Make the "Test" unit and a pretend child. Paste in the step 0 set, which also blocks everything off the list.
2. Add the account to a real laptop, with no wipe.
3. Time 20 small policy changes with a stopwatch. This tests the line drawn between policy and code.
4. *Gate:* policies show with no errors; the child's settings cannot be changed; guest is off; a Doc can be made on the free account; the school account behaves; **one real piece of homework is opened, edited and handed in**; Childline opens. [test: A1.1, A1.2, A1.5, A1.8, A3.1, A3.2, A3.6, B2, B3]

**Step 1. The clock, with no server.** First a throwaway probe for the rows marked P in `test-strategy.md`: forced install, waking after sleep, what counts as visible or playing, warnings over full screen. **Add one row of our own:** the probe reads its rules from Google's managed settings on an unenrolled laptop, keeps them offline and after a restart, and shows how long a changed number takes. This delivery is separate from the ordinary policies timed in step 0. Then the extension: list, clock, closing times, homework tap, warnings, paper codes, and the child's page with its own record.
*Gate:* the managed settings row passes, and the laptop rows for time, homework, blocking and failure pass, where they do not need a server. Then **one child, five school days**: no homework minute charged to fun, no homework page shut. Parents read the record on the child's laptop, together.

**Step 2. The phone.** Server, sync, asks, +15, stop, today's list, shared allowance across laptops, notice of a new installation, backup, and an outside alarm if the server dies.
*Gate:* one more school week, then any other child.

**Together these are the first release.** Step 1 alone does not replace Family Link, because there is no phone control. It exists because the earlier attempt broke at the joins between parts, and step 1 has very few.

**Way back, at any point:** unlock any old Family Link account and remove the managed person from the laptop. Documents were copied, so the originals remain. Copy back anything written since.

## 11. What is left out

| Left out | Why, and when to look again |
|---|---|
| Week planner and rule editing on the phone | The standing rules live in the family file. Look again if you edit it more than twice a month |
| "Look now", sealed pictures, live view | Read the list for two weeks first |
| Passkeys | Before pictures or phone rule editing |
| WebSocket nudge, silent push | If 30 seconds feels slow |
| The server changing Google's settings by itself | Never. A hacked server could then reach into the Google domain |
| Sharing the allowance through Chrome's own sync | Rejected. I found no promised delivery time, parents' phones cannot see it, and it puts the minutes in Google |
| Large block lists, YouTube shelf, open web for an older child | When a child moves up |
| Home automation buttons (if a household has a system), phones, tablets, consoles | After the laptops have run quietly |
| Device licence | At the first unexplained reset |
| AI of any kind | See `ai-triage.md` |

## 12. Assumptions needing a real laptop

In the order they could sink the plan:

| # | Assumption | Row | If false |
|---|---|---|---|
| 1 | A free managed account can create and edit Google Docs on your domain | A3.1 | Pay about £71 a child a year plus tax, or keep work in the school account |
| 2 | A managed account can be added to the laptop, whoever owns it, and gets every policy without enrolment | A1.2, B2, B3 | Wipe with a parent first, or enrol |
| 3 | Our own extension force-installs from a plain web address and cannot be removed | A1.3, A1.4 | Use an unlisted Web Store listing |
| 4 | **Google delivers our rules to a forced extension on an unenrolled laptop, and they survive offline and restarts** | New row, first in the step 1 probe | In step 1, pack the same rules file inside the signed extension and release a new version to change it. From step 2, the server carries it |
| 5 | The school account works inside the session with only two domains allowed | A3.6 | Schoolwork stays separate |
| 6 | Visible and playing are reported properly in split view, second desks and full screen | A2.2, A2.6 | The clock becomes unfair. Rethink the counting |
| 7 | The child notices warnings over a full-screen game | A2.8 | Change how play ends |
| 8 | Block rules hold with our code stopped, and it wakes again | A1.6, A6.4 | More must move into Google's floor |
| 9 | Google's results code and the DNS filter work under policy | A4.6, A4.7 | Move the search rule into the extension |
| 10 | Turning history off leaves no trace in Chrome and breaks nothing | A5.5 | Change the promise made to the children |

## For the parents to decide

1. **Can one parent live with pasting a file into Google Admin when a standing number changes?** If not, choose a server-led design. This is the real cost of this proposal.
2. Does the school issue Google accounts?
3. Should homework stop when the laptop closes for the night? Written here as yes.
4. The real minutes and closing times. All numbers here are placeholders.
5. Should Chrome's own history be off, so that help visits leave no list there? Written here as yes.

## What was and was not checked

**Run today, in plain Node on a desktop computer:** the draft script builds six policy sets for two invented children. Nine tests pass, covering every help and homework address, search, side doors, the BBC trap and the paper codes. One deliberately planted bad block was caught. Setting names, types and fixed choices match Chromium's definition files. The same checker rejected five planted mistakes and flagged a known device-only setting, so its silence means something. It does not check free text or whether a setting works.

**Not run:** Chrome, ChromeOS, Google Admin, any extension or server. The address checker is my reading of Chromium's source, not Chrome. That source is the main branch, probably newer than the laptops. Size budgets are judgement.

**The draft pack**, not published here, holds an example family file, the build script, the filters, the tests and a schema check. It is a draft to argue with, not something to paste into a live account. It does not yet print the paper codes; only the test makes them.

## Sources

- S1 Google Admin user settings, read from a saved copy today: https://support.google.com/chrome/a/answer/2657289?hl=en
- S2 Chromium, order of block and allow rules: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/components/policy/core/browser/url_list/url_blocklist_manager.cc and https://chromium.googlesource.com/chromium/src/+/refs/heads/main/components/url_matcher/url_util.cc
- S3 ReportWebsiteActivityAllowlist.yaml, under UserAndDeviceReporting in the policy definitions: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/components/policy/resources/templates/policy_definitions/
- S4 Chromium, block list applied to each navigation, and allow list checked before the adult-site check: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/components/policy/content/policy_blocklist_navigation_throttle.cc

Companion reports used: homework-model, time-policy, blocking, bypass, oversight, reliability, security-privacy, backend-options, parent-ux, migration, uk-school-sites, buy-vs-build and test-strategy; in `findings/`, critic, no-wipe, platform-apis and platform-enrolment, with their verifications.
