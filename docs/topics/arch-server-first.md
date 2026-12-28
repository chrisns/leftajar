# Server-first architecture: the server decides, the laptop follows a timetable

Date: 22 December 2026. Design only. Nothing here has run in Chrome, on a Chromebook, on a phone or over a network.

Labels: **[ran]** I ran it today, in-process. **[report: name]** from a companion report. **[choice]** my judgement. **[test: ID]** needs the real laptop, with the matching row in `test-strategy.md` where there is one. "Play" means leisure time. It is the word the children's messages already use.

## 1. The answer

**Take the server-first idea, but not the way OSM does it.** OSM asks its server about each page while the page is already loading. When the server is out of reach, nothing is blocked [report: osm]. Laptops leave the house and homework must survive a dead server, so that version is ruled out.

The version that works has one change:

> **The server works out a timetable for the next 60 days. The laptop follows it, measures, and reports.**

The laptop never learns what a school day, half term, bedtime, film night or "a parent gave 15 minutes" is. It gets three things:

1. **A site table:** this address is homework, play, neutral or blocked.
2. **A timetable:** from this instant to that instant, homework is open and play is on the meter.
3. **A number for each day:** how many seconds of play.

Why this is a good trade:

- **Rule changes become data.** Film night, an INSET day or a changed closing rule should need a server change only. Extension releases are signed by hand, tried on one child first and sometimes slow to install [report: reliability, security-privacy], so fewer is better.
- **One copy of the rules.** Only the server works anything out, so the parent page and the laptop have nothing to disagree about.
- **Clock changes and time zones leave the laptop.** The timetable is in universal time.
- **It still works offline,** because the timetable is already there.

What it costs: a bad server can do more harm, so the laptop must check what it is told (section 9). A parent also has no control at all while the server is down.

**I tested the central claim** [ran]. I sent the companion time model's 94 cases through a compiled timetable and a small laptop-side reader. All 94 gave the expected answer. Section 13 has the details and limits.

## 2. What the laptop must still do for itself

This is the honest boundary of the angle. Everything else goes to the server.

| Stays on the laptop | Why |
|---|---|
| Recognise help sites, before anything is saved or sent | The server must never hear about the visit |
| Count play seconds and stop at zero | Must work with no network |
| Keep a clock that never runs backwards | Same |
| Block pages, close tabs, show our pages | Only Chrome can |
| Clean addresses and titles before saving | What is never sent cannot leak |
| Refuse a nonsense or hostile timetable | The server may be broken or broken into |
| A packed fallback: everything shut except help, sign-in and Google Docs | Covers first start and faults |

## 3. Accounts and enrolment

| Decision | Detail |
|---|---|
| **One managed Google account per child** | A free Cloud Identity account in a "Children" unit on a Google domain the household controls. No Family Link on it |
| **No device licence** | Nothing here depends on one. It would stop resets and developer mode, which we can otherwise only notice [report: bypass] |
| **No wipe to start** | Add the managed account as another person at the sign-in screen, never as an extra account inside an existing session [report: no-wipe] |
| **A parent owns the laptop, ideally** | The owner turns guest off and limits who can sign in, free. If a child was first on the laptop, source code suggests ChromeOS itself keeps guest off and asks for a parent before adding people [report: critic]. Check which case you have |
| **Keep any old accounts** | They are the archive and the way back. Google does not allow ownership to move from a personal account to a work one, so documents are copied [report: migration] |

**Check before anything else: can a free account make and edit Google Docs on this domain?** [test: A3.1] Google's own pages point both ways [report: migration]. If not, one account means paying (£5.90 a child a month plus tax) or keeping documents in a school account. Also turn off automatic licensing first, or each child may be billed.

**Settings by hand in Google Admin, once.** Our server never holds a Google login.

- Our extension forced on. All others blocked.
- Off: Incognito, developer tools, task manager "End process", Linux, Android apps, signing in several people at once.
- On: SafeSearch, YouTube Restricted Mode and Google's adult-site check. SafeSearch and the adult check are off by default outside schools.
- A short permanent block list: known side doors, `file:`, `data:`, `javascript:`, `chrome://set-time`.
- Help sites and core homework sites on the allow list.
- Extra Google accounts: off. If the school issues accounts, use a list of permitted domains instead [test: A3.6].
- Google's device curfew: not used. It needs enrolment and closes the session, so it shuts help sites too.

**Joining a laptop.** The extension makes its own random key and shows a short code. A parent opens a ten-minute window and approves. Google policy carries only the server addresses and a household tag, never a secret. A wiped laptop returns with a new ID and can only "knock", which tells both parents. Until approved: help and Docs open, play shut.

## 4. Components

```
 CHROMEBOOK (managed child account)              HOME SERVER (one container)
 +-----------------------------+                 +-------------------------------+
 | sense   what is showing,    |                 | facts    what parents tapped, |
 |         playing, locked     |  sync, 30 s     |          rules, calendar      |
 | follow  timetable + meter   | --------------> | compile  facts -> timetable   |
 | act     block, close, show  | <-------------- | ledger   minutes, all laptops |
 | check   refuse bad plans    |  timetable,     | record   14 days              |
 +-----------------------------+  used, received | pages    parents' web app     |
   under it: Google policy floor                 +-------------------------------+
```

| Part | Choice |
|---|---|
| **Server** | One Node/TypeScript program, one SQLite file on a local disk, one container. Any small container host can run it, plain Docker included |
| **Two doors** | Laptops: a public relay address (Tailscale Funnel first, Cloudflare Tunnel as spare). Parents: private network only, with passkeys. No router ports |
| **Extension** | One background worker, one small page script, two pages of our own ("Not now" and "My time") |
| **Parent app** | Web pages from the same server: Today, Week, Look back |
| **Update file** | A dull static host, so a reset laptop can get the extension while home is down. The package holds no family details |
| **Outside watcher** | One free check that emails when the server goes quiet. A parent opens that account |
| **Home automation** | Optional shortcut later, if a household has a system: status, +15, stop. Never site names |

**Size limit for the extension [choice]:** about 800 lines, roughly the size of OSM's worker. If a feature needs more laptop code, first ask why the server cannot do it.

**No live connection in the first release** [choice]. The laptop calls home every 30 seconds. After a child asks, the waiting page checks every 3 seconds, so the answer they are watching for still arrives quickly. This drops the WebSocket the companion design adds next, with its keep-alive traffic and the risk that a busy extension never updates. The price: an unasked +15 or stop can take about 30 seconds. Add a "call me now" nudge only if that annoys you.

## 5. Data model

Facts are added, never overwritten. The timetable is always worked out, never edited.

| Table | Holds | Kept |
|---|---|---|
| `child` | Name, view (younger or older), record settings | Always |
| `laptop` | Install ID, child, key hash, versions, last heard, timetable in force | Until removed |
| `hours` | Per child, from a date: play minutes and opening times by day type; closing times by night type | Old versions 90 days |
| `calendar` | Term dates, INSET days, one-off changes, per child | School year |
| `site_rule` | Host, path, query; label; child or both; who set it | Always |
| `fact` | A parent's tap: give, stop, pause, later closing, undo. Unique ID, who, when, start and **end** | 90 days |
| `request` | Child's ask, reason, answer, who answered | 14 days |
| `tick` | Install ID, running number, UTC time, seconds, label, site name | 14 days, then daily totals for 90 |
| `visit` | Cleaned address, title, search words or video, start, seconds | 14 days |
| `parent` | Passkeys, phone message addresses, quiet hours | Until removed |

- No record of a help visit in any table, log or error. Neutral time (search, new tab, settings) is not counted either, so a missing minute gives nothing away.
- Every fact has an end. A forgotten "stop" ends at 04:00.
- Nightly encrypted backup, kept 14 days. So tell the children 28 days, not 14.
- No fields for screenshots, AI, other devices or other families.

## 6. Protocol

Four laptop calls: **knock**, **join**, **sync**, and **fetch update** from the static host.

**Laptop sends**, every 30 seconds while awake:

```json
{ "install": "k7f...", "plan": "a91c", "health": "ok", "clock": 1799773500000,
  "ticks":  [ {"n": 812, "end": 1799773500000, "sec": 30, "as": "play", "site": "games.example.com"} ],
  "visits": [ ],
  "events": [ {"id": "e55", "kind": "ask-time", "why": "finishing my level"} ] }
```

**Server replies**:

```json
{ "now": 1799773500210, "planId": "b07e",
  "plan": { "segs":  [ {"from": 1799767800000, "to": 1799780400000, "day": "2027-01-12", "work": "open", "play": "metered"} ],
            "allow": { "2027-01-12": {"total": 4500, "tap": 1200} },
            "sites": [ {"host": "bbc.co.uk", "path": "/bitesize", "as": "homework"} ] },
  "used":   { "2027-01-12": {"total": 2700} },
  "received": 812 }
```

(My test code still calls play "fun".)

| Rule | What it buys |
|---|---|
| **Time left = allowance - used on server - my ticks after "received"** | One sum handles two laptops, lost replies and repeats |
| **Ticks have running numbers.** The server stores each once and answers with the highest unbroken number it holds | Sending twice is harmless. After a restore the server names an older number and the laptop resends from there |
| **The timetable ID is a fingerprint of its contents, not a version number.** The laptop accepts whichever the server names, if it passes the checks | No version contest after a restore, so the "era" marker in the companion designs is not needed |
| **One sync at a time,** with a time limit | An old reply cannot overtake a new one |
| **The parent page says "waiting"** until the laptop reports the new ID. The laptop syncs again as soon as it has installed | "Done" is never shown early |
| **Installing:** check, install the saved blocking rules in one step, read them back, then save the ID | A half-installed timetable is never reported as in force |

**What a child can start while offline.** The timetable carries the day's 20 minutes of "This is for homework", so that works anywhere. "Finish my go" (5 more minutes, once a day) moves a closing time, which is the server's job, so it needs a connection. A time request made offline says "not sent". A site request waits and goes later.

**The laptop keeps every tick for 14 days, even after the server has received it.** Without that, a restored server could not get its missing minutes back.

## 7. Homework

- **Homework is a place, not a mode.** Pages on the homework list are always free, until the laptop closes. No button, no session. This is the companion model unchanged.
- One account, one set of documents. When play runs out, only play pages close.
- An unlisted page counts as play. "This is for homework" opens it for up to 20 shared minutes a day. Parents see it and answer *always*, *today* or *no*. It never works on a page listed as play or blocked. After a no, it cannot be marked as homework again until tomorrow.
- The server turns "Seesaw" or "Bitesize" into the addresses needed, using the 53-entry UK catalogue. The parent sees one name.
- Google Docs, Sheets and Slides are homework. A video playing inside Slides counts as play.
- Learning games start as play, unless a parent says otherwise. Keep two labels, not three.
- **Fallback:** keep any second account until one real school week passes with no homework minute charged to play.

**What server-first adds:** moving a site between homework and play is one tap and arrives with the next sync. Handing back wrongly charged minutes is just another fact.

## 8. Limits

The time rules in `time-policy.md` stand, apart from the changes noted below. What moves is where they run.

| Rule | Server | Laptop |
|---|---|---|
| School day, weekend, holiday, INSET | Works out | Never knows |
| Play closes, then laptop closes. Tonight depends on tomorrow | Works out | Sees when each stretch starts and ends |
| Day runs 04:00 to 04:00 UK time, clock changes | Works out | Sees UTC instants |
| +15, stop, pause, later closing | Stores the fact, makes a new timetable | Follows it |
| Two parents: first answer wins, stop beats give | Decides | Never knows |
| One pot across two laptops | Adds up by the minute | Subtracts its own unsent ticks |
| Warnings at 10 and 3 minutes (15 and 3 at closing) | | Shows them, from "time left" |
| Two minutes' notice for a surprise stop | Marks "now" if a parent wants none | Gives the notice |
| What counts: showing or audible, not idle, one minute at most per gap | | Measures |

Points settled here:

- **Offline, two laptops:** a child can use up to what was left on each. Shown, never clawed back.
- **Clock pushed forward while offline:** may buy a new day. Corrected and shown on return. A real trip looks the same, so do not try to be clever.
- **After 60 days with no contact:** homework and help stay open, play shuts. This changes the companion rule that nothing ever expires. Sixty days covers a long summer away, and the length is one number.
- **"No limit" for a day** is sent as 14 hours, so the laptop can still reject silly numbers. The checks do **not** hold a real limit on play or bedtime (section 9).

Leave out of the first release: rollover, per-site limits, film night. The timetable format can already express the last two [ran], so adding them later should mostly mean parent screens.

## 9. Blocking

**Each child starts on a list.** Anything not on it shows "not open yet" with an Ask button. An older child moves to a filtered open web when the parents choose. The ten public block lists a companion report checked held none of the ten popular game, chat and side-door names it looked for [report: blocking].

| Layer | Holds | If it breaks |
|---|---|---|
| Google policy | Adult sites, side doors, SafeSearch | Independent of us |
| Rules packed in the extension | Shut every page except help, sign-in, Docs | Removing the extension removes these too |
| Saved rules, from the site table | Homework and neutral sites, permanent blocks | Packed set remains |
| Session rules | Open play sites, **only while time remains**. After laptop closing, shut all but help | Play shuts. Homework stays open late, which is the lesser harm |
| Check on every address change and open tab | In-page moves, pages served from a site's own store | Rules above still catch ordinary loads |

- The laptop builds the Chrome rules itself from the plain site table. The server cannot send raw Chrome rules, scripts, wildcards or addresses to redirect to.
- **Match on whole names only:** the exact site or its subdomains, then the longest path. Never "contains".
- Filter pages, not every background file. OSM applies its deny list to background requests too, which can replace a good page with the block page [report: osm].
- YouTube is closed at first. A parent may open one video by its address. A family shelf of videos comes later.
- Ask is one card: *always*, *today*, *just this page*, *not this one*, plus homework or play. Silence is never a no. After a no to a play site, 7 days before asking again.
- The server looks up a site's name but never opens the address a child asked for.

**The laptop does not trust the server.** It keeps its last good timetable if the new one has an unknown field, a gap, a silly number, a wildcard, or any rule touching a packed help site. The server may add help sites, never remove them. All 12 bad timetables I tried were refused [ran].

**What these checks do not do.** They guard the format and the help sites. They do not limit play or bedtime. A timetable with every open hour free and 14 hours of play passed [ran], and a hacked server could call any ordinary site homework. `security-privacy.md` asks the laptop to refuse more than 240 minutes of play. That clashes with "no limit" days, and relabelling sites would get round it anyway. If the parents can live without "no limit", set the cap at 240. The real floor is Google policy, plus parents noticing.

## 10. Oversight

**First release: a readable record, no pictures.**

- **Now:** site, title, since when, and "last heard 12 seconds ago".
- **Today:** homework and play minutes; new sites first; then videos, searches and places.
- Addresses lose everything after "?" and "#", except search words and video IDs. Mail, sign-in, bank and school pages keep the site name only.
- **Child and parent see the same list.** A pinned toolbar sign is always on. "What parents see" is made from the live settings, so it cannot drift.
- **Help sites leave nothing:** no visit, gap, count or "private" label. Parents see "Laptop in use", the same as a new tab. Say "we do not keep it", never "nobody can know": Google, Chrome and home DNS may keep their own copy.
- Phone messages: requests make a sound. "A laptop was reset" and "play is shut by a fault" go to each parent. Silence is only shown on the page, with one message after three school days.

**Not included:** pictures, live view, AI, scores, alerts on words. If the record leaves a real gap after two weeks, "Look now" is the next step. The laptop would draw the "being looked at" banner itself, so the server could not ask for a secret look.

## 11. When things fail

| Failure | Homework | Play | Parents see |
|---|---|---|---|
| Server, relay or broadband down | Open | Runs to the end of today's time, and again tomorrow | "Last heard". The watcher emails after an hour. **They cannot give or stop** |
| Laptop offline for days | Open where the site works offline | Normal, for up to 60 days | "Last heard" |
| Bad or hostile timetable | Last good one | Last good one | "Not accepted by the laptop" after 15 minutes |
| **Mistake in the server's rules** | **Follows it,** if it looks valid | Same | See below |
| Server restored from backup | Open | Normal. Laptops resend their minutes | "Restored". Parents' taps since the backup are lost |
| Our worker stops | Open | At most a minute uncounted, then restarts [test: A1.6] | Nothing |
| Our worker stays dead mid-play | Open, even after closing time | May stay open until Chrome restarts | Silence |
| New extension version faulty | Docs, plus saved rules if they survive | Shut if the self-test fails | One message |
| Extension removed or unloaded | Open | **Open and uncounted** | Silence, or a new ID |
| Laptop reset | Docs and help | Shut until a parent approves. Used time returns, **except minutes the server had not yet received** | Both told |

**The new risk in this design is the fourth row.** One server mistake can reach every child in 30 seconds. So the server must:

1. **At start-up,** run the 94 time cases against its own code, and refuse to send timetables if any fails.
2. **Before each send,** check that it makes sense: every help and homework site opens, homework is open at 17:00 on the next school day unless a parent paused it, and every day has some open hours.
3. **Compare with the last timetable.** If tomorrow changes a lot and no parent did anything, keep the old one and tell the parent who runs the server.
4. **Show the parent a plain sentence:** "Tuesday for Rowan: play 45 minutes between 16:00 and 19:00, homework until 19:30."

**After a reset nobody expected,** wipe the laptop again and have a parent sign in **first**, then turn guest off and limit sign-in. Otherwise the child may own the laptop [report: bypass].

**Help in person when the server is down** can come later: the timetable carries a few one-use codes, each worth 15 minutes, and the parents' phones hold the same list. Until then homework is open, and a parent in the room can judge the rest.

## 12. Build order

Each step ends in a gate. If a gate fails, stop and fix it, or change the design. Only a named person at the real laptop can pass one.

| Step | Do | Gate |
|---|---|---|
| **0. Before code** | Pretend-child account, Google settings, one harmless forced extension. Alongside it, the free LeechBlock and SCOUT trial on any present accounts [report: buy-vs-build] | Docs work (A3.1). Settings arrive (A1.2). Extension cannot be removed (A1.4). If the free trial satisfies the parents, **stop here** |
| **1. Probe** | Throwaway extension: forced from our own address, one block rule, a tick, and a log of what is visible or playing | Every row marked P in stages A and B has an answer. A1.2, A1.4, A4.1, A4.5, B2 and B3 pass |
| **2. First slice** | Join, sync, compile, site list, laptop closing time, "last heard", plain list of sites visited. No play meter | Survives restart, Wi-Fi off, server off and time zone changed. Then one child for a week, before the next slice |
| **3. Second slice** | Play meter, warnings, "for homework", asking, +15, stop, the parents' phones | Checklist A2 to A6 for what is built |
| **4. Real week** | Build nothing. One child, five school days | No homework minute charged as play. No homework page wrongly shut. No old account needed |
| **5. Finish release one** | Look back page, "What parents see", week planner, any other child | The parents say they would not go back |

**Steps 2 to 5 are the first release.** The help page and the toolbar sign are in the first slice, because recording starts there. Day types and term dates sit in one plain form until step 5.

Write these tests before the features: the 94 cases through the compiled timetable, the sync test with lost messages, and one test that joins the *packaged* extension to the *real* server. The earlier attempt failed at the joins, not in the parts [report: why-failed].

**Steps 0 to 2 should need no wipe,** unless a child owns the laptop and you want a parent to. A virtual machine is optional and covers ChromeOS behaviour only in part. It cannot show lid, reset or Google delivering policy to a real laptop.

## 13. What I ran, and what it shows

The check code (cases, random decisions and sync) is a throwaway and is not published here. It imports the companion model and is not product code.

| Check | Result |
|---|---|
| The companion model's 94 time cases, with every decision taken from a compiled timetable | 94 pass, 1,745 decisions |
| 60,000 random decisions against the companion model | 2,178 differ, in two groups explained below |
| "Time left" answers, checked by walking forward a minute at a time | 2,590 correct |
| Bad timetables | 12 of 12 refused. One over-generous but well-formed one accepted, as section 9 explains |
| 60-day timetable, without the site list | 300 segments, 32 KB before compression |
| 3,000 simulated evenings with lost requests, lost replies and double taps, including 750 restores and 750 resets | Every minute counted once, except up to 1 minute not yet sent when a laptop was reset. A reset after a whole offline evening would lose that evening. One laptop alone never overspent. Two laptops overspent by up to 24 minutes in these runs. The true limit is in section 8 |

The laptop-side reader and checker came to 39 dense lines. That excludes measuring, Chrome rules and pages.

**The differences come from the companion model's code, as I read its written rules:**

1. **2,150 decisions:** the model shuts search pages until *play* opens. Rule P3 says they follow *laptop* hours. As coded, a child doing homework at 08:00 on a school day could not search.
2. **28 decisions:** once the 20 homework minutes are spent, the model misses a play pause or a film night on that page. The text says such a page is "then treated as fun", so I treat it exactly like one.

**Settle both before anyone copies the model.** The first looks like a plain fault. The second is my reading.

**What this does not show:** anything about Chrome, blocking, real delays or real children. The losses and restores were simulated in one program. Warnings and the two-minute notice were checked only as far as the companion cases cover them.

## 14. Left out, on purpose

Screenshots and live view. AI. A live connection. Device licences. Google Admin automation. Per-site limits, rollover, film night and in-person codes. Phones, tablets, TVs and consoles. A native app. Firebase. Home automation in the core. Family DNS filtering, until a child moves to the open web. Anything for other families. Points and scores.

## 15. Assumptions that need the real laptop

| Assumption | Row | If it is wrong |
|---|---|---|
| A free managed account can make and edit Docs | A3.1 | Pay per child, or keep documents in the school account |
| A managed account can be added to the laptop without a wipe | None. Do it in step 0 | One wipe, with a parent signing in first |
| Settings and our self-hosted extension arrive and cannot be removed, without enrolment | A1.2 to A1.4 | Try an unlisted store copy. If that fails too, this design fails |
| Owner's guest-off and sign-in limits work beside a managed child | B1 to B4 | Guest stays open. Consider the licence |
| Blocks hold before our code wakes, after restart and offline | A4.1, A4.5 | Move the list into Google policy, with slower changes |
| Showing and playing are reported properly in Split View and on several desks | A2.2, A2.6 | Meter by open window and sound. Less fair |
| The worker wakes about every 30 seconds in a heavy game | A2.1, A6.8 | Children get free minutes. Let the page script do the ticking |
| Shut lid and locked screen stop the clock | A2.4, A2.5 | Lean on the one-minute cap |
| Warnings show over full-screen video and games | A2.8 | Leave full screen at 3 minutes |
| A site's own offline store cannot bring back a closed page | A4.3 | Clear that site's store on closing |
| School account works inside the child's session, others refused | A3.6 | Homework documents stay split. Tell the parents early |
| Relay address works on a hotspot and at school or a café | A6.3 | Use the spare. Limits hold meanwhile |
| Update installs while the laptop is in use | A1.9 | Reload when the screen locks |

## 16. Should you choose this angle?

**Choose it if** you expect to keep changing the rules in the first months, and are happy for one box at home to be the authority.

**Do not choose it if** the server is often down when a parent is out, or you want full control standing at the laptop with no phone. A laptop-first design does that better, but carries more code in the part that is hardest to update.

The two are closer than they sound. Both save the rules on the laptop and enforce them there. The difference is **what gets sent: the rules, or the answers.** I would send the answers.

**Questions for the parents**

1. Does the school issue Google accounts? This matters most for homework.
2. Which Google domain should the children join? One the household controls, because whoever runs a domain controls its accounts.
3. Who was the first person to sign in on each laptop?
4. Should homework stop when the laptop closes for the night? Written as yes.
5. Is 30 seconds quick enough for an unasked +15 or stop?
6. Is the Scratch editor homework or play? The companion reports disagree. I start it as play.
7. What are the real play minutes and closing times for each child?
8. Should worrying searches show in the record like any other? Tell the children either way.

## 17. Sources

I opened no new web pages. Platform facts come from companion reports and their verification notes, which cite Google, Chrome and Chromium pages. Points they could not prove are treated as assumptions here.

- Read closely: `osm`, `critic`, `platform-apis`, `no-wipe` (findings); `homework-model`, `time-policy`, `reliability`, `backend-options` (design); the time and homework model code.
- Read in part: `security-privacy`, `blocking`, `bypass`, `parent-ux`, `oversight`, `migration`, `test-strategy`, `why-failed`, `vm-chromiumos`, and the verification notes on platform APIs, enrolment and no-wipe.
- Used only through short summaries: `child-ux`, `uk-school-sites`, `ai-triage`, `buy-vs-build`, `roadmap`.
- Not opened: `platform-enrolment` itself (I read its check), `vision`, `prior-research`, `family-link-baseline`, the two `old-extension` reports, `vm-flex`.

OSM is GPL-3. I used ideas from a companion report's description of it and did not open its code.
