# Architecture, trust first: the child can see it, ask it and argue with it

Date: 22 December 2026. A proposal for one household. Nothing here has run in Chrome, on a Chromebook or with a child.

Labels: **[report: name]** from a companion report. **[ran]** checked today by a small throwaway model. **[judgement]** my call. **[test: A1.2]** unproved, with the row in `test-strategy.md` that settles it. "Play" means leisure time. Names (Sam, Alex, Ava, Ben) are invented.

## 1. The proposal in one page

**One idea:** nothing may bind a child until the child can see it, and nothing may be recorded until the child has been shown that it will be. That is built into the code paths, not promised in a policy.

1. **One managed account per child**, on a Google domain the household controls, on the laptops already in use, with no wipe and no device licence.
2. **One small extension, one small home server, one web page for parents.** Nothing else.
3. **Homework is a place, not a mode.** Pages on the household's homework list are free. The list is packed inside the extension, so homework stays open when our own code or server breaks.
4. **Asking is the centre of the product.** An ask is a stored fact with a visible life. Silence never becomes a no. An older child's "this is for homework" is believed at once, for a limited time each day.
5. **Child and parents read the same record**, from the same function on the server. There is no "parent only" version to drift.
6. **Limits come in two steps.** Rules that need no measuring are firm from the first day: site list, closing times, Stop. The play allowance only starts closing things after its clock has been shown to be right for three school days.
7. **No pictures, no AI, no score, no secret alerts.**

**Enforcement follows; platform proof does not.** A throwaway probe on the real laptop still comes before any feature. If the probe fails, this design falls with all the others.

**Before writing any code**, spend one school week on the free test in `buy-vs-build.md`: LeechBlock on whatever accounts the children use now, with homework sites and help sites excepted. It may solve the main problem for nothing. I would skip that report's second tool, SCOUT, or keep it very short: it records visits to help sites, which breaks the first promise we make to the children.

## 2. The promises, and what makes each one true

This table is the architecture. Every row has one mechanism and one test. If a feature breaks a row, the feature goes.

| We tell the child | What makes it true | Proof |
|---|---|---|
| "You can see everything we can see" | The server has one function that reads the record. It takes a child and a day. It is not told who is asking | A5.2 |
| "We will tell you before we write down anything new" | The laptop records only kinds listed on the last notice **this screen has shown**. The server refuses the rest as well. Minutes still count before the notice, but with no site name | [ran] |
| "If a rule changes, you can see who changed it" | The change and its line in the child's list are saved together, or not at all | [ran] |
| "Homework never uses play time" | Only pages labelled play, or the homework tap, can create a charged minute. Homework minutes are noted separately | A2.9, A3.2 |
| "No answer is not a no" | Nothing in the code can turn an open ask into a no. Time asks end the day as "unanswered" | [ran] |
| "The heart is private from us" | One function decides what may be recorded. A help visit gives exactly what a new tab gives | [ran]; A5.3, A5.4 |
| "Your clock is fair" | The clock says why it is running. It closes nothing until it has been checked | Gate in section 14 |
| "We will not look secretly" | Version one has no way to take a picture. If one is ever added, the laptop draws the notice, so the server cannot ask for a silent look | Release check: no capture call in the package |

**What is not up for negotiation.** The best line in the old project was "Safety Rules: Parent authority, child input welcomed but not required" [report: vision]. Keep it. Showing a notice is a display, not a request for consent. A child who closes it, or never taps it, does not stop the recording or the rules. The old build made consent a gate, and its limits and pictures sat behind that gate [report: why-failed].

**What parents promise back**, read aloud in the first talk: we will not get round this page by looking in secret; we will ask before we get cross; telling us about something bad will not cost you the laptop.

## 3. Accounts and enrolment

| Question | Decision |
|---|---|
| Child's account | New managed user on a Google domain the household controls, in a separate "Children" unit. Free edition first |
| Cost if free fails | Google's pages disagree on whether free users can create Docs using any storage on the domain [test: A3.1]. The fallback is £5.90 per child per month plus tax [report: migration]. **Check automatic licensing is off before creating anyone** |
| Any Family Link account | Kept, never deleted. It is the archive and the way back. Set a very low limit on it on the laptop |
| Any old homework account | Documents copied, then the account comes off the laptop. Left on, it is an unlimited way round. If it is already on the household's domain, keep it as *the* account instead |
| School's own Google account, if there is one | Added *inside* the child's session. Our labels go by web address, so Docs in the school account are homework too. Allow only the family and school domains [test: A3.6] |
| Enrolment | Not now. £40 per laptop per year, plus a wipe. Buy at the first unexplained reset |

**Who owns the laptop decides the first evening's work** [report: critic, from Chromium source, untested].

- *A parent was the first person on it:* turn guest off by hand, and limit sign-in to a named list. List every account still in use first, or someone is locked out.
- *A Family Link child was first:* ChromeOS keeps guest off and asks for a parent's approval to add people. **Leave that account on the laptop**, because it is what holds those doors shut.
- *Unclear:* stop, and settle it with rows B1 to B3.

**The floor, set by hand in Google Admin.** It needs none of our code: our extension forced on, other extensions off, Incognito off, developer tools and task-ending off, Linux and Android off, SafeSearch and the adult-site check on, YouTube restricted, clock-setting pages closed, and help and school sites on the allow list. Values are in `bypass.md` and `blocking.md`. Where those two differ: use the filtered family DNS setting from `blocking.md`, since it travels with the laptop, and use the named-domain setting above in place of "no second account" if the school issues accounts.

No Google admin credential goes near our server. Use a separate super admin account with a security key, not anyone's daily one: it can reach every account in the domain.

**Whose domain** is for the parents (section 18). If free accounts are used for homework, the domain may need storage to share.

## 4. Components

~~~
 CHILD'S LAPTOP                                HOME
 +----------------------------------+          +---------------------------+
 | Google settings (the floor)      |          | One program, one SQLite   |
 +----------------------------------+          | file, one container       |
 | Our extension                    |  sync    |                           |
 |  label()   what kind of page     | <------> | laptop door (public relay)|
 |  mayRecord() the only way out    |  30 s    |   join, sync, update file |
 |  rules     three layers          |          |                           |
 |  clock     minutes, not totals   |          | parent door (private net) |
 |  pages     My laptop, Not now,   |          |   Today, Week, Look back  |
 |            We asked, See, Help   |          +---------------------------+
 +----------------------------------+              |  bland phone message
                                                   v
                                            both parents' phones
~~~

| Part | Job | Notes |
|---|---|---|
| **Extension** | Decides, explains, records, asks | Works fully offline from saved rules. Draws every notice itself |
| **Server** | Holds facts, passes them on, tells phones | Node and SQLite, one copy. Never decides in the moment |
| **Parent web page** | Three screens and one sheet | Installed to the phone's Home Screen. Passkeys to sign in. No native app |
| **Shared code** | `label`, `decide`, day and minute rules | One copy, used by both sides. The laptop's answer is the one that counts |

**Reaching home:** Tailscale Funnel for laptops, private Tailscale for parents, a spare address in the managed settings [report: security-privacy]. **A signed copy of the extension file also sits on a plain static host**, so a reset laptop can get it when home is down [report: reliability]. The signing key is never on the server.

**Home automation and Kubernetes:** neither is required. Any container host will do. A home automation system, if a household has one, may later get a key that reads minutes left and adds 15.

**Size guard** [judgement]: a comparable project is about 3,800 lines before tests [report: buy-vs-build]. If this passes 4,000, stop and ask what crept in.

## 5. Labels and rules

Every page gets one label. The most specific entry wins.

| Label | Uses play time | At zero play | Recorded |
|---|---|---|---|
| Help | No | Open, even after closing | Nothing |
| Homework | No | Open | Site and minutes, no titles |
| Neutral (search, sign-in) | No | Open | Search words only |
| Play | Yes | Closed | Site, title, minutes |
| Not open yet | Not applicable | Closed, with Ask | Shown as "asked about", never as "tried to" |

**Two categories, not three.** `uk-school-sites.md` proposes "learning play" with its own allowance. I reject it for now: a child cannot predict it. If a parent would be happy with an hour of it, it is homework. The Scratch editor is homework; other people's projects are play. Bitesize's shared games address is play, with single games approved by path.

### Three layers, starting from shut

Chrome's block rules keep working while our code sleeps. So the package shuts everything, and later layers mostly open things [idea from report: reliability]. "Mostly", because the saved layer also holds refusals and play exceptions.

| Layer | Holds | If lost |
|---|---|---|
| Packed in the release | Shut all. Open help, sign-in and the homework list, with its play exceptions | **The web opens.** Check it at every start |
| Saved ("dynamic") | Every label the parents have set since | Packed homework still opens. Newer homework and play shut. **Two gaps:** a play exception added since the release, inside a packed homework site, opens free. On the open web, a refused site opens. Read the rules back at every start |
| This session only | Play sites, **only while play is allowed**. Also the "laptop closed" rule | Play shuts. Homework and help stay open |

I wrote this as Chrome-style rules and compared it with the rule in words [ran]:

- They agree for 25 awkward addresses in 16 states (400 cases), and across 3,000 random trials.
- Removing the session layer, or both later layers, shut play and left packed homework and help open.
- Losing only the saved layer behaves as the table says, gaps included.
- **One trap, which the build must keep a test for:** at equal priority Chrome lets "allow" win. If packed and saved rules share a priority, a parent moving a packed homework site to play has no effect. Each layer needs its own step.

The comparison uses my small stand-in for Chrome's matcher. It shows the plan is consistent, not that Chrome agrees [test: A4.1, A4.5].

Two things block rules cannot do, so the extension also checks every address change and every open tab: moves within a page (YouTube's next video), and pages a site serves from its own store [test: A4.3, A4.4]. A YouTube frame inside Docs or Slides counts as play and is the only part that closes [test: A3.5].

## 6. Homework

**The everyday case needs no action.** The page is on the list, the clock picture turns into a book, and nothing is charged.

**For a page not on the list:**

| | Young child | Older child |
|---|---|---|
| Starting point | Listed sites only | Listed sites only |
| "This is for homework" | Sends an ask | **Opens at once**, up to 20 minutes a day in total, and tells parents |
| Never works on | Anything listed as play or refused, or stopped by the floor | Same |
| Parent answers | Always, today, just this page, not this one | Same |

This settles a clash. `homework-model.md` opens unlisted pages at once; `blocking.md` opens nothing without a parent. The answer is one number per child, `tap_minutes`: 0 for a young child, 20 for an older one. **That number is how trust grows.** Raise it at a birthday. It is not earned, lost or shown as a score.

An older child's tap costs something real: up to 20 minutes a day on a page no parent has seen, with only Google's filter and the family DNS behind it. I think that is the right price for not failing a worksheet while no parent can answer [judgement].

**Teacher videos:** list `youtubeeducation.com`. An ordinary YouTube link needs one approval for that one video. **YouTube itself stays closed.** New UK rules for under-16s start on 26 May 2027 and may end supervised YouTube [report: roadmap], so build nothing on it. A page of parent-picked videos comes after the first release.

**Known leaks, accepted:** chat in a shared document, a film kept in Drive, playing inside the Scratch editor. Long homework totals show them. The response is a question, not a rule.

## 7. Asking

~~~
 child taps          laptop saves it        home has it         a parent answers
 [Ask] ------------> "Sending" -----------> "We asked" -------> yes / no / come and talk
                        |                      |
                        | no connection        | 10 minutes: "No answer yet. Go and find us."
                        v                      | day ends (time asks): "No one said no"
                   "Not sent yet"              | site asks wait
                                               | child taps "Stop asking"
~~~

- "We asked" appears only when home has stored the ask.
- While that page is open it checks every three seconds, so an answer feels quick. Everything else uses the ordinary 30 second sync. **That removes the need for a live connection in the first release**, and with it the risk that a busy extension never updates.
- One open time ask per child and one per site. First parent to answer wins. The second sees who answered and when.
- Giving 15 minutes unasked also answers an open ask, so two parents cannot double it by accident [ran].
- Every no carries the parent's name and one of a few reasons. "Come and talk" is always there.
- **Waits after a no:** 30 minutes for time. For a site, the evening if it was asked for as homework, otherwise 7 days. A parent can tick "no more today".
- Approving a site opens the waiting tab by itself.
- In both parents' quiet hours the child is told at once, not left waiting.

**In person** is the best answer for a young child. The parent opens their own phone and taps. A changing offline code is only needed when home is unreachable, so it waits for the second release.

**If parents do not answer, this design fails**, more than one that leads with limits. So measure it: at least half of daytime asks answered within three minutes. If not, widen the list or the tap rather than sending louder messages.

## 8. Limits

One pot of play minutes per child per day, across laptops. The rules are those of `time-policy.md` and I would not change them: days run 04:00 to 04:00 UK time, one real minute costs at most one, a gap costs at most a minute, overspend is shown and never taken back.

| Rule | Needs measuring? | Firm from |
|---|---|---|
| Site list, adult-site floor | No | First day |
| Play closes, then laptop closes | No, it is a time on the clock | First day |
| Stop play; Pause everything | No | First day |
| **Play allowance** | **Yes** | **After the counting days** |

**Counting days.** At zero the child sees the real "play time is done" page, with one extra button: "Carry on". Everything else runs as it will later. Turning the pot on is one setting, `pot_closes`, and the child is told the day before.

**The hole this leaves, plainly.** A new managed account has no Family Link limits from its first minute. During counting days the worst case is play from "play opens" to "play closes", on listed sites, with a parent able to stop it. That is bounded, but it is more than the allowance. If it is still too much, a parent can tap Stop, or turn the allowance on early.

**Warnings:** 10 and 3 minutes for play, 15 and 3 before the laptop closes. A 5 minute "Finish my go" once a day. A young child sees a shrinking bar and pictures, never a number.

**Closing times follow tomorrow**, not today: Friday is a late night, Sunday is a school night. The parents' Week page needs that changed from `parent-ux.md`.

After the laptop closes, homework stops too, and a parent can add 30 minutes with one tap. Help stays open.

## 9. Blocking

- **Each child starts on a list.** A young child stays there. An older one moves to the filtered open web only when parents decide; the rule layers already allow it.
- **First list:** what the school actually sets, checked one by one with the child's login (A3.2), plus favourites chosen together. Copy addresses from `uk-school-sites.json`, but enable only those.
- **Search:** Swiggle for a young child; Google with SafeSearch locked for an older one. Images tab and AI Mode closed for all.
- **Words:** "not open yet", never "blocked". Adult, gambling and proxy sites have no Ask button, just "Tell a grown-up", and the child is told they are not in trouble.
- Our own list does not chase bad sites. Google's check and the family DNS do that.

## 10. Oversight: one record, two readers

**Recorded:** sites with minutes, titles on play sites, search words, asks, and what parents changed. **Never:** typing, page text, messages, document names, pictures.

| Data | Kept |
|---|---|
| Sites, titles, searches, asks | 14 days |
| Play and homework minutes per day, no site names | 90 days |
| Rule changes | 1 year |
| Nightly encrypted backups | 14 days, so **the child is told 28 days** for the first row |

**The child's page "What grown-ups see"** shows the same entries, in the same order, with the same "Now" line. From the second release a child can mark a line "by mistake" or "not me", and both sides see the mark.

**Rhythm:** a daily page, silent unless something is worth asking about, and one weekly five-minute look together on the child's own page. The weekly look is the feature; the record is there to support it.

**Help sites.** `critic.md` suggests "help site, not recorded". I reject that: it gives the child away. The label is **"Laptop in use"**, the same as a new tab, settings or an unlabelled page. In the model, an evening with a Childline search and visit left a database identical to one with two blank tabs [ran].

We can only promise for ourselves. Chrome's history, Google and home DNS logs may still hold a trace (A5.5). The child is told "we do not keep it", never "nobody can know".

**The history permission stays out of the first release.** Two reports want it for opposite reasons: one to erase help visits, which needs deletion allowed; one to find use without our rules, which needs it forbidden. If added, use it for the first and never the second.

**No picture code in the first release.** "Look now" may follow only if, over two weeks, a parent writes down a question the record could not answer.

## 11. Data model and protocol

A working draft of every table, not published here, loads in SQLite, and the checks run against it.

| Table | Holds | Point worth noticing |
|---|---|---|
| `child` | view, `tap_minutes`, `pot_closes` | The three things that differ as a child grows |
| `install` | hashed key, last seen, rules version in force, self-test, **last notice shown** | One per child per laptop. New after any reset |
| `place` | host, path, query, label, who, when, optional day | Today-only approvals carry a day |
| `hours`, `calendar` | allowance and closing times; school, weekend or holiday | Parents type term dates once a year |
| `ruleset` | the published version the laptop runs | Never edited, only replaced |
| `ask` | kind, place, reason, state, answer, who | The database allows only one open ask of each sort |
| `extra` | minutes or a moved time, one day, tap ID | The same tap ID counts once |
| `minute` | install, UTC minute, kind, seconds | Facts, never a running total. No "help" or "neutral" kind exists |
| `entry` | site, title, search, video or closed page | The server adds one only if its kind has been shown |
| `notice`, `change` | what is recorded; who changed what | Both readable by the child |
| `day_total` | minutes per day, no names | What is left after 14 days |
| `parent`, `passkey`, `phone` | sign-in and where to send messages | Two passkeys each |

### Messages

**Join.** A parent opens "Add a laptop", which opens the door for ten minutes. The laptop makes its own key and shows a six-figure code. The parent matches the code, picks the child and approves. No joining secret in Google settings: a child could read it, and a wiped laptop could rejoin unseen.

**Sync**, every 30 seconds while awake. It is also the health message. One request does everything:

~~~
 laptop -> home   seq, rules {era, version, read back ok}, noticeShown, selftest,
                  now {label, since}, minutes[], entries[], asks[], withdrawn[]
 home -> laptop   time, era, rules or nothing, notice or nothing,
                  extras for today, answers, minutes used on all laptops, ack
~~~

- Everything carries an ID or a natural key. A lost reply or a repeat changes nothing [ran].
- Rules carry a version and an **era**. A server restored from backup gets a new era, so laptops accept its lower version [ran].
- The laptop refuses rules with unknown fields, wildcards, or anything touching a help site [ran]. It installs them in one step, reads them back, and only then reports them in force. The parent page says "waiting" until that report.
- A help visit must not change the size, timing or content of a sync, compared with a new tab. Content is checked [ran]; size and timing are not.

**Knock.** An unknown or cancelled key gets one answer: "not joined" [ran]. Both parents are told once: "A laptop is asking to rejoin. It may have been reset."

**No commands.** Stop, +15 and approvals are facts with an end time that the next sync collects. Nothing can be lost by missing one message. Worst wait is about 30 seconds plus travel, if checks run on time. `test-strategy.md` row A2.11 asks for 5 seconds; I would relax it to 35 for unasked actions and keep 5 for an open "We asked" page. Add a live nudge only if parents complain.

## 12. When things fail

| What fails | Homework | Play | Child sees | Parents |
|---|---|---|---|---|
| Home server, broadband or relay | Open | As normal, from saved rules | Nothing, unless they ask: "Not sent yet" | An outside watcher emails after an hour |
| Laptop offline for days | Open where the site works offline | As normal, new day each 04:00 | One quiet line | "Last heard 16:52" |
| Our code crashes and restarts | Open | At most a minute uncounted | Nothing | Nothing |
| Minutes unreadable, or rules will not install | Open | Shut | "This is not your fault" | One message |
| **Laptop wiped, or not yet joined** | Packed list open | **Shut** | "Ask a grown-up to reconnect me" | Both told once |
| **Extension gone** | Open | **Open and uncounted.** Google's floor remains | Nothing | Silence is shown. A message after three school days |
| Clock pushed forward offline | Open | May gain a new day | Nothing | Corrected and shown once online |
| Our code dead at closing time | Listed pages stay open | Open play may stay open until restart | Nothing | "Last heard" |

**The tone rule:** a fault is reported as a fault. "This is often a fault. Check together." No automatic penalty, ever. Silence is never evidence.

**A reset is a conversation, and it is announced in advance.** Children are told on day one that a reset messages both parents. Used minutes come back from home, so it gains nothing.

## 13. The clashes, settled

Those not already settled above.

| Question | Decision | Why |
|---|---|---|
| Play before joining: 60 minutes or none | None | Otherwise each reset earns an hour |
| Second Google accounts | Off if the school issues none; otherwise named domains only | Homework comes first |
| "Play" or "fun" | Play | The children's copy already uses it |
| Restriction schedule in Google Admin | Off | It shuts help sites too |
| Clock forward offline | Allow, correct later | A real trip looks the same |
| Parent code offline | Second release | A parent's own phone covers most cases |
| Quiet but busy laptop at home | Show only | No false accusations |
| Daily or weekly summary | Both: silent page, weekly talk | One is for looking, one is for talking |
| Household faults | A silent message to whichever parent runs the server | Not a matter for the children |

## 14. Build order

Each step ends at a gate. A person at the laptop signs it off.

| Step | What | Gate |
|---|---|---|
| **0. No code** | LeechBlock week on current accounts. One pretend child account, the floor, and one real piece of homework opened, edited and handed in | Is the pain still there? Do Docs work free? Does the school account work inside? |
| **1. Probe** | Throwaway extension: forced on, one block rule, minute tick, which pages are visible or playing, a test banner | Gate 1 in `test-strategy.md`: every P row in A and B answered; A1.2, A1.4, A4.1, A4.5, B2, B3 pass |
| **2. See** | `mayRecord` first, before any other product code. Join, sync, notice, "What grown-ups see", help page, labels, site list, closing times, parent's Today | A5.2, A5.3, A5.4, A2.10, A6.1 on the laptop, with the test child |
| **3. Ask** | Ask for time and site, homework tap, answers, phone messages, +15, Stop play, Pause | A2.12, A2.17, A3.3, A3.4, A4.2. Each parent can use it untaught |
| **4. Count** | Play clock with its reason, "carry on" at zero. **One child moves over**, after the talk | Three school days: clock within 5 minutes of a parent's own notes each day, no homework charged, and the child can say why it runs |
| **5. Close** | Allowance closes play. Two warnings, Finish my go, tab return | Gate 2, then five school days on the pass list in `test-strategy.md` section 9 |

Then any other child. After that, Family Link, where it was in use, stops being used on the laptops. **Steps 2 to 5 together are the first release.** Step 4 is the earliest point it is useful to the family; step 5 is the point it replaces Family Link there.

Step 4 puts a child on it before the full sheet is done. So the smoke rows that do not concern the allowance must pass first, homework and help rows without exception.

Avoid starting step 4 in the first week of term.

**Second release, only if a real week shows the need:** page of picked videos, offline code, marking a line as wrong, live nudge, history clean-up for help pages.

**Words still to write.** The children's copy lacks these. Drafts:

| When | Older | Younger |
|---|---|---|
| Counting days, at zero | "Play time would stop here. We are testing the clock. You can carry on." | "We are testing the clock. You can carry on." |
| Play closed for the night | "Play is closed for tonight. Homework is still open." | "Play is asleep. Homework is awake." |
| Parent stops play | "{who} has stopped play for now. Homework is still open." | "{who} stopped play. You can do homework." |
| Both parents in quiet hours | "It is too late to ask on here. Come and find us." | "Come and find {grown}." |
| Homework tap | "Open it now for homework. We will tell {grown}." | Not shown |
| New notice | "Something new will be on your list. Here it is." | "The eye can see one more thing." |

## 15. Left out

- **Screen pictures, live view, AI, keyword alerts.** The record comes first, and each needs a reason we do not have.
- **Consent gates, signatures, trust scores, points, earning play by homework.** They either block safety rules behind paperwork or turn a family into a game.
- **Google Admin API, a login server, a second backend, an event bus, a native app.**
- **Rollover, film-night passes, several play windows a day, categories.** Rules exist in `time-policy.md` if wanted.
- **Phones, tablets, consoles.** Family Link, where used, and the makers' own controls stay.
- **Any other family.**

## 16. What needs a real laptop, and what changes if it fails

| Assumption | Row | If it fails |
|---|---|---|
| Managed child keeps policies on an unenrolled laptop | A1.2 | Stop. Choose between paying for enrolment and staying with Family Link plus LeechBlock |
| Forced extension cannot be removed | A1.4 | Same |
| Guest off, sign-in limited, and the managed child still gets in | B1 to B3 | Enrolment, or accept a door that is only noticed |
| Free account can create Docs | A3.1 | Pay for the children's accounts, or keep documents with the school |
| School account works inside, ordinary Gmail does not | A3.6 | Schoolwork stays in the school's own sign-in, and "one account" is only partly met. Ask the parents before going on |
| Our closed page appears, even after a restart | A4.1, A4.5 | Move the list into Google's own block setting, and lose instant answers |
| Pages report showing and playing correctly in every window layout | A2.2, A2.6 | Count any open play page. Harsher, so the reason line matters more |
| Warnings can be seen over full screen | A2.8 | Leave full screen at 3 minutes, or speak the warning aloud. Never stop a child unwarned |
| Documents open offline with other extensions blocked | A3.8 | Allow Google's own offline extension by name, or do not promise it |
| Help visit leaves nothing outside our system | A5.5 | Change the words we tell the child |
| Relay works from school or café networks | A6.3 | Spare address. Saved rules hold meanwhile |
| Children understand it | A7.1 to A7.6 | Rewrite the words |

## 17. Where this angle may be wrong

- **It is slower to the full limit.** An allowance-first build would close play sooner. I accept at least three extra school days for a clock both sides believe. If the main complaint is about time, not homework, turn the allowance on at step 4.
- **It asks more of parents:** quick answers, a weekly look, keeping their own promises. Software cannot supply that.
- **It leans on an older child's honesty** for up to 20 minutes a day.
- **Openness teaches a child where the edges are.** They would find them anyway, and showing us a hole earns thanks.
- **Android games stop.** With Android off, any app games a child has on the laptop now are gone, and `critic.md` calls this the largest product risk after homework. Moving a child to fair new rules while removing favourite games will not feel fair. List those games first, find web versions or another device, and say so in the talk.
- **The evidence is thin.** No report I read tests a tool like this at these ages. The case is that hidden or badly explained watching is where the reported harm sits [report: oversight], and that a rule a child understands is easier to live with [judgement].

## 18. For the parents to decide

1. **Worrying searches:** seen like any other, with no alarm? My recommendation is yes, with the children told, and the heart button explained as the private way. The cost is that a child worried about someone at home is exposed if they search instead.
2. Does homework stop when the laptop closes? Assumed yes.
3. An older child's tap: is 20 minutes right, or zero?
4. The real minutes and closing times, per child.
5. Does the school issue Google accounts, and what does it use?
6. **Whose domain do the children join?** One the household controls is assumed, with storage for Docs if the free accounts need it [report: security-privacy].
7. Which Android apps on the laptop would the children miss, and what replaces them?
8. Who owns the help list and checks it each term? One charity on older lists has closed and its address now forwards elsewhere [report: oversight].

## 19. What was checked today

A throwaway model, not published here, has 17 tests. All pass on Node 26.8.2, using an in-memory SQLite database. To see whether the tests can fail, I planted eleven faults one at a time, such as recording help pages or turning silence into a no. Each was caught.

I also re-ran three companion models, and all passed: time rules (94 cases), homework (15 tests), alerts (22 tests).

**This proves rules and bookkeeping only.** It does not touch Chrome, ChromeOS, a network, a phone, a passkey, a page a child sees, or the time taken for anything. A real Chrome was not used. The model leaves out calendars, closing times, warnings, the joining code, parents' sign-in, phone messages and the "video" kind; some of those have a table but nothing uses it yet. Minutes that arrive more than 14 days late are added up roughly.

Every platform fact and price here comes from the companion reports and was not checked again. Several of those could not open Google's help pages.
