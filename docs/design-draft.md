# Leftajar: recommended design (draft 2)

22 December 2026, revised after 45 attacks on draft 1. **Nothing here has run on a real Chromebook or Google account.**

## 1. The design in brief

One managed Google account per child, on the laptops a family already has, with no wipe and no licence. One small extension, forced on by Google policy, decides everything on the laptop. Homework is a list of free places; everything else is "fun" and shares one daily pot.

**A real child uses it for a school week before we build a server.** Until then a parent says yes with a paper slip, and looks at the record on the laptop with the child. The server, phone buttons and asking come afterwards.

This supersedes `prototypes/README.md`.

## 2. Platform facts

**Verified**: read in Google's documents or Chromium source, not seen on a real laptop. **VM**: seen today on a ChromiumOS 160 test image with a fake policy server. **Assumed**: unproven.

No. | Fact | Status and source
---|---|---
F1 | User policies reach free managed accounts on unenrolled Chromebooks | Verified [S1, R1, R2]
F2 | A self-hosted extension can be forced on without enrolment, irremovably | VM, 5 of 5 clean logins, after one unexplained failure [R3]. **Assumed** on a real Chromebook
F3 | A managed account can join such laptops without a wipe | **Assumed.** Source suggests yes [R4, R5]
F4 | Free accounts can create and edit Docs on your domain | **Assumed.** Google's pages disagree [S2, T1]
F5 | Google delivers our settings to the extension, unenrolled | **Assumed.** Untested in the VM [R3]
F6 | The school's account works inside the child's session | **Assumed** [R4]
F7 | ChromeOS daily limits run only for Family Link children, and lock the whole session | Verified in source [R2, S5]
F8 | Policy changes usually land in minutes but may take 24 hours | Verified [R2]
F9 | Dynamic rules persist; session rules vanish at a browser restart | Verified [S3]. At an *update*, the documents say they vanish; source leaves doubt [S6]. **Assumed**
F10 | Block rules can miss a site's own offline pages | Verified [S3]
F11 | Updates wait for an idle extension or a browser restart | Verified [S4]
F12a | An event wakes our sleeping worker | Verified [S7]
F12b | A page can wake a worker that was killed or hung | **Assumed**
F12c | Open games and Docs behave when the extension is updated or reloaded under them | **Assumed.** All our block rules drop while it is unloaded [S6]
F13 | Pages report correctly: showing, playing, touch inside frames, gamepads, picture-in-picture. Warnings show over full-screen games | **Assumed**
F14 | An unenrolled laptop can always be powerwashed, and the first account in afterwards may become its owner | Verified in source [R4]
F15 | Google's terms allow this at primary age, with parental consent | **Assumed.** A reading, not legal advice [R1]
F16 | The update address in the forced list is used once only, unless `override_update_url` is set | Verified [S5]

F2, F3, F4 and F6 can each sink the plan or its main aim.

## 3. Accounts and enrolment

- **One managed account per child**, Cloud Identity Free, on a family's domain. Four units: **Trial** (a pretend child), **Child 1**, **Child 2**, and **Rescue** (section 9). Settings go to Trial first.
- **Turn automatic licensing off first**, or each child may be billed [T1].
- **Add the account as another person at the sign-in screen.** If offered a reset, powerwash or enrolment, back out.
- **School account, if any:** add it *inside* the child's session, never at the sign-in screen, where our rules would not run [T1]. Allow only the two domains (`AllowedDomainsForApps`).
- **Strangers:** before a real child signs in, limit file sharing to family and school, and turn off Chat, Meet, Gemini and other unneeded services. Whether the free edition allows this is **assumed**; G1 tests it.
- **No enrolment**: it needs a wipe and a licence [R5]. See question 6.

**Who owns the laptop decides who else can use it:**

First account on it | Guest mode and strangers | Do
---|---|---
Family Link child | ChromeOS forces guest off; adding a person needs a parent [R4] | Never remove that account
Parent | Open until shut by hand | Turn guest off and limit sign-in
Child's managed or unsupervised account | **The child can open guest** | Powerwash; a parent signs in first

**The moved child's old accounts, on every Chromebook, permanently:** from step 4, on any old Family Link account, the daily limit is zero, or the account locked, and its games are blocked. If the child has a separate homework account, take it off every laptop. They must not know anyone else's password. Copy documents, delete nothing, keep the family group.

**After any reset,** follow the middle row, then add the child. Fun stays shut on a fresh install until a parent has checked the owner and guest mode *at the laptop* and typed a start code. Several batches of slips are printed at once, their scrambled codes held in Google settings (needs F5). Each batch has its own start code, which voids every earlier batch, so used slips stay used.

**Policy holds what changes about once a term and must hold when our software is dead.** First batch:

- Our extension forced and pinned, each unit with its own update address and `override_update_url` on. Google Docs Offline forced on too, because blocking "others" may disable it [S5]; whether Docs still needs it is assumed, and G4 settles it. All others blocked.
- Incognito, developer tools, ending processes, Linux, Android, Crosh and `chrome://set-time` off.
- SafeSearch, adult-site check and YouTube Restricted Mode on.
- Chrome's own AI off, since it is **on** by default [S5]: `GenAiDefaultSettings` 2; `GeminiSettings`, `AIModeSettings` and `SearchContentSharingSettings` 1.
- Translate copies, known proxies, known chat sites, AI chat sites and local files blocked.
- Lock when the lid shuts (`ChromeOsLockOnIdleSuspend`). USB storage and the dinosaur game off. Hide Gallery and Recorder unless homework needs them.
- **History deletion left alone:** we need it (section 8).

A script fails the batch if a help or homework address would be shut. Leave family DNS filtering off until every help site is proven under it.

## 4. Components

Part | Job | Hard stop | From step
---|---|---|---
Google policy | Keeps us installed; fixed floor; all rules until step 5 | n/a | 1
Extension | Counts, opens, shuts, warns, records | 1,500 lines | 1
Static host, outside the house | One signed package per version, one update file per unit | Files only | 1
Home server | One Node process, one SQLite file | 800 lines | 5
Parent page | One phone screen | 400 lines | 5
Outside checker | A hosted service that tests the laptops' public address and its certificate, and emails both parents on trouble | No code | 5

At a hard stop, remove a feature before adding another. 

**One place for rules at a time.** Google settings carry every list, amount and time until the server arrives. That day the server takes them all in one switch. Google keeps two things for ever: the floor above, and a copy of the **homework list**, which a parent pastes in each term and the server can never shut. So a reset laptop opens the family's homework with home unplugged.

**From step 5:**

- **Sync:** one HTTPS request every 30 seconds in use. The server returns *all* current decisions, so lost replies repair themselves; the phone says "waiting" until the laptop confirms.
- **Joining:** the laptop makes its own key and shows a code; a parent matches it. No secret goes in Google settings.
- **Ways in:** laptops use a public address. Parents use a private network, which is their only sign-in: no passkeys. The server holds neither a Google admin login nor the signing key.
- **The laptop distrusts the server:** it refuses rules that shut help, sign-in or homework, and caps fun at 240 minutes a day.
- **After a restore:** rules carry a version, and a restored server announces itself as new. Laptops keep their own rules until a parent answers one question: "Home was restored. Keep the laptop's newer rules?"

## 5. Homework

**Homework is a place, not a mode.**

- Listed pages are free, with no button, until the laptop closes. The most specific entry wins. When fun runs out, only fun closes.
- **Packed in the extension:** Google's file *editors*, Drive, Classroom and sign-in, by path. Published Google files (`/pub`, `/htmlpresent`) and Google Sites are ordinary unlisted pages. The family's own list is not packed, because that file is public.
- **YouTube inside a Google file is shut** by a packed rule. `youtubeeducation.com`, used for work set in Classroom, stays open.
- **A site that cannot be split by address is fun**, Scratch and BBC games included. A set Bitesize game costs a few fun minutes or a slip.
- Start with 10 to 20 sites the school really sets.

**The homework slip.** For an early worksheet on a site nobody listed. A parent types a paper code at the laptop, and *that site*, plus wherever it sends the child to sign in, is free until 04:00. It works at any hour with no server or phone. It cannot open Google's floor or listed fun, and its use shows in the record. There is no "this is for homework" button: it would be a second pot.

## 6. Limits

- One pot per child per day. **Each day type has an opening and a closing time for fun, and for the laptop.** Before opening, only help is open. Bedtimes follow tomorrow, so Sunday is a school night. Laptop end shuts websites, not files.
- **The clock rule:** fun charges while a fun page is visible, making sound, or playing anything, including picture-in-picture, even beside homework.
- **A stopped clock means a stopped game.** After 3 minutes with no touch, key or gamepad and nothing playing, the page is covered: "Still playing? Tap to carry on".
- **Search and new tab are free in passing.** After about 3 minutes of use, one results page becomes fun, recorded only as "Search". With the pot empty it shuts, but a new search still opens.
- Warnings at 10 and 3 minutes, and the child sees *why* the clock runs. A shut lid costs a minute at most.
- **Fun slips:** 15 minutes, one use, one laptop. They never move a closing time.

**What day is it?** The day turns at 04:00 UK time, once an online source confirms it; the date on any reply from our static host will do. Offline, a laptop may start *one* unconfirmed day; after that, slips only. When confirmed time is earlier than ours, we accept it and move the minutes back.

**The page deadline.** Chrome's rules hold no clock [S3], so if our code died mid-game, fun would stay open past bedtime. So each fun page is given a deadline: now plus the fun left, or closing time if sooner. At the deadline, unless given a later one, it stops its media and *leaves* for our "not open" page. Covering is only the fallback, since a cover does not stop picture-in-picture or sound. A fun page with no deadline shuts, so a dead worker opens no new fun.

**The morning after.** The "shut all" rule from last night outlives a dead worker, because a lid is not a restart. So the "not open" page works alone: it reads the saved hours, removes an expired closing rule and reloads.

## 7. Blocking

Layer | Holds | If lost
---|---|---
Packed | Shut everything; open help, sign-in, search and Google homework | Everything but Google's floor opens
Dynamic | The family's homework and shut lists | Google homework still opens
Session | Open fun, only within hours and while time remains; shut all but help outside laptop hours | Fun shuts

- At equal priority, allow beats block [S3], so keep separate priority bands.
- At every start the worker first clears all session rules (F9), then works them out from saved minutes, adds its script to open tabs and checks every open address. It also checks every address change, because of F10.
- **To start with, unlisted means fun**, under Google's floor and a short shut list. A missed homework site then costs minutes, not the evening. An approved list needs quick asking, so it waits for step 7, if a child needs it.
- Our extension cannot reopen what Google's list blocks (assumed, from source), so keep that list permanent.
- **YouTube is one site per child:** shut, or fun. No approval of single videos.
- **The "not open" page** says which rule shut this and since when, the rules' age, the versions, and the one next thing to do: wait, use a slip, or restart. It works with the worker dead and has a heart for help. A help address never appears on it.

**Asking (step 6).** "More time" or "open this site". One open at a time; the first answer wins; silence is never a no. A no holds until tomorrow, and the next Ask shows it. Both parents see each yes and the day's total. The child is told that parents will see the site's name.

## 8. Oversight and failure

**Recorded:** site, minutes, fun or homework, slips and asks. **Not recorded:** page titles, search words, refused pages, typing, page text, messages, pictures. So parents see "YouTube, 25 minutes", not which video. The child sees the same record and who changed which rule, but not anyone else's.

- **Notice first.** Nothing is recorded until the child has seen the notice, and nothing new until they have seen the new one. A toolbar sign is always visible. The notice also says: "Mum and Dad look after this Google account and could open it. We will tell you if we do."
- Visits last 14 days and backups 14 more, so tell the child 28.

**Help sites** are always open and never timed or recorded.

- One `mayRecord()` function guards every record, log and message, by exact match against the help list. A search naming a listed service counts as a help page.
- **Day:** searching, new tabs, settings, files and help share one line, "Laptop in use", with no length. We never show a total that fails to add up.
- **Night:** from laptop end to opening time the laptop never contacts home of its own accord. "Last heard" stops at closing time for everybody. If a child checks for a late yes, that contact is not kept. Sync requests are in no access log.
- **Chrome's history:** the extension deletes help pages, and searches naming a help service, from the laptop. Other searches stay, and Google or the router may keep more. The notice says so plainly, and we say "we do not keep it", never "nobody can know".
- **The list:** exact addresses only, one parent as owner, opened by hand each term, since lapsed charity addresses get reused. The heart page goes straight there, and shows 0800 1111 and 999 offline.
- **Worrying searches** such as "someone is hurting me" are not kept by us, so nobody is told. That protects a child afraid of someone at home, but a loving parent may miss a sign. They do stay in Chrome's history, and private browsing is off, so the notice must say so. A help card above such results needs a list of worry words, which we have cut; it is a choice in question 9.

When this fails | Homework | Fun | Who knows
---|---|---|---
Home server | Open | Normal | Checker emails after an hour
Internet | Docs already saved offline | Normal | "Can't reach home"
Our code, mid-game | Open, even past laptop end; if it died *after* laptop end, shut until opening time | Open games stop by their deadline; no new ones | The "not open" page
Our code, dead before opening time | Opens at opening time (above) | Shut | Same
Our code, after a restart | Open | Shut | Same
Bad rules | Last good set | Last good set | Parent page
Minutes unreadable | Open | Shut until a parent types a start code, or the server returns them | Child: "not your fault"
Reset, then rejoined | Open | Shut until a parent checks the laptop | The child has to ask
**Reset, then guest or another account** | **Unfiltered** | **Open and uncounted** | Only silence, as below
**Extension gone** | Open | **Open and uncounted**; Google's floor holds | Only silence, as below

**Silence.** We can notice the last two rows, not prevent them. In step 4 a parent looks at the laptop each evening: is our sign there, does today look right? From step 5 the parent page says the same day "Not heard from since Thursday 18:10. Shut, or in use?" After one day on which parents expect the laptop to be used, weekends included, both get an email, but only if the server itself was up. Faults are never treated as misbehaviour.

**The only message we send** is an email through the outside checker: "Look at the home page". No name, no site.

## 9. Build order

**One starting point:** the weekend-first kernel, wrapped in one new extension. Everything in `prototypes/` is reference only.

**Preparation, by agents:**
- Fix two faults reproduced in that kernel: `primary%2Dgames` passes as homework; a muted video is free, because no "playing" signal exists. Remove single videos and the shared pot.
- Cut the 94 time cases to what steps 2 to 4 do. Drop rollover, carry, passes, shared pots and single videos; add search, opening times and clock tampering. Then run them.
- Write `mayRecord()` first. At step 5, one test joins the *packaged* extension to the *real* server.
- Only if F5 fails, pack the rules in the extension, with slips as the fallback.
- Never call Chrome's management functions on ourselves: a suspect in the VM's one failure.

**A person, never an agent, signs off each step.**

Step | Build | Exit test on a real laptop
---|---|---
**0. Relief now** | LeechBlock NG on a child's present account (this step is for a family on Family Link): one shared limit, except homework, Google sign-in, Drive and help sites. **Raise Family Link's daily limit**, which would lock everything; keep its bedtime; limit each Android game there. Look for "Unlimited time" on a homework web app too | Pot spent: the game shuts; the Doc and Childline still open, *past the old daily limit*. A stopgap: the child can remove it
**1. Gates** | Pretend child, first policies, forced extension | See below
**2. Homework is free** | Lists, pot, hours, both slips, child's page. No server | With 5 minutes of fun: **the game shuts, the half-typed sentence beside it survives.** Then the list below
**3. Fit for a child** | Page deadline, morning rule, notice, help list, history clearing, update safety (below) | See below
**4. The week** | **No new code** except urgent fixes. Documents copied. One child, five school days, not the first week of term | No listed homework charged or shut by us, and nothing unlisted stuck for more than a minute. Nothing handed in from an old account. That child used no other account, on any laptop. No parent would go back. The child, asked in person, was not scared to look something up
**5. A phone that can help** | Server, joining, sync, record; give 15, stop, close later; rules as one text box and a few numbers; outside checker, backup | A double tap gives 15, not 30, within about 30 seconds. Server unplugged for a day: nothing changes for the child, and an email arrives. Phone hotspot: buttons still work. Account removed and re-added, server off: homework opens; then no minutes or used slips come back. **Restore to a blank machine, timed,** while the laptop holds newer rules: no homework site shuts. One parent's phone "lost": the other restores access from the written steps
**6. Asking** | Ask, only if the week showed the need | Both parents answer from outside. A repeat shows the earlier no
**7. Another child** | Simpler pages or an approved list, if a child needs them | Another good school week

**The gates (step 1):**
- **G1** The free account edits a Doc. An outside account tries to share one with it; record what happens. If it cannot be stopped, the parents decide before going on.
- **G2** It signs in with no wipe, `chrome://policy` shows our settings, and no Gemini, Lens or AI Mode button shows.
- **G3** The extension arrives, shows Google's settings (F5) and cannot be removed. A version published only to Trial does not reach Child 1.
- **G3b, the cheap rival.** Force LeechBlock on the pretend child and try step 2's tests that apply. Google cannot fill in its settings [T2], so a parent types them, with a password, on each laptop, and again after a reset. If it holds, use it for the real child while ours is built, never both at once. **If the parents miss nothing after a school week, stop there.**
- **G4** After a restart with Wi-Fi off, the extension holds and an existing Doc opens and edits. The edit arrives later.
- **G5** Real homework is handed in, through the school account if there is one.
- **G6** No guest button; a strange account is refused; a zero Family Link limit does not touch the managed account. Then, *only on a laptop whose files are copied off and whose loss of the old owner the parents accept*, powerwash and write down exactly what a child can reach. Take that to question 6 before step 4.

**Step 2, also:**
- Restart with the pot spent: the game stays shut. At 05:00 the game and the web are shut.
- With the pot empty, YouTube in Slides will not play, and the Slides text survives.
- A controller, a game in a frame, a muted picture-in-picture video, a second desk and Google's search games each charge or stop.
- Clock pushed forward twice offline, or the time zone changed: one new day at most, and the true day returns with Wi-Fi.
- Wi-Fi off: a fun slip works. No server: an unlisted homework site opens by slip within a minute.
- Account removed and re-added: fun is shut, and after the start code a used slip is refused.

**Update safety (step 3):**
- A tiny starter file that rarely changes loads the rest. If that fails, it shuts fun, keeps homework and asks for an update.
- **Undo** means old code, already signed under a higher number, published beside each release.
- **Rescue** is the last resort: a Google unit with the floor and no extension. Homework works; fun is unlimited.
- Updates load when the screen locks, or after 10 idle minutes with no fun page open.
- A parent holds the signing key, with a spare kept apart. Two Google admin accounts, recovery codes on paper.

**Step 3 exit tests:**
- Kill our code mid-game, also full screen, popped out, and with sound from a background tab: picture and sound stop by the deadline.
- Let laptop end pass, kill the worker, shut the lid. After opening time, homework opens.
- An update lands with a game and a half-typed Doc open: the game is charged or shut, the Doc is untouched.
- Publish a version that crashes; recover by the written steps, and time it. Time a move to Rescue too.
- At bedtime with fun spent, a parent opens every help site and reaches the start of Childline's chat.
- Compare an evening with a 22:30 help visit against one with an idle new tab: a second person cannot tell which is which from the child's page, extension storage or Chrome's history. Repeat at step 5 with the parent page, server, logs and backups. Write down what Google's activity page and the router show.
- The child says in their own words what is seen, what is not, and where the heart is.
- A parent who did not build it clears three planted faults using the "not open" page and one printed card.

**Releases** go to Trial, then one child, then the rest, never on a school evening.

**Stop the project if** G2 or G3 needs a wipe or a licence you do not want, step 4 fails twice for the same reason, or step 0 or G3b turns out to be enough.

**Way back, at any step:** restore the Family Link limits, copy new work back, remove the managed account.

## 10. Accepted risks

Risk | Why accepted | Look again when
---|---|---
Reset, then guest or another account: unfiltered until a parent notices | Only a wipe and a licence prevent it | G6, or the first unexplained reset
Extension gone: fun unlimited, though Google's floor holds | Forced install makes it rare | It happens once
A game may run to its deadline after a crash | Never past the pot or bedtime | Step 3 shows otherwise
Films in Drive, chat in a shared Doc, time in Files | Hard to tell from work. Charge laptops outside bedrooms | Someone complains twice
Parents see sites, not videos or searches | Protects help-seeking; far less to build | A parent asks twice
A help site we forgot is recorded by name, and shut when fun is | Reviewed list; asking a grown-up still works | Each termly check
Chrome, Google or the router may keep a trace of help | We do not control them. The child is told | Step 3 shows how much
A child holding an unlocked parent phone can say yes | A passkey session would not stop it either | It happens
One service may carry the laptops and the parents home | Slips, with a parent at the laptop, work without it | It fails twice
A child using two laptops gets two pots | Depends on the home; check (question 5) | Question 5 says yes

## 11. Not doing

- Sign-up, billing or other families.
- Screenshots, live view, AI, scores, automatic penalties.
- Live connections; a server that edits Google settings; passkeys; phone push.
- Blocklists of our own beyond a short shut list, per-site limits, rollover, earning fun, a shared pot.
- Timing Android apps; locking the whole laptop.
- Phones, tablets and consoles, for now.
- Any open-screen-monitor code.

Later, build only what someone has complained about twice.

## 12. For the parents to decide

**Before step 1**
1. If a child has a separate homework account, is it personal, on your domain, or the school's?
2. If free accounts cannot edit Docs: pay about £5.90 per child a month plus tax [T1], or keep work in the school account?
3. Who was first on each laptop? Note model, version, update end date and free space, and copy Downloads elsewhere: very low space can delete files [R5].
4. Does a child play Android games? Those go. If that is most of their play, this replaces little.
5. Which child goes first, and does any child use more than one laptop?

**Before step 4**

6. Having seen G6: would you accept a wipe and about £40 a laptop a year plus tax [R6] to close the reset hole? I suggest only after an unexplained reset, knowing it may look like silence.
7. Fun minutes, opening and closing times. Does homework stop at laptop end? Written as yes.
8. Is the filtered web, paid for from the pot, right for the first child? If you want an approved list, Ask must be built before the week. YouTube: shut, or fun?
9. **Worrying searches.** Written as: not kept, nobody told, no help card. Agreed? Or add a short word list that shows Childline's number above the results and clears that search from Chrome's history, still telling nobody? I lean towards adding it. Settle this before the notice is written.

**Before step 5**

10. How will laptops reach home from outside? I suggest Tailscale, which needs an account. Fix the address first, and turn off the server's sign-in expiry. The outside checker needs an account too.

**Before step 7**

11. **An approved list.** Ours vanishes if the extension does, leaving the filtered web. Google can hold it instead, but each new site then needs an Admin change and up to 24 hours. I suggest ours, with a line on the parent page: "Not heard from: the approved list may not be working".

## Sources

Read for this draft: **S3** [Chrome block rules](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest). **S4** [extension updates](https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle). **S5** [Chromium policy definitions](https://github.com/chromium/chromium/tree/main/components/policy/resources/templates/policy_definitions): ExtensionInstallForcelist, ExtensionSettings, ExtensionInstallBlocklist, GenAiDefaultSettings, UsageTimeLimit, ChromeOsLockOnIdleSuspend. **S6** [Chromium rule service](https://github.com/chromium/chromium/blob/main/extensions/browser/api/declarative_net_request/rules_monitor_service.cc), main branch, which your laptop may not match. **S7** [worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle).

From the project's reports: **S1** [Admin user policies](https://support.google.com/chrome/a/answer/2657289?hl=en). **S2** [Cloud Identity editions](https://docs.cloud.google.com/identity/docs/editions). In `docs/research/`, with their own links: **R1** platform-enrolment-verify, **R2** platform-apis-verify, **R4** critic, **R5** no-wipe-verify, **R6** platform-enrolment. **R3** `docs/vm-live-results.md`. In `docs/topics/`: **T1** migration, **T2** buy-vs-build.
