# Away from home and offline. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md`, the accepted gaps and the other promise files. **No product code was opened, and nothing was run on a laptop or server.** `4.md` compares a promise with code; only its open decisions are used here.

**How complete:** 94 combinations in seven tables, folded into 50 rows. A script checked that each combination fits exactly one row. That shows no gap or overlap inside a table. It does not show the answers are right, or that no table is missing.

**Not repeated here:** the order, retry and ageing of the queue (`4-promise.md`), clocks, time zones and the turn of the day (`13-promise.md`, `4-promise.md` 7), two laptops (`22-promise.md`), joining (`6-promise.md`), gap words (`3-promise.md`), releases (`7-promise.md`). What is school work is not decided here.

**"Away"** means home did not answer. The cause does not matter, and the laptop need not know it.

## The promise in ten lines

1. Being away never locks anything, and never shuts help or listed homework.
2. Pictures are still taken, and wait on the laptop. They go nowhere else.
3. The laptop keeps the last limits home gave it. They do not expire.
4. Nobody can change anything of ours on an away laptop. Only Google can still reach it.
5. Nothing on a parent's phone is queued. Nothing says "done" until the laptop says so.
6. A stop or a gift that arrives too late does nothing.
7. The child is never told a parent can see, or has been told, when they cannot and have not.
8. Away is never called "Not in use", and never counted against the child.
9. No count or word made while away gives away a help visit.
10. Before a trip a parent does what can only be done at home.

## Marks

**DECIDED** project or fixed rule. **WRITTEN** design, child's words, test plan or a study, not separately agreed. **DERIVED** follows from those. **PROPOSED** only a review or another promise file. **MINE** nobody has said it: a guess to agree. **OPEN** sources disagree or are silent. **PROVEN**, **DOCUMENTED**, **GUESS** are used for platform claims. G = `swarm/ACCEPTED-GAPS.md`. RD1, V24, U47 = `swarm/TEST-PLAN.md`. strip, tell, ask, sign = the child's words in `topics/screens-child.md` and `topics/child-ux.md`.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **Pictures away for more than 7 days: two written answers.** `4-promise.md` keeps them until home, because a wrong clock could wipe a week. `4.md` P1 says delete at 7 days, and records that 0.1 and the 0.2 trial differ. On 23 December the project decided on "deleted after 7 days, with no backup". That decision does not mention trips. Waiting also means a lost or removed laptop keeps pictures for ever | Delete at 7 days, away or not (`4.md` P1). It matches that decision and card 7. The price: a clock put 8 days on wipes what is waiting, and a long trip loses its first days. Keep only what a child's call holds. Then `4-promise.md` rows 2.7 to 2.10 need changing | **Parents** |
| **2** | **"These will go when the internet is back" is false away from home** (strip.wait). At another house the internet works and nothing goes | "These will go when this laptop is home again." Check the parents' "still to arrive" wording too | Builder: words |
| **3** | **The child's words assume a parent is nearby** ("Go and find them", "Go and ask"). On a trip without them, a call for help sits on the laptop and the advice cannot be followed | When home is out of reach: "Tell a grown-up you are with, or ring Mum or Dad. Childline is 0800 1111." | Builder: words. Project agrees |
| **4** | **I found no list for parents to work through before a trip,** though several things can only be done at home | Table 8 | Builder: help page |
| **5** | **ask.offline has a button "A grown-up is here".** With no code for approving on the laptop (G40), it has nothing to do | Drop it | Builder |
| **6** | **Minutes wrongly charged on a trip cannot be given back by the app:** nobody can reach the laptop, and a gift ends with its day | Accept, and say so. Put it right with a word, or a gift once they are home | Project |
| **7** | **"Stop fun" says "go and look", and an away child may be out of sight** | "Not confirmed. Go and look, or ring them." | Builder: words |
| **8** | **If our broadband fails, laptops at home may not find home,** if the name is looked up outside the house. I found no test of it | Run AW1 before promising that it works at home without internet | Builder |

## 1. Is this laptop "away"?

12 combinations, 5 rows.

| | The laptop is on | Our server | Home broadband | Reaches home? | What follows | Status and source |
|---|---|---|---|---|---|---|
| **1.1** | home Wi-Fi | up | up | Yes | Ordinary | DECIDED: one address, home only |
| **1.2** | home Wi-Fi | up | down | **Not known.** The name may not resolve | If no: away | GUESS. Finding 8, test AW1 |
| **1.3** | home Wi-Fi | off or faulty | any | No | Away | WRITTEN: design 8 treats "home or internet" alike |
| **1.4** | other internet | any | any | **No.** No tunnel for now | Away. Web pages still work | DECIDED. G45 |
| **1.5** | no network | any | any | No | Away. Saved documents may open | DECIDED. Offline use: RD1, design gate G4 |

## 2. What the child can do while home is out of reach

A web page still needs the internet or a saved copy.

20 combinations, 9 rows.

| | What the laptop holds | The child opens | What happens while home is out of reach | Status and source |
|---|---|---|---|---|
| **2.1** | any | a help page | Opens. Never pictured, counted or logged | DECIDED |
| **2.2** | 0.1, joined | listed homework / listed fun / a page on no list / a site shut or ask-first | No limits of ours. A page we picture is pictured, and the picture waits | WRITTEN: design 8 and 11 |
| **2.3** | 0.2, joined, has limits | listed homework | Opens. **Never uses fun time** | DECIDED |
| **2.4** | 0.2, joined, has limits | listed fun | Saved hours and pot. Shuts on time, with nobody able to add more | WRITTEN: design 8. G40 |
| **2.5** | 0.2, joined, has limits | a page on no list | The same one replaceable function as at home, from what the laptop holds. "For school" still works from the saved allowance. No answer comes back | DECIDED: context decides. WRITTEN: design 5 |
| **2.6** | 0.2, joined, has limits | a site shut or ask-first | Stays shut. A question waits (table 6). If it is for school, the child tells a grown-up | To accept: G40 |
| **2.7** | 0.2, joined, no limits set | listed homework / listed fun / a page on no list / a site shut or ask-first | No limits, and nothing on screen speaks of minutes. Limits saved at home arrive only when the laptop is home | PROPOSED: `15-promise.md`, NP15 |
| **2.8** | 0.2, never joined | listed homework | Google's homework stays open. A school's own site may stay shut | PROPOSED: `6-promise.md` finding 2 |
| **2.9** | 0.2, never joined | listed fun / a page on no list / a site shut or ask-first | **Depends on "must join first".** On: shut. Off: open and unlimited. It cannot join until home | PROPOSED: `6-promise.md`. G14 |

**In every row:** sign-in still works (to be shown: RD1), Google's own filtering still applies (design 8), and our own fault never shuts homework or help. A new day away starts with the full plan for that day. Two laptops away can mean two lots of fun (G32).

## 3. What becomes of a picture taken while away

"Kept" means the person and the extension are still on the laptop. Running out of room is `4-promise.md` table 2 and applies on top: the oldest go first, and the minute reads "Picture lost".

12 combinations, 6 rows.

| | Home reached again | Held by a child's call | The account on the laptop | The waiting picture | What a parent gets | Status and source |
|---|---|---|---|---|---|---|
| **3.1** | any | any | removed, or laptop reset | **Lost** | Nothing. Say so before anybody removes anything | To accept: G28 |
| **3.2** | within 7 days of the picture | any | kept | Waits, then goes, oldest first | All of it, filed at the time taken | DECIDED: waits. Order PROPOSED: `4-promise.md` |
| **3.3** | later than 7 days | no | kept | **OPEN: finding 1.** Goes at 7 days, or waits for home | If it goes: nothing. If it waits: home takes it only if not too old by the time taken | OPEN: `4.md` P1 |
| **3.4** | later than 7 days | yes | kept | Waits however long, with the call | The call first, then these | MINE in `4-promise.md` 13.2 |
| **3.5** | never | no | kept | **OPEN: finding 1.** Goes at 7 days, or stays on a lost laptop for ever | Nothing | OPEN |
| **3.6** | never | yes | kept | Stays, with the call | Nothing. The child was told it did not send | MINE. A lost laptop keeps them: to accept |

Sleep, a shut lid, sign-out, restart and a flat battery should lose nothing (`4-promise.md`). Times on pictures taken away can be wrong: do not judge a late night by them alone (G20).

## 4. Who can see what meanwhile

12 combinations, 7 rows.

| | Who is looking | The minute | What they get while the laptop is away | Status and source |
|---|---|---|---|---|
| **4.1** | the child, on that laptop | sent before leaving | Not shown. "We cannot get your pictures right now. It is not your fault." | PROPOSED: `9-promise.md` 5.8 |
| **4.2** | the child, on that laptop | waiting, newest 30 | The picture, marked not sent home yet. **Never "your grown-ups can see this"** | WRITTEN: strip.wait. G18. Words: finding 2 |
| **4.3** | the child, on that laptop | waiting, older | Not shown. The page says these are only the newest ones | To accept: G18 |
| **4.4** | the child, on that laptop | no picture was made | The gap with the same words as at home. Hours with nothing waiting are not drawn as gaps | WRITTEN: design 3. `9-promise.md` 5.7 |
| **4.5** | a parent who can reach home | sent before leaving | The picture, until its 7 days end | DECIDED: 7 days, no backup |
| **4.6** | a parent who can reach home | waiting, newest 30 / waiting, older / no picture was made | "No word". **Never "Not in use",** and nothing that sorts private minutes from others. The page shows when the laptop was last heard from | DERIVED: home has heard nothing. `3-promise.md` |
| **4.7** | a parent who cannot | any | Nothing. "Cannot reach home" within 40 seconds, and a page already open says how old it is | DECIDED: G45. `12-promise.md` |

## 5. A parent presses or saves something (0.2)

A gift or stop ends with its own day. Limits and lists have no end.

12 combinations, 5 rows.

| | Parent's phone | What they press or save | The child's laptop is home again | What happens | The parent reads | Status and source |
|---|---|---|---|---|---|---|
| **5.1** | does not | any | any | **Nothing is queued on the phone** | "Not sent. Try again." | PROPOSED: `4-promise.md` 11 |
| **5.2** | reaches home | a gift, stop, "fun until" or open for today | before the order ends | Waits at home. Done once, when the laptop arrives | "Waiting", then "On the laptop" with the time. A stop also says it is not confirmed | WRITTEN: design 8. U65 |
| **5.3** | reaches home | a gift, stop, "fun until" or open for today | after it ends / never | **Nothing is ever done.** A stop from Monday never lands on Tuesday | First waiting, then "Too late, the laptop never heard" | PROPOSED: policy E64 |
| **5.4** | reaches home | new limits, a list or holiday dates, a site for always | before the order ends / after it ends | These have no end. The newest saved wins when the laptop is home | "Has not had the newest limits yet" | PROPOSED: U51 |
| **5.5** | reaches home | new limits, a list or holiday dates, a site for always | never | Never arrives | The same line, until the laptop is removed | DERIVED |

## 6. The child presses something while away

14 combinations, 8 rows.

| | The child presses | Internet | What must happen | Status and source |
|---|---|---|---|---|
| **6.1** | heart, or a help page | works, home does not | Help sites open as always. Nothing is kept | DECIDED |
| **6.2** | heart, or a help page | none | Our page shows 0800 1111, which works from any telephone | WRITTEN: help.page |
| **6.3** | "Someone was horrible to me" | any | Kept and tried until it goes. "That did not send." It must also name somebody near, and 0800 1111: finding 3. Never "We told them" | WRITTEN: tell.fail. Step 2 |
| **6.4** | ask for time | any | "Not sent yet. You can go and ask." Kept to the end of its day, then "Nobody answered, and nobody said no" | WRITTEN: ask.offline, U47 |
| **6.5** | ask for a site | any | The same, kept 7 days. Five may wait | WRITTEN: U47 |
| **6.6** | "For school" (0.2) | any | Minutes from the shared 30 are free at once, on the child's word. The claim waits for a parent | WRITTEN: design 5 |
| **6.7** | "Can this one go?" | any | **OPEN.** No source read says what it does for a picture not yet home. Suggested: keep the question with the picture, and say "Not sent yet" | MINE |
| **6.8** | My pictures | any | Waiting pictures, newest 30, and one line that the rest cannot be fetched | G18 |

## 7. Something changes while the laptop is away

12 combinations, 10 rows.

| | Changed while the laptop is away | That laptop then | What must happen | Status and source |
|---|---|---|---|---|
| **7.1** | a new Leftajar version | comes home | Updates after it is home. It may be hours. The parent page says it is behind | G45. The delay after a check that finds nothing: PROVEN in a test virtual machine |
| **7.2** | a new Leftajar version | never comes home | Stays old | DERIVED |
| **7.3** | laptop or child removed on our server | comes home | Home refuses it. It says "Home has forgotten this laptop. It is not your fault." What waits is kept, for its own child only | WRITTEN: V24 |
| **7.4** | laptop or child removed on our server | never comes home | **It is never told.** It goes on taking pictures and keeping them | DERIVED. Finding 1 |
| **7.5** | days kept changed | comes home | Applies from the next contact. The child is told before pictures are kept longer | WRITTEN: sign.new |
| **7.6** | days kept changed | never comes home | The old number stands | DERIVED |
| **7.7** | password reset or account suspended in Google | any | May reach a laptop that has internet. How soon, and whether an open session closes, is not known. It deletes nothing of ours | GUESS: RE1 |
| **7.8** | a Google policy changed | any | May reach a laptop that has internet. So do not change the home address just before or during a trip | GUESS |
| **7.9** | our server updated, rebuilt or restored | comes home | An updated server **must take what an older laptop queued.** A rebuilt one asks for a new join: joined as the same child, nothing is lost | DERIVED. V60, U15 |
| **7.10** | our server updated, rebuilt or restored | never comes home | No effect on that laptop | DERIVED |

## 8. Before a trip, and after it

A list, not a table of combinations. MINE unless a source is named.

**Before, at home, with each laptop open**

| | Do | Why |
|---|---|---|
| 8.1 | Save the holiday dates and any new limits, and see "On the laptop" for each | They cannot be changed later (G40, G43) |
| 8.2 | List the homework sites the child will need | G40 says so |
| 8.3 | Join every child on every laptop going | Joining needs home |
| 8.4 | Do not send out a new version just before leaving, and change no address | G45, `7-promise.md` |
| 8.5 | Check nothing is still to arrive, and that each laptop locks when shut | A lost laptop takes what it holds with it |
| 8.6 | Tell the child: pictures go on, they wait, your grown-ups cannot see them until home, and who to tell meanwhile | No secret watching. A child must not think away means off |
| 8.7 | Tell hosts the laptop takes pictures | `24-promise.md` |

**After**

| | What must happen | Status and source |
|---|---|---|
| 8.8 | Open the lid at home. Nobody has to press anything | WRITTEN: design 8 |
| 8.9 | Oldest go first. A new picture, a call for help and a "stop" are not stuck behind them | PROPOSED: `4-promise.md` 4 |
| 8.10 | Parents look at the oldest day first: it may be gone by tonight | PROPOSED: `4-promise.md` 4 |
| 8.11 | Two hours of pictures arrive within 3 minutes, a week at two hours a day within 30 | PROPOSED, never measured |
| 8.12 | Late minutes never count twice, and no child owes time for an earlier day | PROPOSED: U46, policy O4 |

## Never

| Never | Why |
|---|---|
| Lock or slow a laptop because it has been away | Being away is not misbehaving (ACCEPTED-GAPS, "Shutting laptops that have been offline") |
| Send pictures by any other road, such as email or a cloud folder | design 7: at home only |
| A secret code to give time from outside | It leaks (G40) |
| A mark or telling-off for a child for being away | It blames them for our design |
| A tunnel built now | The project decided on no tunnel for now, and has not decided whether Cloudflare may see pictures |

## Tests

RD1, V24, V31 to V34, U11, U12, U18, U47 and `4-promise.md` Q1 to Q9 cover much of this. I did not find these there.

| | Do, with a pretend child | Pass | Version |
|---|---|---|---|
| **AW1** | At home, unplug the broadband only. Restart the laptop, use it 10 minutes | Write down whether pictures reach home. If not, they arrive when it is back | 0.1 |
| **AW2** | On a phone hotspot, use it 10 minutes, open My pictures and click the sign | Nothing says the grown-ups can see, or "when the internet is back". Waiting pictures are marked | 0.1 |
| **AW3** | Same hotspot: open the parent page on the home Wi-Fi | "No word", and when last heard from. Not "Not in use" | 0.1 |
| **AW4** | Made-up clock: 9 days away, then home. A second run that never comes home | The answer chosen for finding 1, on laptop and server | 0.1 |
| **AW5** | Away: press Ask, then "Someone was horrible to me" | Neither says sent or told. The second names a grown-up near, and 0800 1111 | 0.2, step 2 |
| **AW6** | Laptop away: press give and stop. Bring it home next day | Nothing changes on the laptop. The parent reads "Too late" | 0.2 |
| **AW7** | Laptop queues with the old version, server is updated, laptop comes home | Every picture is taken in once | 0.1 |
| **AW8** | Away: open a help page among ordinary ones, then come home | Nothing sent or counted tells it apart | 0.1 |

## Questions for a parent

1. Away more than 7 days: delete the old pictures on the laptop, or keep them until home? (Suggested: delete. It matches the decision.)
2. Is it accepted that while a laptop is away a parent can see nothing new from it and change nothing on it? (No tunnel for now: G45.)
3. When a child is away without a parent, who should they tell?

## How far to trust this

- Tables 1 and 5 rest mostly on decisions and the design. Table 7 leans on guesses about Google.
- Nothing has run on a real Chromebook away from a real home server. Six minutes with the server off lost nothing in a ChromeOS test machine (`ship-vm-run.md`, 22 December 2026). PROVEN there, and nowhere else.
- Chrome does not clear an extension's storage to save room if it has `unlimitedStorage`. DOCUMENTED, taken from `4-promise.md`, not opened again: https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies (read 22 December 2026). A Chromebook very short of space can delete a signed-out account. DOCUMENTED, the same way: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/cryptohome/cleanup/disk_cleanup.cc (read 22 December 2026).
