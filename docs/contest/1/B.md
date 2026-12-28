# Judging school work by context: live, provisional, settled

23 December 2026. **PROVEN**: run or read here. **DOCUMENTED**: the source says so. **GUESS**: a view. **BUILT** means in a copy of `leftajar-next/trial`, not released. The evenings used for counting were invented by software to be hard. They compare designs. They do not forecast a real home. Nothing here has run on a Chromebook or been tried by a child.

## 1. The answer

**The clock never waits for a judgement, and a parent's answer about school can only give time back.**

1. **Live.** The laptop decides alone, from what it already holds. A page nobody has judged uses the shared free minutes first, then fun time in plain sight. While fun is on and the shared minutes last it costs the same whether the child says "For school", "Just finding out" or nothing. No program guesses what a page is for.
2. **Context gets in before the event through what was set.** A parent types "Vikings poster, due Friday". The child picks it, and unjudged pages are free until the task's end time.
3. **Provisional means one thing:** fun minutes that went on an unjudged page. Free minutes need no settling: today's code already refills them when a parent says "School" (`research/19.md`).
4. **Settled** by a parent in one press: **"School: give 12 minutes back"**. The server saves the answer and returns the minutes in one transaction. It can be late, doubled, cut off or pressed by both parents, and no minute is given back twice. (With two laptops at once, the order things arrive in can favour the child: section 4.)
5. **Silence changes nothing.** No verdict, no mark, no debt.

"Cannot tell" is the resting state, not a failure. The software shows facts and never says "not school".

**The price.** Some real homework on a new site will use fun time until a parent presses. If nobody looks, it stays used. That bends "real homework never costs fun time", so only a parent can accept it (section 9).

## 2. Exactly what happens

### Live, on the laptop

This is for a page that is on no list, or one video the child marked "For school". Read down, the first row that fits wins. "Fun is on" means inside fun hours and not stopped by a parent.

| | Case | Open? | Uses |
|---|---|---|---|
| 0 | Help site, or one of Chrome's own pages | Always | Nothing, and never mentioned |
| 1 | Site closed, "ask first" for this child, or laptop hours over | No | |
| 2 | On the homework or "neither" list | Yes | Nothing |
| 3 | On the fun list (and not a video marked "For school") | While fun is on and lasts | Fun |
| 4 | **Unjudged, child picked set work that is not over** | Yes, outside fun hours too, and while fun is stopped | Nothing |
| 5 | Unjudged, "For school", a parent chose **stays free** (today's example setting) | Yes | Shared free minutes, then nothing |
| 6 | Unjudged, "For school", a parent chose **runs out** | Yes, at any hour | Shared free minutes, then 30 school minutes of its own, then as if silent |
| 7 | Unjudged, silent, fun is on, shared free minutes left (30 a day) | Yes | Free minutes |
| 8 | Unjudged, silent, fun is on, fun left | Yes, and the corner says so | Fun. **Provisional** |
| 9 | Anything else | No. Ask | |

Rows 4 to 9 are one function of ten lines with no clock, network or storage in it (`rules/src/undecided.ts`, BUILT, section 5). Replacing it changes nothing else.

**One difference from the list above that must be said.** In the code as built, one "For school" press covers **every** unjudged site until the claim ends (10 quiet minutes, 15 minutes of play, or the end of the day), as it does now. So one tap on set work frees every unlisted site until the task's end time, not only the poster's site. Narrowing a press to one site is **to build**, and I would build it before set work is switched on.

**A child whose new sites are "ask first" gets nothing from set work.** It does not open a site. A parent still has to open it.

### What the child reads

| When | Words | State |
|---|---|---|
| Free minutes running out | "About 3 minutes of free time left. After that this page uses fun time." | In the trial now |
| Fun starts on an unjudged page | "This uses fun time now. If it is for school, a grown-up can give it back." | To build |
| Set work exists | A button with the parent's own words: "For: Vikings poster" | To build |
| Settled | "Dad gave you back 12 minutes." | In the trial now |
| Never answered | Nothing | |

They see one number of fun minutes. No "pending", no "being checked".

### Settling, on the parent's page (to build, except the server)

A row is **pushed** at a parent only if an unjudged stretch used fun time.

> **Vikings site, 17:40 to 17:52. 12 minutes of fun time.**
> Before: Vikings poster (Docs). After: Vikings poster (Docs), which grew. Set: "Vikings poster, due Friday". They said: "for school".
> **[School: give 12 back]** [Close]

- **Facts, not a verdict.** What came before and after, what was made, what was set, what the child said. A fact that is missing is left out, never turned into a doubt. With none: "Cannot tell from the pictures. Ask them."
- **The answer covers this stretch.** Its ends can be moved. It never becomes a rule about the site. "Put this site on the homework list" stays a separate button.
- **Every fun minute in the stretch comes back,** so the card must show what is in it: stretched over a game, the game comes back too.
- **Where the minutes land:** today if all of them can still be played before fun shuts, or else the next day that has any play (BUILT). Today's page always sends the day it is showing, and only warns that fun has shut.
- **Deadline:** the days the pictures and counts are kept. After that the row goes, with no mark.
- **Parents disagree:** the kinder stands. Second thoughts take nothing back (BUILT).
- "Close" sends nothing.

## 3. What goes wrong, and where it lands

| What fails | What happens | Shown by |
|---|---|---|
| Home, internet or the parent's phone off all evening | The laptop carries on from the table. Set work and lists it already holds stay good. Minutes wait and are sent later | L2, S2 |
| Parent answers before the minutes reach home | Given back when they arrive | S2 |
| Sent twice, or both parents press | No minute is given back twice | S1, S6 |
| Server killed during a press | Both the answer and the minutes are saved, or neither | S5, S7 |
| **Fun used up, and the page is a saved game or `data:` page** | **As built, it opens on the free minutes.** Must be limited to web addresses | 9 extension tests |
| Power cut during a press | SQLite says a transaction is all or nothing across a power cut [1]. DOCUMENTED. The database is opened with `synchronous = FULL` (PROVEN, read) | Not tested |
| A fault in the giving-back step while minutes arrive | Counting still works. The next report or press gives back what is owed | S8 |
| Two laptops in the same minute, one homework and one a game | The game still costs, if both reports are home when the parent presses. A game reported later does not undo what was given | S3, **S6** |
| Answered at 18:50 with fun closing at 19:00 | All of it lands tomorrow | S4 |
| Child never presses anything | Same as pressing while shared minutes last. After that the fun clock, then the cover | L1 |
| Child says "For school" for everything | With **runs out**: at most 30 minutes beyond the free minutes and fun. With **stays free**: no limit, as today | L4 |
| Nobody types set work | Everything else carries on | |
| Set work over, or this laptop never heard of it | An ordinary "For school" | L2 |
| Laptop older than the server | It drops the set-work order | L5 (what the parent is then shown was not checked) |
| Parent page older than the server (a tab left open) | Its press saves and gives back, then its second call is refused: "More than was used". Ugly, harmless. **The page in this patch has not been changed, so it would do this too** | minutes.test |
| Pictures fail, or their words cannot be read | The card has fewer facts. The clock never looks at a picture | By design |
| A guessing program is wrong, slow or gone | There is none | By design |
| Chrome stops the extension's worker (after 30 idle seconds [2], DOCUMENTED) | Set work arrives as an order, held like the others. No new memory-only state. The button that would put it on a claim is not built | Read, not run |
| **Laptop off for the whole day the minutes land on** | **They lapse.** The parent can give them again by hand | Not solved |
| **Parent presses "School" by mistake** | **It stands** | Accepted |
| **Laptop clock wrong** | Set work starts and ends by the laptop's clock | Not tested |

## 4. Evidence

Scripts and tests ran on a desktop computer, Node, no browser.

### The code

**Rules (PROVEN).** All rules and contract tests pass, with these new ones over random households:

| Test | What it shows | Result |
|---|---|---|
| L1, 20,000 households | While fun is on and shared free minutes last, "For school", "Just finding out" and silence give the same verdict. The same test finds 2,977 cases that differ on today's code | 0 differ of 4,278 |
| L1 | A child who says "For school" is neither shut (laptop hours apart) nor charged fun before the 30 school minutes are gone | 14,511 cases |
| L2 | Picked set work is never shut or charged, except by laptop hours, a closed site or "ask first". Over or unknown set work is an ordinary claim | 9,949 cases |
| L3 | Listed, fun and closed pages are judged exactly as before (the forecast aside where an order can turn a page unjudged) | 16,093 cases |
| L4 | With "runs out", "For school" opens at most 1,800 seconds beyond the free minutes and fun | 14,914 cases |
| L5 | The older contract drops `workId` and cannot read a set-work order, without failing | passes |

**Server (PROVEN).**

| Test | What it shows | Result |
|---|---|---|
| S1 | One press gives back once, whoever presses and however often. Later "own interest" takes nothing | passes |
| S2 | Minutes that arrive after the answer are given back too | passes |
| S3 | Two laptops, same minutes, both already home: the game still costs | passes |
| S4 | Answered at 18:50: all of it lands the next day | passes |
| S5 | If the correction cannot be saved, the answer is not saved either | passes |
| S6 | 25 shuffled orders of the same reports and answers, with a restart in the middle, should end equal | **Fails: 14, 16, 18 or 20 minutes back** |
| S7 | The real server program killed 0 to 11 ms into a press, 40 times | New: 0 left half done, a second press always gave 12. **Today's two calls: 17 of 40 had the answer saved and no minutes** |
| S8 | A broken correction table does not stop counted minutes arriving, and the next report gives back | passes |

**What S6 found.** (Cause read in `settle.ts`.) If one laptop's minutes are answered "school" before a second laptop's game in the same minutes has reached home, they are given back and stay given. It never gave less than the 14 owed, or more than the 20 covered by the answers. It errs towards the child and needs two laptops in use at once. I would accept it and say so, not take time back.

S7's figure for today shows that the gap exists, not that 17 in 40 lose minutes: the parent page retries while open, and a later press mends it. A killed process is not a power cut.

**The rest of the trial (PROVEN): the type check passes. 290 of 300 tests pass in the rules, contract, settling and extension enforcement folders.** The ten that do not: S6, and nine extension tests. All nine come from row 7 (no button needed). The same three files pass 61 of 61 on today's code, and 61 of 61 on a copy where row 7 still needs "Just finding out".

**Those nine matter.** With fun used up, anything on no list opens on what is left of the 30 minutes with no press. Pressing "Finished" no longer covers it. That includes a saved game file, a `data:` page, a published document and a photo search. Some of these cannot show our buttons, so today they are simply shut. **Row 7 must be limited to ordinary web addresses before it ships (to build, not tested).**

### The evenings

A small model of the rules (not the code itself) run over 320 invented sessions, pairs joined into 160 evenings, 15 minutes of fun left, no parent answers. Each cell: school minutes charged fun / school minutes shut out, then the share of play that cost no fun.

| Rules | Says "For school" when true | Presses nothing | Always says "For school" |
|---|---|---|---|
| Today, unjudged uses fun | 20/0, 0% | **909/688**, 0% | 155/31, 78% |
| Today, stays free | 0/0, 0% | **909/688**, 0% | 0/0, 100% |
| This, runs out | 0/0, 78% | 155/31, 78% | 1/0, 98% |
| This, stays free | 0/0, 78% | 155/31, 78% | 0/0, 100% |
| This, runs out, with set work | 0/0, 84% | 155/31, 78% | 1/0, 100% |

- **The gain is for the child who forgets to press:** 909 charged and 688 shut become 155 and 31.
- **The cost is the same child's play:** none of it was free, now 78% is. The simulated child never presses "Just finding out", which gets the free minutes today.
- The first column is an ideal child. Set work was assumed to be typed for 106 of the 320 sessions, as the files say.
- **What a parent would see:** with 60 minutes of fun, 79 of the 160 evenings put fun on an unjudged page, so would raise a row. Many are play.
- School minutes on unjudged pages in one such evening: middle 7, most 36.

### Why no program that judges

The methods already in `docs/context/` were used as a key that can only unlock: "school" makes the minute free, anything else leaves the ordinary rules. Child presses nothing. Even-numbered files, joined in pairs.

| Key | "School" right | School minutes charged / shut | Play minutes free, of 904 |
|---|---|---|---|
| None, 30 free minutes | | 78/10 | 690 |
| None, 40 free minutes | | 16/3 | 818 |
| Method 1, rules | 72% | 23/1 | 819 |
| Method 5, live | 73% | 31/3 | 738 |
| Method 3, what the child said plus checks | 68% | 11/0 | 793 |
| A model reading the whole session afterwards | 96% | 14/1 | 798 |

The best is somewhat better than ten more free minutes. It is not released, or needs the child's words and page text, and between a quarter and a third of the rule methods' "school" answers are wrong. **Not worth it yet.**

## 5. The build

BUILT, as a patch against `leftajar-next/trial` as it stood on 23 December. It applies cleanly (dry run).

- `rules/src/undecided.ts` (new): the one function. `case.ts` and `decide.ts` call it.
- Contract: a `set-work` order with the parent's words and an end time, and an optional `workId` on a claim.
- Server: `control/settle.ts` (new), called when an answer is saved (same transaction) and after minutes arrive (its own transaction). One new table, `given_back`, one row for each minute given back.

The function, in full:

```ts
/** What a page costs while nobody has said what it was. The one place that decides it: replace this and nothing else. */
export function undecided(u: Undecided): Undecidedly {
  const from = (spends: Spends, left: number, endless = false): Undecidedly => ({ open: true, spends, left, endless });
  if (u.setWork) return from('free', Infinity, true);
  if (u.forSchool && u.past === 'stays-free') return u.trustLeft > 0 ? from('trust', u.trustLeft, true) : from('free', Infinity, true);
  if (u.forSchool && u.trustLeft + u.schoolLeft > 0) return from('trust', u.trustLeft + u.schoolLeft);
  if (u.funNow && u.trustLeft > 0) return from('trust', u.trustLeft); // no button needed
  if (u.funNow && u.funLeft > 0) return from('fun', u.funLeft);
  return { open: false, spends: 'free', left: 0, endless: false };
}
export const schoolSeconds = 30 * 60;
```

Settling never works out what to undo. It adds up the fun seconds in minutes now called school, keeps each minute once, subtracts what was already given for that answer, and makes a correction for the rest. So it can run at any time, any number of times.

**To build:** the set-work box and the give-back card on the parent page (and drop its second call), the child's set-work button and the row 8 sentence, the web-address limit on row 7, one press per site, removing "Just finding out" (it now does nothing that silence does not).

**Order.** (1) Server settling and the card: it helps with no change to any clock. (2) Row 7, "no button needed", with its limit to web addresses. (3) Set work, only with one press per site, and only if the two school weeks show a need.

## 6. What it costs

- **Parents:** one line when homework is set, and one press for a row that used fun time. GUESS: seconds each.
- **Child:** no question by default.
- **Money, privacy, machines:** nothing new. No model, no outside service. One new fact about the child: which set work they picked.
- **Upkeep:** one function, one table, one kind of order. The settling step reads the counted minutes between the earliest and latest "school" answer still held, at each report. Its speed was not measured.
- **Free play:** the 30 shared minutes are now free without a button. That is up to 30 minutes a day, three and a half hours a week, for anything unlisted (SUM).

## 7. How to prove it

1. **Before merging:** the tests of section 4 on the merged code, and the type check.
2. **In the VM, one evening:** listed page, new site past 30 minutes, then set work, then 19:00. Turn home off at 17:00 and on at 18:30. Restart the laptop in the middle. The child's number and the parent's must agree at the end.
3. **At home, two ordinary school weeks (not in a holiday), the child told first.** Count each day: fun minutes spent on unjudged pages, minutes given back, rows nobody answered, and school minutes a parent says ran into the cover.

| If at home | Then |
|---|---|
| Under 5 provisional minutes on most days | Build no set work |
| More than half the rows are never answered | List the school's sites, or raise 30 to 45. Do not add a judge |
| The cover ever shuts real homework | Set "For school stays free". One case is enough |
| One site keeps being given back | Put it on the homework list |

All cut-offs are GUESSES.

## 8. What it gives up

- **It does not judge.** It gets a person to the facts and makes waiting cheap. If a parent wants to be told "this was school", this is the wrong design.
- **Real homework is charged first** when it is unlisted, long, and nothing was picked. It comes back only if a parent looks.
- **Play gets through.** The 30 free minutes are free for anything unlisted, without a press. Listing known games is the lock.
- **Set work can be abused,** badly so until a press is narrowed to one site.
- **With "runs out", honesty still pays:** after the shared minutes, "For school" gets up to 30 minutes that silence does not. So it is not clean evidence of anything.
- **It leans on a parent typing and a parent pressing.**

## 9. For a parent to decide

1. **May homework on a site you have not listed borrow fun time, if one press gives it back?** Suggested: yes. If no, raise the free minutes to 45 and list the school's sites first.
2. **Should "For school" stay free for ever, or run out?** This is the existing setting. Suggested: **stays free** until set work is built and used, then **runs out**. Stays free never shuts homework and lets any unlisted site be opened all night with one tap. Runs out stops that, and can shut real homework.
3. **May anything unlisted use the 30 free minutes without a button being pressed?** Suggested: yes, for web addresses only. It saves the child who forgets, and it gives the same child 30 minutes of play without asking.

## 10. Not worth building

| Idea | Why not |
|---|---|
| A program that decides live | Section 4: as a key that can only unlock, the best tried did somewhat better than ten more free minutes |
| Charging later for play that was called school | The child used the page under another rule. The project has ruled out software taking time |
| Giving back everything nobody answered | Every unlisted site is then free, a day late |
| A third "pending" clock | Two more numbers to explain |
| Working out set work from Google Classroom's pages | Good later. Chrome does tell an extension which tab opened a new one [3] (DOCUMENTED). Untested on the real Classroom or a Chromebook. Nothing above depends on it |
| Learning from a parent's answers | `docs/context/research/14.md` ran it: 58 to 61% right after 100 answers |

## 11. Limits

- Most server tests, the parent page's tests and the browser tests were not run on this patch.
- The sessions and their answers were written by software. The evening figures were counted once, by one author.
- The judging methods may have been written with these files in view. I did not check which files each author saw.
- Nothing ran on a Chromebook or in a browser. The parent page and the child's button for set work do not exist.
- One press per site, and row 7 limited to web addresses, are not built, so their effects are not measured.
- No child or parent has seen any wording.

**Links,** read 22 and 23 December 2026. None of the three pages shows its date. [1] https://www.sqlite.org/transactional.html [2] https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle [3] https://developer.chrome.com/docs/extensions/reference/api/webNavigation (`onCreatedNavigationTarget`, `sourceTabId`)
