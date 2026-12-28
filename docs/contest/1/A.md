# Judging school work by context: what happens live, what is provisional, how it is settled

23 December 2026. For 0.2. Paths are under `leftajar-next/trial/`.

**PROVEN**: run on a copy of our code, on made-up sessions, on a desktop computer. Never on a Chromebook or with a child. **READ**: seen in our code, not run. **DOCUMENTED**: from a dated research note that holds the link. **GUESS**: nobody has checked.

## 1. The answer

1. **No software verdict, live or later.** The laptop applies a rule that needs no opinion. A parent judges, from the pictures.
2. **Live:** a page nobody has settled uses the day's 30 free minutes, then fun time, then shuts. No button is needed for the free minutes.
3. **"For school" holds the page open.** It uses the free minutes while they last, then nothing, at any hour. That is today's "stays free" setting, unchanged.
4. **Provisional means only this:** whatever an unsettled page used is counted and labelled now, and a parent can give it back. No new state, balance or clock.
5. **A parent settles it,** for one stretch of time or for one site for a while. No answer changes nothing.
6. **One fault is fixed on the way:** minutes given back after fun has shut are spent on an evening that is over.
7. **The "Just finding out" button goes from the live page.** What it did to the clock (free minutes before fun) now happens by itself. The child's after-the-fact "What was this?" sheet still offers it.

The rule change is one function in `rules/src/case.ts`: 13 lines in, 7 out.

**What this does not settle.** The project has decided that neither the site nor the button settles school work. Here the button never decides what a stretch **was**. It still decides one thing about money: with the free minutes gone, a pressed page uses no fun. Section 8 asks about it.

## 2. Live, row by row

"Unsettled" is a site listed "Could be either", or on no list while unlisted sites are left at today's default.

| Page and moment | Clock | Open? | What the child sees |
|---|---|---|---|
| Listed homework (Docs, Classroom and so on) | None | Always, within laptop hours | Nothing |
| Search results | None | The same | Nothing |
| Help sites such as Childline | None, never recorded | Always | Nothing |
| Unsettled, free minutes left, fun hours | Free minutes | Yes | Time left, and "For school" |
| 10 and 3 minutes before they go | Free minutes | Yes | "About 10 min of free time left. After that this page uses fun time." |
| Unsettled, free minutes gone, fun left, fun hours | Fun | Yes | Fun left, and "For school" |
| The same, "For school" pressed | None | Yes, with no time at which it shuts | "For school" |
| Unsettled, nothing pressed: free minutes and fun both gone; or outside fun hours; or stopped | None | No. Free minutes keep fun hours and "Stop fun" | The cover, with "For school" |
| The same, "For school" pressed | Free minutes if any, then none | Yes | The page |
| Listed as fun | Fun | Until fun ends | No button |
| A video, where YouTube is listed "Fun, at times school" | Fun; if pressed, free minutes then none | As above | "For school", for that video |

- The money and shutting rows are asserted in `rules/test/a-undecided.test.ts`, `worked.test.ts` and `extension/test/enforce`. PROVEN. The words on screen and the video row are READ.
- **A "Just finding out" press from an older laptop counts as silence.** PROVEN.
- **If home or the worker is down,** the laptop goes on from saved rules. This adds nothing that needs the network. READ.

## 3. Where context comes in

Context is what the parent looks at.

| Context | Where it is (READ) |
|---|---|
| What came before and after | The film strip of that sitting |
| What was made | The document in the same strip, with its name |
| When | The times |
| What the child says | Their words if they pressed. Or later, "What was this?" under their own pictures, which changes no count |
| What was set | "School topics", typed by a parent (0.3). Print it on the sheet. **Not built** |

**The sheet should state facts and stop.** Take out "This may be school" and the other guesses (`parent/src/sheets/session.ts`, `parent/src/told.ts`, `find/src/look.ts`). **Not built.** Never a score or a lean.

**A gap is a gap.** A help site inside the stretch is "Not pictured", as now. It adds no count, question or wording.

## 4. How it is settled

| A parent does | What moves | Until when |
|---|---|---|
| Opens "What was this?", picks the part, taps **School**, then "School, and give 9 min back" | The fun it used comes back, once. Free minutes too, if still that day | While the pictures are kept |
| Taps "Own interest" or "Not sure" | Nothing moves. Minutes can be taken only if a parent has turned that on (off by default) and then chooses to | The same |
| "Open a site" as **Homework** | No fun, no button | 1 hour, today or always (READ) |
| "Open a site" as **Fun** | It uses fun and shuts with it, over any "For school" press | The same |
| Nothing | Nothing. What was counted stands. Nobody is reminded | |
| Two parents disagree | The kinder answer stands, as now (READ) | |

- Both "Open a site" rows beat the button in the rules. PROVEN.
- The child reads "Alex gave you back 9 minutes." (READ)
- Only a signed-in parent can move minutes (`server/src/control/answers.ts`, READ). Software cannot.

## 5. The fault: minutes given back too late

`parent/src/sheets/session.ts` always gives back for **today**. A correction counts only on its own day. So an answer at 20:30, after fun has shut, is spent for nothing. The sheet warns of it, then spends them anyway.

PROVEN two ways: the real sheet (`parent/test/a-refund.test.ts`), and the real server with the laptop's own `decide()` (`server/test/control/a-late.test.ts`). All 60 minutes used, 9 given back at 20:30: sent for today, tomorrow has 60; sent for tomorrow, 69.

`FIX-QUEUE.md` NR17 knows that `rules/src/correct.ts` is called by nothing and picks days with no fun. It proposes deleting it and keeping the warning. **I say use it instead.** It already works out where the minutes can be used. One line mends the no-fun day, and the sheet calls it:

```diff
-    if (todays && fitsToday(todays)) return { day: today, minutes, letGo: 0 };
+    if (todays && usual(today) > 0 && fitsToday(todays)) return { day: today, minutes, letGo: 0 };
```

The sheet then says "They are for tomorrow, so that all of them can be used." This is worth doing whatever is decided about the rest.

## 6. Evidence

### The rule, on 320 made-up sessions

The 7,514 minutes in `docs/context/sessions`, fed a minute at a time to the real `decide()`, old and new. No household sites listed. A "long evening" is session n joined to session n + 160. On unlisted pages there are 1,632 school minutes and 3,207 others. "Silent" never presses. "Presses" means they press whenever a school page would cost fun or is shut. PROVEN as counts. **The sessions were written to be hard. They compare rules and do not forecast home.**

| 30 free minutes, "stays free" | Today, silent | Today, presses | **New, silent** | **New, presses** |
|---|---|---|---|---|
| One sitting, 60 fun left: school minutes using fun | 1,632 | 0 | **18** | **0** |
| Long evening, 60 fun left: the same | 1,628 | 0 | **205** | **0** |
| Long evening, 15 fun left: school minutes using fun / shut | 918 / 714 | 0 / 0 | **183 / 22** | **0 / 0** |
| Long evening, no fun left: school minutes shut | 1,632 | 0 | **205** | **0** |
| Long evening, 60 fun left: presses | 0 | 131 | **0** | **31** |
| Long evening, 60 fun left: other minutes that used no fun | 0 | 1,570 | **2,633** | **2,853** |

- **The gain:** forgetting the button costs far less, and a careful child presses a quarter as often.
- **The price is the last row.** A child who presses nothing now gets up to 30 minutes a day of anything unlisted before fun is touched. Today "Just finding out" gives the same for one tap.
- **A child who presses for everything gets what they get today:** all 3,207 other minutes use no fun.
- **The stricter setting ("uses fun time") gets worse** for the child who presses: school minutes using fun on long evenings go from 137 to 205, and with no fun left the same numbers are shut. Play now eats the free minutes without a press.
- **Leave YouTube unlisted at first.** Listed "Fun, at times school", a silent child's school minutes using fun are 402 in single sittings, not 18 (today 1,632).

### Why no verdict

| Judge | Result |
|---|---|
| Our own suggester (`find/src/suggest.ts`), set tasks typed in | Said "school" for 129 minutes, **47 right**. No answer for about nine in ten. PROVEN |
| The same, "For school" pressed with the child's words | Said "school" for 357, 184 right. Called **344 school minutes** "own interest". PROVEN |
| A strong reader with the whole session, on 104 sessions | "School" was right **95%** of the time; with sites and times only, 53%. DOCUMENTED: `docs/context/research/16.md`, 22 December |

**The third row is the best case against me.** Context can be read, given all of it. I still leave it out:

- Software wrote those sessions and software judged them, with picture descriptions and the child's words in tidy form.
- Our research says do not build a hosted judge now: whether a family may use these services for this is unclear (`research/18.md`, 22 December; for example https://www.anthropic.com/legal/commercial-terms, 17 June 2025, "not for consumer use"). DOCUMENTED.
- Small home models are poor at spotting a question with no answer (`research/17.md`; https://arxiv.org/html/2607.08456, 9 July 2026). DOCUMENTED.
- A parent would still confirm it. It saves a look, not a decision.

## 7. Cost

| | |
|---|---|
| Rules | `case.ts` 13 lines in, 7 out. `correct.ts` 1 line |
| Words and sheet | `say.ts` 4 lines, `sheets/session.ts` 11 in and 10 out, `our-page.ts` 1 |
| Server, database, messages between programs | **No change** |
| Tests | Old expectations changed: `worked.test.ts` 5 lines, `counting.test.ts` 6, `mended.test.ts` 3, `laptop.ts` 1. Three new files |
| A parent's time | A look and a few taps, only when they want to settle something |
| Money, new data, new pictures | None |

The one place to change the rule, `rules/src/case.ts`, in full:

```diff
@@ -12,7 +12,7 @@
 
 const atHome = (kind: SiteKind): boolean => kind === 'school' || kind === 'neutral';
 /** What a child may say about each kind. */
-export const buttonsFor = (kind: SiteKind): Button[] => (kind === 'either' ? ['for-school', 'finding-out'] : kind === 'play' ? ['for-school'] : []);
+export const buttonsFor = (kind: SiteKind): Button[] => (kind === 'either' || kind === 'play' ? ['for-school'] : []);
 
 /** The button in force, if it means anything on this kind of page. A video needs a claim for that very video. */
 export function buttonOf(kind: SiteKind, claim: Claim | null, at: number): Button | null {
@@ -21,6 +21,16 @@
 }
 
 /**
+ * What a page nobody has settled costs now. The ONE place that decides it. null: it shuts.
+ * The day's free minutes go first, button or no button. "For school" holds a page free until a parent looks.
+ */
+function undecided(unlisted: boolean, forSchool: boolean, open: boolean, { trustLeft, funLeft }: Pot, past: RulesDraft['schoolPastTrust']): Spends | null {
+  if (trustLeft > 0 && (forSchool || (open && unlisted))) return 'trust';
+  if (forSchool && past === 'stays-free') return 'free';
+  return open && funLeft > 0 ? 'fun' : null;
+}
+
+/**
  * One page under one set of rules, asked about at any moment. at() is the whole of the house rules: read that first.
  * What cannot change with time is worked out once.
  */
@@ -65,7 +75,6 @@
     const money = pot(rules, dayAt(moment, timeZone), each, used);
     const hours = hoursAt(moment);
     const forSchool = said === 'for-school' && buttonsFor(kind).includes(said);
-    const findingOut = said === 'finding-out' && buttonsFor(kind).includes(said);
     const staysFree = forSchool && rules.schoolPastTrust === 'stays-free';
     const homework = atHome(kind) || staysFree;
     const say = (shut: WhyShut | null, spends: Spends = 'free'): State => ({ kind, shut, spends, homework, pot: money });
@@ -74,11 +83,8 @@
     if (hours === 'laptop-closed') return say(hours);
     if (kind === 'ask') return say('ask');
     if (atHome(kind)) return say(null);
-    if (forSchool && money.trustLeft > 0) return say(null, 'trust'); // whatever the hours are for fun
-    if (staysFree) return say(null);
-    if (hours !== 'open') return say(hours);
-    if (findingOut && money.trustLeft > 0) return say(null, 'trust');
-    return money.funLeft > 0 ? say(null, 'fun') : say('no-time-left');
+    const cost = undecided(kind === 'either', forSchool, hours === 'open', money, rules.schoolPastTrust);
+    return cost ? say(null, cost) : say(hours === 'open' ? 'no-time-left' : hours);
   }
 
   /** Every moment left in this day at which hours or orders can change, and its end. Between them only the minutes do. */
```

## 8. Only a parent can say

1. **May an unsettled page use the free minutes without a button?** I suggest yes. The cost is up to 30 minutes a day of unlisted play for a child who never presses.
2. **With the free minutes gone, should "For school" still cost nothing, at any hour?** I suggest leaving it so, as now. It shuts no homework, but it opens any unlisted site to a child who says so. If that bites, "Open a site" as Fun closes it.

One thing no rule here fixes: **unlisted homework done in silence still uses fun after the free minutes** (the 18 and 205 above). A parent gives it back, or lists the site.

Until a parent answers, change only section 5.

## 9. How to prove it

Replayed on a copy of `leftajar-next/trial` with the change applied. `rules`: 182 passed. `parent` and `server/test/control`: 111 passed. `extension/test/enforce`: 78 passed. The type check was all ok. Those results are from 23 December. PROVEN. The two suggester rows were measured on a copy with the same `find/src` and `contract/src`, and have **not** been run again on `trial/`. In the table of section 6, the rows are for no sites listed and "stays free", with a silent child or one who presses truly.

**Still to do before a child meets it:**

| Check | Pass |
|---|---|
| Evening script in the VM, 5 fun minutes left, on an unlisted page with no press | 30 free, 5 fun, cover, then one press opens it, each on time |
| Parent gives minutes back while the laptop is offline; it returns the same day | It has them at the next check-in |
| The same, returning after that day | Expected: they lapse, and "Give" is the way round |
| A Childline visit inside a stretch, on a Chromebook | Same count and words as without it |
| The child, asked: "It says fun time, but this is homework. What do you do?" | They say press the button, or tell a grown-up |
| Two ordinary school weeks. Count minutes given back, and presses after fun had gone | Under 5 unsettled minutes past the free ones on most days: build nothing more. GUESS |

**Stop and think again if** a child stops looking things up.

## 10. What it gives up

- **Nothing warns that a page is not school.** If nobody looks, 30 minutes a day may all be play.
- **A false "For school" opens unlisted sites after fun ends, and past "Stop fun",** as today (`ACCEPTED-GAPS.md` D3, G34). The pictures show it, and one order ends it.
- **One press covers every unsettled site,** as today. Tying it to one site cut other minutes opened with no fun left from 220 to 141 over 160 long evenings (child who presses), for 12 more presses. PROVEN. Add it if drifting is seen.
- **Saved game files and other extensions' pages** use the free minutes first too, not fun at once. The test that pinned this had to change.
- **Fun used up no longer shuts an unlisted site while free minutes remain.** With no fun left on long evenings, a silent child's other minutes opened go from 0 to 2,633. "Stop fun" still shuts them.
- **Two tests now ask less.** "Press, then Finished, over and over buys nothing" (`mended.test.ts`) now starts with the free minutes spent as well as the fun. With free minutes left the page opens with no press, by design.
- **Parents no longer see "just finding out" said during the page,** only if the child says it afterwards.
- **Play inside Google Docs is free.** So is a story nobody set.

## 11. Left out

| Idea | Why |
|---|---|
| A score, or "probably school" | Section 6 |
| A software verdict that moves minutes | Already ruled out by the project |
| Learning from taps | Barely better than a coin toss on made-up sessions. DOCUMENTED: `research/14.md` |
| Matching the page to the set task, live | 63% of matches were school, against 41% of all minutes there. DOCUMENTED: `research/10.md` |
| A "pending" balance for the child | Fun left is always true now |
| Taking minutes for a wrong claim | It would buy untruths. `mayTakeMinutes` stays off |
| Fewer rows in "To look at" | A row that cost no fun can still give free minutes back, so hiding it loses an answer |
| Reminders to parents, questions to the child during work | Try without |
