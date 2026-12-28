# Architecture, extension first: the laptop decides, the server remembers

Date: 22 December 2026. A proposal. Nothing here has run on a Chromebook, under a managed account or against a real server.

How well each claim is shown:
- **[model]** ran today as plain functions in a throwaway Node model, described at the end.
- **[mac]** run today in Chrome for Testing 151 on a desktop computer (`test-strategy.md`).
- **[read]** a companion report found it in Google's documents or Chromium's source.
- **[laptop?]** needs a real Chromebook. **[choice]** is my judgement.

## 1. The answer

1. **One force-installed extension does the work.** It knows the rules, counts the minutes, opens and shuts pages, warns the child and keeps the record. It needs no server to do any of that.
2. **The server is a shared notebook.** It holds what parents decided, holds what laptops report, and sends phone messages. It may add up minutes to show a parent the week, but it never works out how many are left or decides anything, and it is never asked before a page opens.
3. **Google policy is the fence.** It keeps the extension installed and holds a small fixed floor of blocks if the extension dies.
4. **Homework is a list of places.** Those pages are free and stay open when fun runs out. One account per child.
5. **Two locks on every page.** Chrome's own rule engine is the first. A small script in each page is the second: a fun page stays open only while it holds a short permit from our code. If our code dies, permits run out and fun closes. Homework needs no permit.
6. **Release 1 is small:** the homework list, one pot of fun, two closing times, a list of open sites, ask and answer, give 15, stop, and a readable record. No pictures, no AI, no live channel, no app.
7. **Prove four things with a throwaway extension first.** If forced install fails on an unenrolled Chromebook, this design is wrong and should stop there.

**The honest price.** Everything rests on one extension. If it is removed or never installs, play is open and uncounted until someone notices. A factory reset does that, and without a paid licence we can notice it but not prevent it.

### What "thin server" means, as a test

Unplug the server for a school week. All of this must still work:

| Still works | Stops until it returns |
|---|---|
| Homework free, fun counted, warnings, both closing times, new day at 04:00, blocking, the child's own pages, the record (kept on the laptop) | Asks, new grants and rule changes, the parent's view, one pot shared across two laptops, joining a new laptop |

If a feature cannot pass that test, it goes in the right-hand column on purpose or it does not get built.

## 2. Accounts and enrolment

| Question | Decision |
|---|---|
| Account type | One managed account per child, on a domain the household controls, in a separate Children unit. Cloud Identity Free first |
| Why not Family Link | It cannot force-install, and Google says the child can remove an extension [read] |
| Licence for the child | None assumed. Google's table says free users can use any paid storage pool on the domain. Another Google page casts doubt on it, so **test editing a Doc before anything else** [laptop?] |
| Licence for the laptop | None assumed. Nothing in this design needs one |
| Billing trap | Turn off automatic licensing before creating the first child, or each one gets a paid licence [read] |
| Wipe | Not for the trial. Add the managed account as another person on the laptop |
| Laptop owner | A parent if possible: they can switch off guest mode and limit who signs in, free [read]. If a child's Family Link account is the owner, ChromeOS forces guest off and asks for a parent before adding a user [read]. Then leave the owner alone |
| Old accounts | If a child already has one: copy documents, delete nothing, never remove the child from the family group. During the trial set the old account's Family Link limit very low, or it is a second budget |
| Second Google account in the browser | Off. **If the school issues Google accounts,** leave it on and set `AllowedDomainsForApps` to the family and school domains instead. Test both; do not guess |

**If a licence is ever bought,** it closes the reset, developer mode and changed-owner holes. It changes no code here. Google's restriction schedule should still not be the bedtime: it also shuts the help sites.

### Policy on the Children unit, set once by hand

| Job | Settings |
|---|---|
| Keep us in | Our extension `force_installed` and pinned; all others blocked; extension developer mode off; developer tools off (`DeveloperToolsAvailability` 2); task manager End process off |
| Close side doors | Incognito, Linux, Android, casting, Crosh and adding web apps off; `chrome://set-time`, `file:`, `data:` and `javascript:` blocked; the console's "sensitive internal URLs" switch on |
| Floor without us | SafeSearch, SafeSites adult check, YouTube Restricted Mode, proxies and translate copies blocked, chatbots off, Cloudflare for Families DNS |
| Always open | Help sites and core homework sites on Chrome's allow list |
| Told to our extension | Two server addresses and a household tag. **No secret:** a child may be able to read policy |

Several of these are off by default outside schools [read]. No server of ours ever holds a Google admin login.

## 3. Components

~~~
 CHROMEBOOK, child's managed account              HOME, one container
 +------------------------------------------+     +-------------------------+
 | Google policy: keeps us in, fixed floor  |     | laptop door  | parent   |
 |                                          |     |  knock, sync | door     |
 | EXTENSION                                |     |-------------------------|
 |  rules.js   one pure decision file ------|--+  | store (one SQLite file) |
 |  worker     count, open, shut, record    |  |  | judge  (silence, reset) |
 |  page lock  a script in every page       |<-|->| push   (phone messages) |
 |  our page   time, not now, ask, help     |  |  +-------------------------+
 |  Chrome's rule engine: three layers      |  |            ^ private network
 +------------------------------------------+  |  +-------------------------+
        ^ signed update file                   +->| parent page on a phone  |
   dull static web host, outside the house        | same rules.js, previews |
                                                  +-------------------------+
~~~

- **`rules.js` runs in two places.** On the laptop it is obeyed. On the parent's phone it only answers "if I give 15 now, how many will they really get?" It does **not** run on the server. That removes a whole class of "the server says 12, the laptop says 9" faults. The parent page shows the laptop's last figure and when it was said.
- **Server:** Node, TypeScript, one SQLite file, as `backend-options.md` recommends. Laptops arrive through Tailscale Funnel, parents through the private network. Neither Kubernetes nor a home automation system is needed.
- **Update file:** policy takes one update address, and a reset laptop must get the extension even when home is down. So the signed file lives on a plain static host outside the house. It is signed by hand on a parent's computer, never on the server. **Anyone who finds that file can read it, so only general names go in it** (Google, BBC, well-known learning sites). A school's own address, or a supplier address with the school's name in it, would identify the school. Those stay in the dynamic layer, so they are the ones that shut if that layer is lost.

### The three rule layers

| Layer | Holds | If lost |
|---|---|---|
| **Packed** in the extension | Shut every page. Open help sites, Google sign-in, Docs, Drive, and the general homework sites on the household's list as at this release | Everything opens. The worst case, so checked by the release script and at every start |
| **Dynamic**, survives restarts | Everything parents changed since: homework, neutral, fun and blocked | Newer homework sites shut. A fun corner inside a packed homework site opens (one case in the test set). Fold changes into the next release |
| **Session**, wiped on restart | Open the fun sites, only while fun is open. Shut everything but help after laptop closing or during a pause | Fun shuts. Homework may stay open late. Both acceptable |

Priority is worked out from how exact a rule is (longest site, then path, then query), so `bbc.co.uk/bitesize` can be homework while `bbc.co.uk/bitesize/primary-games` is fun. The engine rules and the decision function gave the same answer in 184 listed cases and 3,000 random ones [model]. That models Chrome's documented order; it is not Chrome.

### The page lock, and the hole it closes

Chrome's rules cannot read a clock. If our worker dies during play, "fun is open" stays true past zero and past bedtime. `reliability.md` flagged this and left it for later. **I would build it from day one,** because the same script is also the meter.

1. The browser puts the script in every web page as it starts to load.
2. It works out the page's kind itself. On a help site it stops there: **no message to anything.**
3. Otherwise it asks the worker. A fun page gets a permit for at most 3 minutes, or until fun ends if sooner.
4. Every 20 seconds it reports "showing", "playing", "last touched" and renews. That report **is** the time count. No report, no permit, no uncounted play.
5. No answer: homework and neutral pages carry on. Anything else goes to our page.

In the model, when the worker died for good, an open game was shut within its 3-minute permit and a new game would not open. Without the lock, both stayed open until restart [model].

It should also catch two things the rule engine misses: pages a site serves from its own offline store (a gap Chrome's own documents admit [read]), and an approved video address with a second video ID added [model]. A message from one of the extension's own pages did restart a killed worker [mac]. **Nobody has yet tried it from a script inside an ordinary web page,** which is the case this depends on, so it is a probe row.

**Limits.** Pages open before an update keep the old script, so the worker must re-insert it or reload fun pages at every start. A script cannot run on Chrome's own pages. [laptop?]

**Our own page** must be reachable from the web for redirects to work, while `bypass.md` wants no such page because flooding it is a known trick for freezing extensions. So: exactly one exposed page, no images, refuses to be framed, trusts nothing in its address. It asks the worker which page the tab was trying to open. [choice, laptop?]

**It also repairs.** Each time it opens it makes the worker recompute, and sends the child straight on if the page should be open. One bounce only, then it stays.

## 4. Data model

Who is right about what matters more than the columns.

| Record | Who is right | Main fields | Kept |
|---|---|---|---|
| **rules** (one document per child, versioned) | Server | version, era, starts on, day types, fun minutes, opening and closing times, term dates, site list | All versions for a year |
| **act** (a parent's decision for today) | Server | ID, child, kind, day, until, by, at, undone | 90 days |
| **ask** | Server | ID, child, time or site, reason, answer, by | 90 days |
| **minute** | The laptop that made it | install ID, UTC minute, seconds, kind (fun, homework, homework tap), site | Laptop 14 days, server 14 days, then daily totals for 90 |
| **visit** | The laptop that made it | start, end, site and path, title, kind | 14 days |
| **install** | Server | ID, key hash, child, joined by, cancelled | A year |
| **health** | The laptop | rules version in force, self-test, versions, clock, last heard | Latest only |

- **Site list row:** `{ match: "bbc.co.uk/bitesize", as: "homework", until: null }`. Kinds are homework, fun, neutral, blocked. Only these, plus a built-in help list. No third "learning play" kind: a parent picks homework or fun.
- **Kinds of act:** give minutes; stop fun; pause all; close at; homework until; site for today; undo.
- **Minutes are rows, never a running total.** Late, repeated or shuffled uploads change nothing. Each laptop adds up its own rows and the other laptop's, at most 60 seconds a minute [model].
- **Help visits and neutral minutes are not written down anywhere.** Parents see "Laptop in use".
- **Visits** drop everything after `?` and `#` before saving. Mail, sign-in and school-platform pages keep the site name only.
- **On the laptop:** each kind of record has its own key and one writer. The laptop's secret sits in a store page scripts cannot reach. The laptop keeps its own 14 days of visits so the child's page works offline, which differs from `security-privacy.md` (delete once sent). [choice]

## 5. Protocol

Three calls, all HTTPS, all started by the laptop. **No live channel in release 1.**

| Call | When | Carries |
|---|---|---|
| `POST /knock` | New installation, not joined | Install ID, household tag. The first one tells both parents a laptop is asking to join |
| `POST /join` | Within ten minutes of a parent tapping "Add a laptop" | Install ID, hash of its own random key. Parent compares a six-figure code and picks the child |
| `POST /sync` | Every 30 seconds in use, at once on waking or when our page opens, every 5 seconds while a child waits for an answer | Below |

~~~
laptop > { install, seq: 881, rules: {era: 3, v: 41, ok: true}, applied: ["act_7f"],
           minutes: [...], visits: [...], asks: [...],
           health: {ext: "1.0.4", chrome: "158", selfTest: "ok", clock: ..., waiting: 0},
           now: {kind: "homework", site: "docs.google.com", since: ..., funLeft: 1500} }

server > { time: ..., got: 881, rules: null or {era, v: 42, ...},
           acts: [all of today's], answers: [...], otherMinutes: [today, other installs] }
~~~

- **Wanted state, not commands.** The server always sends all of today's acts. The laptop applies those it has not seen, by ID, and reports them back. A lost reply repairs itself at the next sync.
- **The parent sees "waiting" until `applied` comes back.** Never "done" before then.
- **On a help page `now` reads "in use",** the same as for a blank tab, and the message keeps its usual rhythm.
- **After a restore** the server's era changes, so laptops accept a lower version.
- **The laptop distrusts the server.** Known fields only. Fun capped at 240 minutes. Help sites can be added, never removed or shut. Rules that would shut the sign-in or homework core are refused. Install, read back, keep the last good set.

**Why no live channel yet.** The child waiting on "ask" is the case where seconds matter, and the 5 second sync covers it. "Give 15" and "stop" otherwise take up to about 30 seconds. A live channel is also one more thing to break. Add one only if a parent complains about 30 seconds in the trial week.

**Updates.** Chrome installs an update only when the worker is idle or the browser restarts [read], and our page reports keep it busy all evening. So the extension must reload itself when an update is ready and the screen is locked. Build that in step 2, not later.

## 6. Homework

- A page on the homework list is always free, beside any amount of other homework. No button, no mode.
- If a fun page is showing or audible at the same time, fun is charged, once.
- When fun runs out, only fun pages close. Typing in another window is not touched.
- All the child's own Docs, Sheets and Slides count as homework. Published Google pages do not.
- **YouTube inside a Google file is simply shut** in release 1. It is cheaper than timing it, and a parent can approve the video. Teacher videos in Classroom use `youtubeeducation.com`, listed as homework. [laptop?]
- **"This is for homework"** on an unlisted site opens it at once, with a shared 20 minutes a day, and tells parents. Never on fun or blocked sites. **For a young child it only asks,** because it would otherwise open any unlisted site.
- First list: 10 to 20 sites, picked with the child from `uk-school-sites.json`, which supplies the extra sign-in addresses each site needs.

**Not caught, on purpose:** chat in a shared document, films in Drive, playing inside the Scratch editor. They show up as time in the record.

## 7. Limits

All from `time-policy.md`, whose 94 cases should become the first product tests.

- One pot of fun per child per day, 04:00 to 04:00, UK time whatever the laptop says.
- **Two closing times:** fun closes, then the laptop closes. Homework runs between them. Only help stays open after the second.
- Budget follows today (school day, weekend, holiday). Closing times follow whether tomorrow is a school day.
- No touch for 3 minutes stops the clock, unless something is playing. Any gap costs at most a minute, so a shut lid is never play.
- Warnings at 10 and 3 minutes; laptop closing at 15 and 3. The page draws them itself, from the time left in its permit, so they appear even if the worker has just died. Drawing them in the browser's top layer should show them over a full-screen game. [laptop?]
- "Finish my go": 5 minutes, once a day, parents may turn it off.
- Overspend is shown, never taken from tomorrow.
- **Release 1 leaves out** limits per site, rollover, film-night passes and more than one fun window.

"Laptop closes" means the browser closes. Files, the calculator and saved pictures still work. Only an enrolled laptop can be shut completely.

## 8. Blocking

- **Each child starts on a list of open sites.** Anything else shows "not open yet" with Ask. A companion report found that none of ten public blocklists held several well-known games sites.
- The laptop needs no downloaded blocklists in release 1. The list is the filter, and Google's floor sits beneath it.
- Only main pages are shut, not pictures and scripts inside them, or school sites will break.
- Search is just list rows: results neutral, picture and AI tabs blocked. Which search engine each child gets is a parent's choice.
- YouTube is closed at first. A parent may approve one video, or list the whole site as fun under Restricted Mode. No shelf page yet.
- When a site is shut: change the rules, then move its open tabs. The page lock covers what that misses.
- **Ask:** one card on the parents' phones: always, today, just this page, or not this one; homework or fun. The waiting tab then opens by itself. Silence is never a no.
- **Help sites** are built in, above every rule, never timed, never recorded. A parent checks the list each term.

I would **not** use Chrome's `runtime_blocked_hosts` for help sites. It makes Chrome ignore our block rules for links opened from them [read], and its benefit is stopping pictures, which we do not take.

## 9. Oversight

**The parent page has one screen,** with every child on it: what is on now, fun left, requests, "+15", "Stop", when the laptop last checked in. Below it, today's sites with minutes and titles, new sites first, homework and fun apart. Yesterday and the past 14 days are the same page with another date.

Page titles already show most searches and video names, so release 1 needs no special YouTube or search code. If a title names a help service, the whole entry is dropped.

**The child sees the same list,** a permanent sign in the toolbar, the time left with the reason ("counting because the game is open in your other window"), and a heart link to help. The wording exists in `child-ux-copy.json`. It needs one new message: fun has closed, homework is still open.

**No pictures.** Decide on "Look now" after two weeks of using the record.

**Say truthfully:** "we do not keep it". Chrome's own history and Google may. The history permission stays out of release 1.

**Messages to phones:** a time request makes a sound. A site request is silent. A laptop asking to join, rules stuck, and a failed self-test each send one message. Everything else waits on the page.

## 10. When things fail

| Failure | Homework | Fun | Who knows |
|---|---|---|---|
| Server, home internet or certificate down | Open | Normal, from saved rules and minutes. Never expires | Outside watcher emails after an hour |
| Laptop offline for days | Listed sites open as far as they work offline | Normal, new day at 04:00 | "Last heard 16:52" |
| Worker killed, then restarts | Open | At most a minute wrong | Nobody needs to |
| Worker cannot start (bad release, Chrome change) | Open, even past closing time | Shuts within 3 minutes | Starter file reports it; one message |
| New rules faulty | Open, old set kept | Old set kept | One message after 15 minutes |
| Minutes unreadable | Open | Shut until the server returns today's rows | Child told it is not their fault |
| Clock pushed forward offline | Normal | May buy a day. Corrected and shown later, because a real trip looks the same | Parents told on return |
| Laptop reset | Open once we install | Shut until a parent joins it again. Used minutes come back | Both parents, from the knock |
| **Extension gone** | Open | **Open and uncounted.** Only Google's floor holds | Silence on the page. The weakest row |

- Before a laptop is joined: help and the packed general homework sites open, **no fun**. School-specific addresses wait for joining. Otherwise each reset would earn an hour.
- Silence alone is shown, not announced, until three school days pass.
- **Releases:** test child for two days, then one real child at a time. Never on a school evening. Going back means old code with a higher number.
- A small starter file, almost never changed, loads the rest and can still report if that crashes. [laptop?]

## 11. Build order

**Before any code.** Two cheap checks could shrink this project: whether Family Link offers "unlimited time" for a homework web app on the laptop, and the free two-extension trial in `buy-vs-build.md`. Run them alongside step 0, not instead of it.

| Step | Build | Go on only when |
|---|---|---|
| **0. No code** | Children unit, policy, one pretend child on a real laptop, no wipe | It signs in, edits and reopens a Doc, and Guest is shut. If the school uses Google, its account opens inside the session |
| **1. Probe** (thrown away) | Forced install, one block rule, one page of ours, page script logging "showing" and "playing", that script waking a killed worker, permit expiry, a full-screen banner | Every sinking question in section 13 has an answer, seen by a person |
| **2. Skeleton** | Join, sync, rules document, two closing times, three layers, page lock, self-test, reload to take an update | A parent changes a closing time and the laptop obeys. Works after restart, with Wi-Fi off, with the server off, with the worker killed |
| **3. Homework and fun** | Site list, minutes, warnings, time-up page | Fun ends while a document is being typed in, and the document does not notice. Overnight lid costs at most a minute |
| **4. Parents** | Passkeys, Today page, +15, stop, ask and answer, phone messages, record, child's list, 14-day deletion | Each parent answers a request away from home without help |
| **5. Release 1 week** | **Nothing.** One child, five school days | No homework minute charged as fun, no homework page shut by us, no second account needed, at most two homework taps a day by Friday |

Then any other child. Then retire any second homework account, if there is one.

**Next, in this order, and only if the week asks for it:** second laptop sharing one pot; in-person code; live channel; approved-video shelf; "used without our rules" evidence; Look now.

**Rules that keep it small** [choice]
- The packaged file is what gets tested, never the source folder.
- Only a person at the laptop marks a laptop row done.
- One shared test uses the real extension and the real server. No pretend copy of our own other half.
- If the extension passes about 2,500 lines or the server about 1,500 before step 5, stop and ask what crept in.
- Written from scratch. OSM gave ideas (compare wanted with actual state), no code.

## 12. Left out

| Left out | Bring it back when |
|---|---|
| Screenshots, live view | The record has been used for two weeks and a real question went unanswered |
| AI of any kind | See the bar in `ai-triage.md`. Never for homework against fun |
| Live channel, web push to the laptop | 30 seconds proves too slow |
| In-person code | A parent was present, the server was down, and it mattered |
| Google admin API on the server | Not planned. It would turn a hacked server into a hacked family account |
| Blocklists on the laptop, open web | A child moves up from the list |
| Per-site limits, rollover, several fun windows | A real week shows the need |
| Home automation buttons, if a household has a system | After release 1. "+15" and "minutes left" only |
| Phones, tablets, consoles | Laptops have run two full weeks unaided |
| Device licence | First unexplained reset, or the parents want a hard bedtime |

## 13. Assumptions that need a real laptop

**Any of the first four can sink this design.**

| # | Assumption | Evidence now | If false |
|---|---|---|---|
| 1 | A managed account signs in on a laptop owned by a parent or a Family Link child, and its policies apply without enrolment | Read only | Stop. Try a wipe with a parent first, then a licence trial |
| 2 | Our self-hosted extension is force-installed there and cannot be removed | Read only | Publish it privately in the Chrome Web Store. If that fails too, this architecture is dead |
| 3 | A free managed account can create and edit Docs | Google's pages disagree | Pay £5.90 a month plus tax per child, or keep work in the school account |
| 4 | Pages report "showing" and "playing" correctly in Split View, on a second desk, partly covered and in picture-in-picture | Read only | Count every open fun window as showing. Harsher, but safe |
| 5 | A message from our script in an ordinary web page restarts a dead worker | An alarm, and a message from our own page, did so on a desktop computer. This case not tried | The page lock still shuts fun, but too often |
| 6 | The page script runs early enough, in every page, including installed web apps and offline copies | Not shown | Shut by moving the tab a moment later. A flash of the page |
| 7 | Warnings show over full-screen video and games | Not shown | Leave full screen at 3 minutes, then warn |
| 8 | One exposed page is safe from flooding and still works for redirects | Not shown | Block instead of redirect, and move the tab ourselves |
| 9 | Updates arrive from a static host within a day while in use | Read only | Ask for a weekly restart |
| 10 | School account works inside the session with two domains allowed | Not shown | Schoolwork stays in the school account, opened another way |
| 11 | Time between first sign-in and our extension being ready is short | Not shown | Turn on Google's block-everything list, with every listed site allowed, fun included. It holds 1,000 entries and changes slowly |
| 12 | The family DNS filter set by policy applies on a laptop that is not enrolled | Not shown | Rely on the site list and SafeSites. DNS was only a second opinion |
| 13 | Tailscale's public address works from school and café Wi-Fi | Not shown | Use the spare address |

## 14. Where companion reports disagreed

| Question | Pick | Why |
|---|---|---|
| Joining secret in policy, or a code | Code, plus the knock | A wiped laptop must not rejoin quietly |
| Fun before joining: 60 minutes or none | None | A reset would earn an hour |
| DNS: off (`bypass`) or family filter (`blocking`) | Family filter by policy, automatic mode | It travels, and keeps help-site names out of a home DNS log. Cloudflare sees them instead |
| Clock forward: one new day, or allow | Allow and correct | Real trips look the same |
| Page end times: second version, or now | Now | It is also the meter |
| Rules on the server too | No | One answer to "how long have I got?" |
| Heartbeat and sync | One request | Less to go wrong |
| Update file at home, or elsewhere | Elsewhere, signed | A reset must work when home is down |

## 15. Why this angle, and when to drop it

**For:** it works away from home. One decision file in one language. The server can be rebuilt or be off without anyone noticing at bedtime. Little to run.

**Against:** the hardest code runs in the hardest place to test. Chrome may change underneath it. It sees only the browser. If it goes missing, so does the control.

**Choose a policy-led or licensed design instead if** assumption 1 or 2 fails, if a child resets the laptop more than once, or if most play turns out to be outside the browser.

## 16. For the parents to decide

1. Do homework pages stop when the laptop closes for the night? Written as yes, with one tap to extend.
2. May an older child open an unlisted site for homework before a parent answers? Written as yes, 20 minutes.
3. Is YouTube on the laptop as fun wanted at all?
4. Are worrying searches visible to parents like any other? If so, tell the children.
5. Fun minutes and the two closing times for each child.

## The model

The throwaway Node model covers the kinds of page, three rule layers, the page lock and the ledger. It is a thinking aid, not the product. Its 8 tests pass on Node 26 and show the design agrees with itself. They leave out the "This is for homework" tap, single-site grants and closing-time arithmetic, and say nothing about Chrome, a network or a child.

The web and source links are in the companion reports. I opened no web pages for this one.
