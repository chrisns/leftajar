# Weekend first: one real laptop in two evenings, then grow

Date: 22 December 2026. A proposal. Nothing here has run in Chrome, on a Chromebook, or in a Google account.

Labels: **[ran]** I ran it today, in Node only. **[report: name]** from a companion report. **[judgement]** mine. **[test]** unproved until a real laptop says so.

## 1. The proposal

1. **Evening one has no server at all.** A managed child account, a set of free Google settings, and one small extension that Google forces onto the laptop. The extension reads its settings from Google Admin. By bedtime, homework is free, fun is limited, and both live in one account.
2. **Evening two adds one small home program.** It gives a parent's phone two buttons (give 15, stop fun) and two facts (what was used today, and when the laptop was last heard).
3. **Then stop building.** A pretend child uses it first, then a parent, then one real child for a school week. Nothing new starts until that week passes.
4. **Every later piece needs a complaint from a real week to earn its place.**

**Why no server first?** Most of the earlier project's faults were in the joins between parts [report: why-failed]. Evening one has one join: Google settings to extension. It also works away from home and offline from the start, because there is no home to reach.

**What two evenings do not give you:** a finished replacement for Family Link. They give one laptop where a pretend child's homework never costs fun time, and the evidence to go on or stop. Family Link, if used, stays in place until a real child has passed the school week.

**The main bet:** a managed account can be added to a laptop already in use without wiping it, and Google will force our own package onto it. The sources support both. Nobody here has seen either happen. So the first hour tests them before anything else.

## 2. The shape

~~~
 EVENING ONE                                 EVENING TWO adds

 Google Admin (parent, by hand)              Parents' phones
   | locks + our settings                      | private network only
   v                                           v
 Chromebook, child's managed account  <--->  Home program: one process, one SQLite file
   our extension: decides, counts,    sync     minutes, sites, parent taps
   closes, explains                   30 s
   ^
   | signed package + update file
 A plain static web host
~~~

| Part | Job | Size |
|---|---|---|
| **Google settings** | Things our code must not be trusted with: cannot be removed, no Incognito, adult sites, SafeSearch | A one-page list, set by hand |
| **Extension: the kernel** | One set of pure functions: what is this page, what day is it, may it open, what does it cost | 142 lines, written [ran] |
| **Extension: the wrapping** | Background worker, page script, closed page, My time page | About 250 lines [estimate] |
| **Static host** | Carries the signed package and update file. Knows nothing about the family | Two files |
| **Home program** | Sync, two buttons, one page | 45 lines of logic written [ran]; about 200 more for the page and the two doors [estimate] |

Plain JavaScript and no front-end framework. Neither Kubernetes nor a home automation system is needed.

**Who does what.** The missing wrapping, tests included, can be written before evening one. The evenings are for what only a parent can do: Google settings, the laptop, and looking.

## 3. Before evening one

**One look that could end the project.** On the real Chromebook, see whether Family Link offers "Unlimited time" for a homework *web app* [report: buy-vs-build]. If it does and it holds, the main pain is solved for nothing.

**A parent does these:**
- [ ] Note the laptop model, ChromeOS version, date updates end, free space and **who was added to it first**. That person owns it.
- [ ] Copy anything in Downloads elsewhere. ChromeOS can delete whole profiles when space is very short. [report: no-wipe]
- [ ] If there is a second homework account, find out what it is: personal, on your own domain, or from the school. Section 5 depends on it.
- [ ] Check automatic licensing on the domain is **off**, or each child may be billed. [report: migration]
- [ ] Choose a static web host.
- [ ] Make the extension signing key and keep a spare copy. No server ever holds it.

**The calendar helps.** Schools are on holiday, so a mistake costs no homework. But no real school week can happen until term starts. Avoid the first week of term too. [report: migration]

## 4. The two evenings

Times are my guesses for a parent, about two and a half hours each.

### Evening one: homework is free

**First hour: four gates, in order.** Use a **pretend child**, never a real one.

| Gate | Do | Pass | If it fails |
|---|---|---|---|
| **G1 Documents** | Create the free account. Make, edit and reopen a Google Doc in a browser on a parent's computer | It works | Decide: pay £5.90 a month plus tax for each child, or keep documents in the school account. Do not go on without deciding |
| **G2 Sign-in** | On the laptop's sign-in screen, add the account as **another person**. Not inside Settings. Expect a parent approval if a child owns the laptop | It signs in, nothing is wiped, `chrome://policy` shows our settings | **Stop.** Do not wipe tonight. Use plan B |
| **G3 Forced** | Wait for the extension. Try to remove it and to switch it off | It arrives by itself and has no off switch | Try once more after a restart. Then plan B while an unlisted Web Store copy goes through review |
| **G4 Holds** | Restart. Then restart with Wi-Fi off | Extension and its rules still there | Fix before going on |

If any screen offers to reset, powerwash or enrol the laptop, back out. Nothing here needs it.

**Plan B, still useful tonight:** LeechBlock NG on the child's current account, with homework sites as exceptions to one shared limit [report: buy-vs-build]. Put Childline and Google sign-in on the exception list. A child can remove it, but it costs nothing and answers the homework question.

**Then the product.** Set fun to 5 minutes, so nobody waits around.

| # | Do | Must see |
|---|---|---|
| 1 | Write in a Doc for 6 minutes | Fun still says 5 |
| 2 | Play a web game beside the Doc for 5 minutes, half a sentence typed | A warning. The game turns into our page. **The sentence is still there and typing carries on** |
| 3 | Open Bitesize, then the game again | Bitesize opens. The game does not |
| 4 | Type a paper ticket | 15 minutes appear. The same ticket is refused the second time |
| 5 | Shut the lid mid-game for 20 minutes | At most one minute gone |
| 6 | Watch a video for 5 minutes, hands off | 5 minutes gone |
| 7 | Move "laptop ends" to five minutes from now in Google Admin. Note how long it takes to arrive | Homework closes too. Childline still opens. If the change has not arrived in 15 minutes, look again tomorrow |
| 8 | Restart with no fun left and the game tab restored | The game never becomes usable |

Row 2 is the whole project. If only one thing works at bedtime, it must be that.

### Evening two: a phone that can say yes

| # | Do | Must see |
|---|---|---|
| 1 | Start the home program. Add its address to the Google settings | The laptop shows a six-figure code. Fun is shut until a parent approves it |
| 2 | Approve it on the phone | Today's use appears on both sides, and matches |
| 3 | Fun spent. Press **give 15** twice, quickly | 15, not 30, within 30 seconds. The phone says "waiting", then "on the laptop, 17:04" |
| 4 | Press **stop fun** mid-game | The game goes, the Doc stays |
| 5 | Pull the plug on the home program and use the laptop | Nothing changes for the child |
| 6 | Phone hotspot instead of home Wi-Fi | Same rules. Buttons still work |
| 7 | Visit Childline, then search the database and logs for it | Nothing |
| 8 | Remove the pretend child from the laptop and add it again | "Not joined". After approval, no minutes come back |

If row 6 cannot be arranged that night, ship home-only. Limits work anywhere. Only the buttons wait.

## 5. Accounts and enrolment

- **One managed account per child,** free edition, in a "Children" unit of a domain the household controls. A second unit, "Trial", holds the pretend child. Every settings change goes to Trial first.
- **Add it beside the user already there. No wipe.** Chromium's source suggests this works whoever owns the laptop. If a child owns it, ChromeOS forces guest mode off and asks for a parent before adding anyone [report: critic]. If a parent owns it, the parent must turn guest off and limit sign-in by hand. **List every account still in use first,** or someone is locked out.
- **Do not enrol, and do not buy a licence.** What stays open is a reset or developer mode. From evening two a reset shows up as an unknown laptop. Think again at the first unexplained reset.
- **No virtual machine is needed for this plan.** It cannot show a lid, a real sign-in, or Google delivering settings to a real laptop. It may help later automated tests.

| A second homework account, if there is one, is | Then |
|---|---|
| Already on the household's domain | Easiest. Move it into the Children unit after the pretend child passes. It becomes *the* account |
| A personal Google account | Copy documents across before the school week. Delete nothing |
| Issued by the school | Leave it alone. Add it inside the child's browser session, allowing only the household and school domains [test] |

**Any old accounts are the escape hatch.** Our extension does not follow a Family Link user. During the school week set that user's limit on the laptop very low, and take any separate homework account off it.

### Google settings for evening one

| Setting | Value | Why |
|---|---|---|
| Our extension | force_installed, our update address, override_update_url on, button pinned | Cannot be removed; updates come from us |
| Other extensions | Blocked | VPN and proxy add-ons |
| IncognitoModeAvailability | 1 | Forced install does not reach Incognito |
| DeveloperToolsAvailability, ExtensionDeveloperModeSettings | 2, 1 | Tampering |
| TaskManagerEndProcessEnabled | false | Ending our process |
| CrostiniAllowed, ArcEnabled | false, false | Linux and Android are invisible to us |
| AllowedDomainsForApps | Household domain, plus the school's if needed | Other Google accounts [test] |
| ForceGoogleSafeSearch, SafeSitesFilterBehavior, ForceYouTubeRestrict | true, 1, 2 | The first two are off by default outside schools |
| URLBlocklist | `file://*`, `data:*`, `javascript://*`, `chrome://set-time`, translate proxies | A floor that needs none of our code. **Never `*`** |
| DisableScreenshots | Leave alone | Not needed |

Gemini and extra Google services: off. [report: platform-enrolment]

## 6. Data model

**Settings,** in Google Admin, one set per child. The fields are below.

| Field | Example |
|---|---|
| child, zone | "fox", "Europe/London". A nickname, because the child can read this |
| funMinutes | school 45, other 90 |
| opens, funOpens | 07:00; school 15:30, other 08:00 |
| schoolNight, otherNight | fun ends 18:30, laptop ends 19:00; an hour later on other nights |
| noSchool | Date ranges a parent types from the school's own page |
| homework, neutral, fun, shut | Lists such as `bbc.co.uk/bitesize` or `youtube.com/watch?v=...` |
| unlisted | "fun" or "shut" |
| tapMinutes | 20 |
| tickets | Scrambled ticket codes |
| server | Empty on evening one. Main and spare address later |

**On the laptop:** seconds used per real minute, today's homework taps, tickets used, the parent actions last received, the last time known, and 14 days of sites and titles.

**At home,** four tables:

| Table | One row is | Kept |
|---|---|---|
| laptop | An installation: child, hash of its key, last heard, version, fault | Until removed |
| minute | Laptop, real minute, kind, seconds | 90 days |
| visit | Site, title, time | 14 days |
| action | A parent's tap: what, who, for which day, **when it reached the laptop** | A year |

Use is a list of minutes, never a running total. That makes repeats harmless, and handles two laptops. A wiped laptop is simply a new row, so its earlier minutes still count against the day. [ran]

**One source of rules at a time.** To begin with it is Google Admin. When rules move to the parent page (step 5), a setting switches the laptop over completely. Never merge two lists.

## 7. Protocol

**Google to laptop.** Chrome hands the settings to the extension and keeps a copy for offline use. Changes usually take minutes but may take a day [report: platform-apis]. That is fine for a list of homework sites and useless for "stop now", which is the reason for evening two.

**Laptop to home.** One request, every 30 seconds while in use:

~~~
POST /sync   key in a header
  { version, fault, day, minutes:[...], visits:[...], applied:["a1"] }
  -> { joined:true, now, elsewhere:{day: seconds}, actions:[ every action for today ] }
  or { joined:false }
~~~

- **The reply is everything wanted for today, not a command.** If a reply is lost, the next one repairs it. [ran]
- "On the laptop" appears on the phone only after the laptop reports it.
- A strange or wiped laptop learns only "not joined".
- There are no version numbers to go wrong after a restore from backup. They arrive with step 5, when rules move here.
- **No WebSocket and no push.** A give or stop takes up to about 30 seconds. An open connection can also hold off extension updates [report: reliability]. Add one only if a parent complains.
- The laptop makes its own random key. A parent approves it by matching the code, within ten minutes. No secret goes in the Google settings.

**Two doors, one program.** Laptops use a public address. The parent page is reachable only over a private network, plus a one-time link per parent. Tailscale is the suggested route [report: security-privacy]; a parent must open that account. Passkeys come before any rule can be changed from the page.

## 8. Homework

- **Homework is a place, not a mode.** Pages on the homework list cost nothing and stay open when fun is spent, until the laptop closes.
- **The most specific entry wins.** Bitesize is homework, its games are fun, one approved video is homework, the rest of YouTube is shut.
- **Google Docs, Drive, Classroom and sign-in are built into the package,** so they open even if the settings never arrive.
- **"This is for homework"** on an unlisted page opens it at once, for 20 shared minutes a day. It never works on a listed fun site. It is in evening one, because without it real homework gets stuck.
- **First list:** about ten sites, chosen with the child. The catalogue in `uk-school-sites.json` helps. Nothing in it has been tried signed in.

**Known leaks, accepted at first:** a video inside Google Slides, chat in a shared Doc, a film in Drive. The record shows the time. Fix the first one if it happens.

## 9. Limits

- **One pot of fun a day.** A real minute costs at most one minute, however many windows. Anything visible counts, and so does anything making sound.
- **Two endings:** fun ends, then the laptop ends. Today sets the amount. Tomorrow sets the bedtime, so Friday is late and Sunday is not.
- The day turns at 04:00, in the household's time zone. A clock set back refunds nothing.
- Untouched for 3 minutes with nothing playing: the clock stops.
- Warnings at 10 and 3 minutes, on the button and as a notification. **Full-screen games may hide both** [test].
- **Paper tickets.** Ten slips, 15 minutes each, one use each. They need no phone, server or signal, so they are how a parent says yes on evening one, and later how they say yes when home is unreachable. A script prints them. The settings hold only scrambled copies, so reading the settings does not help. Keep the slips where a child will not find them.

**How the pages know.** A small script in each page tells the worker every 15 seconds whether it is showing and whether something is playing. That should also keep the worker awake while something needs counting. [test] A half-minute alarm backs it up.

## 10. Blocking

**The rules only ever open things.**

| Layer | Says | If lost |
|---|---|---|
| In the package | Shut every page. Open help sites and Google homework pages | Everything opens. See section 12 |
| From the settings | Open listed homework and searches. Shut the shut list | Google homework pages still open |
| For this session | Open fun, **only while time remains**. Shut all at laptop ends | Fun shuts. Right |
| Google settings | Adult sites, side doors | Needs nothing from us |

- Chrome enforces these while our code sleeps. The kernel works them out from the *same* decision the child sees. I compared the two for 21 addresses in 96 situations: 2,016 comparisons, no difference [ran, against my imitation of Chrome's rule engine].
- Chrome's rules miss moves inside a page and pages a site serves from its own store. So the worker also checks each address change and every open tab.
- **One word per child sets the style.** `unlisted: fun` is the open web paid for from the pot. `unlisted: shut` is an approved list. The pilot uses "fun". A younger child should have "shut" [report: blocking], but only once asking is quick (step 4).
- **YouTube:** shut in the example, with single videos allowed. If the child has it today, losing it without warning will sour the pilot. Parents decide before the school week.
- Our closed page is a real page: why, what still works, the homework button, a heart for help. No "blocked", no red.

## 11. Oversight

- **Evening one:** a My time page on the laptop, with the clock, today's sites and titles, and the rules. A parent looks by sitting next to the child.
- **Evening two:** the same list on the phone. Same entries, same words.
- **Help sites leave nothing:** no row, count, gap or label. A help visit costs nothing and looks like a search page or a shut lid. Say "we do not keep it", never "nobody can know": Google and Chrome may. The three names in the kernel are only a start. A parent checks the list by hand before the child uses it.
- The child is told before the first minute is recorded. The button is always visible.
- **No pictures, live view, AI or alerts.** Look at the record for two weeks before discussing any of them.

## 12. When things fail

| Failure | Child | Parent |
|---|---|---|
| Home program down, or no internet | Nothing changes. Rules and minutes are on the laptop. Tickets work | "Can't reach home" |
| Google unreachable | Last settings stay in force | Nothing |
| Our code crashes, laptop restarted | Homework and help open, fun shut | Silence, then "last heard" |
| Our code dies **mid-game** | Fun stays open until restart, past bedtime too | Same. Fixed in step 3 |
| Settings contain a mistake | Last good settings kept. If there are none, Google homework and help only | A fault line on the page |
| Record of minutes unreadable | Fun shut, homework open, "not your fault" | A fault line |
| Laptop reset | Evening one: **time and tickets come back, unnoticed.** From evening two: fun shut until approved, no refund | "A laptop is asking to join" |
| **Extension gone** | **Fun unlimited, nothing counted.** Google's settings still hold | "Last heard" is old. No alarm yet |

The last row is the one to fear. Forced install is the defence, so G3 comes before any feature. **Until step 3, parents must glance at "last heard" once a day.**

**Leaving is easy.** Remove the account from the laptop and carry on as before. Nothing was wiped, moved or deleted.

## 13. Build order

| Step | What | Go on only if |
|---|---|---|
| **0. Before evening one** | Write the wrapping and the browser tests, check the package holds no placeholders, script the ticket printer | Runs in a desktop browser. This proves nothing about the laptop |
| **1. Evening one** | Section 4 | G1 to G4 and row 2 pass, seen by a person |
| **2. Evening two** | Section 4 | Rows 3, 5 and 7 pass |
| **3. Hardening,** with the pretend child, over some days | Fun pages cover themselves when their time passes. Self-test at start. One message if a laptop asks to join. Nightly backup. Full laptop checklist from `test-strategy.md` | Lid, sleep, café Wi-Fi and an update all pass |
| **The week** | One child, five school days. **No new code except to fix a stop** | No homework minute charged as fun, no homework page shut by us, nothing handed in from any old account, and no parent would go back |
| **4. Asking** | "More time" and "open this site", with a message to the parents' phones | First answer wins. Median reply is quick enough that children use it |
| **5. Rules on the phone** | Lists, amounts and holidays move from Google Admin to the parent page. Passkeys first | A parent changes a school day without help |
| **6. Any other child and laptop** | Approved-list style for a younger child. Shared pot across laptops, already in the kernel | Another school week |
| **7. Whichever hurts** | Video shelf, Slides videos, in-person codes from the phone, a licence, "look now" | A named complaint, twice |

Only a person marks steps 1 and 2 done, writing the date, the version and what they saw.

**Spare time before evening one** is best spent on step 0, and on attacking it: a hunt for ways to charge homework, a hostile child's-eye review, and the kernel run against the 94 cases in `time-policy.md`. It is badly spent on steps 4 to 7. Code written before the week will be guesses.

**Stop the project if:** G2 or G3 cannot be made to work without a wipe or a licence the parents do not want; the school week fails twice for the same reason; or plan B turns out to be enough.

## 14. Left out on purpose

| Not in the two evenings | Why |
|---|---|
| Asking from the laptop | Pointless until it can reach a phone. Tickets and talking cover it |
| Rules on the phone | Google Admin does it. Clumsy, but free and already secure |
| WebSocket, push, queues, Kubernetes, home automation | Nothing needs them yet |
| Document migration | The pretend child has no documents |
| "Finish my go", rollover, free passes, limits per site | Rules are written in `time-policy.md` when wanted |
| Read-aloud and picture view for a younger child | Needed before step 6, not before |
| Pictures, AI, blocklists of our own, phones, consoles | Other reports advise against or later |
| Enrolment | Needs a wipe and £40 per laptop a year |

## 15. Where I differ from the other reports

| Question | They say | I say | Why |
|---|---|---|---|
| Where settings live first | Home server | Google Admin, then the server at step 5 | Removes the server from evening one. Cost: slow changes and a clumsy form |
| Probe before product | A throwaway probe [test-strategy] | Gates first, but with the real extension | Same questions, one install to debug. The gates still come before features |
| Try LeechBlock and SCOUT for a week first [buy-vs-build] | Yes | Keep LeechBlock as plan B | No school week exists until January, so the trial would delay without teaching |
| Homework list in the package [reliability] | Yes | Only Google's own pages. The household's list comes from settings | The package sits on a public address. It should say nothing about the family |
| Live channel | Sync, then WebSocket | Sync only | Until 30 seconds proves too slow |
| Extra time offline | A changing code from the phone, later | Paper tickets, now | Needs no app or clock |

## 16. What I ran

A throwaway test run with `node --test kernel.test.mjs`, not published here. **13 tests pass.** The laptop kernel and the server logic are tested against each other, with no stand-in for either.

I planted six bugs. Five were caught: flat rule priorities, a trusting clock, Docs charged as fun, loose matching of site names, and tonight's bedtime taken from today. **One was not:** removing the one-minute cap on gaps changed nothing, because a second cap on each stored minute hides it. Keep both, and test them separately in the real build.

My first draft also had a real fault. A clock pushed forward a day and then put back gave free play until the clock caught up. It is fixed, but needs a trusted time to put the day right: the server's, or on evening one the time the update host sends with each reply [test].

**What this does not show:** that Chrome accepts these rules, that a page can report what it is playing, that the worker stays awake, or that anything survives a lid. The rule engine in the test is mine, not Chrome's. Ticket use is not yet reported to the server, so a reset would make used tickets good again until that is added. The "fun shut until approved" rule is designed, not written. Nobody has given this a second reading.

## 17. Needs a real laptop

| # | Assumption | Settled by | If false |
|---|---|---|---|
| 1 | A free account can edit Docs on this domain | G1 | Pay, or use the school account |
| 2 | A managed account can be added with no wipe, whoever owns the laptop | G2 | A wipe with a parent first, or stop |
| 3 | Our own package is force-installed from a plain web host | G3 | Unlisted Web Store copy |
| 4 | Google Admin accepts our settings, lists included, and the extension receives them | Evening one, before row 1 | Put all settings in one text field |
| 5 | Packed rules that shut everything do not break Google or school sign-in | Rows 1 and 3 | Add the missing sign-in sites |
| 6 | Pages report showing and playing correctly with Split View, desks and picture-in-picture | Checklist A2.6 | Count every open fun tab as showing |
| 7 | Reports every 15 seconds keep the worker awake | Leave a game open 30 minutes | Rely on the alarm; coarser counting |
| 8 | Rules survive restart and an update, and play does not flash open | Row 8, step 3 | Rework the layers |
| 9 | The child sees a warning over a full-screen game | Checklist A2.8 | Sound, or leave full screen first |
| 10 | School account works inside this session | A real school login | Homework stays split. **This would undo the main aim** |
| 11 | The laptop reaches home from other networks | Evening two, row 6 | Spare address |

## 18. For the parents to decide

1. **Which child, and which laptop, goes first?** If there is more than one child, I suggest the one whose homework would gain most.
2. **Is there a second homework account, and what is it?** Answer this before evening one.
3. **If free accounts cannot edit Docs, would you pay £5.90 a month each plus tax?**
4. **YouTube during the pilot:** shut with single videos, or open and paid for from the pot?
5. **Fun minutes and the two closing times.** Mine are placeholders. Does homework stop when the laptop closes?
6. **How will home be reached from outside?** Needed by evening two, not evening one.
