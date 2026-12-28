# Plan: homework or own interest

**Verdict: build, but only the small version below. Never build a cleverer guesser.**

Written 22 December 2026 from research and a challenge of it, then checked against the code. This file is enough to do the work.
**PROVEN**: read in our code, or run where this says so. **DOCUMENTED**: an outside source. **GUESS**: nobody has checked.

## 1. What this is

Leftajar pictures a child's Chrome desktop once a minute for their parents. From 0.2 it also counts fun time. On a site on no list, the child may press **"For school"** or **"Just finding out"**. The two share 30 free minutes a day (`trustMinutes`). After that "For school" stays free and "Just finding out" uses fun time. From 0.3 the software also guesses which it was.

Two things are wrong, and both land on an honest child.

1. **Homework eats the time for curiosity.** The shared half hour is spent on "For school" first, though that page would be free anyway. PROVEN by running the real `decide()`: 30 minutes of "For school", then 30 of "Just finding out", costs **30 minutes of fun**. It should cost none.
2. **The software casts doubt.** Over our 44 made-up sessions it writes 37 rows about claims, and **all 37** carry a guess, a "can't tell" or a "No mention of ...". PROVEN by running, on invented sessions only. No guess moves a minute, so all it can do is colour what a parent thinks.

Why not a better guesser: a picture shows what is on the screen, not why. Good research wanders. The best published tool found asks adults what they mean to do, and still misses about a quarter of real drift. DOCUMENTED: [Choi and others, revised 2 March 2026](https://arxiv.org/html/2510.14513v3), opened on 22 December during the research.

## 2. The smallest useful version

- **A (0.2).** "For school" stops using the half hour. Two lines change places, and three sentences change.
- **B (0.3).** Every verdict goes. Only facts that help the child stay, such as "Went back to Vikings report twice".
- **C (no code).** Ask which system the school uses to set work, and type each term's topics into the topics list.

Nothing else. No new screen, setting, service, stored data or contract shape.

## 3. Prove first

| What | How | Stop if |
|---|---|---|
| Which copy is the product | Check before editing. Today it is the 0.2 trial copy. Older copies of `rules`, `find` and `parent` do not ship | It is unclear. Find out first |
| Both faults are still there | Write the tests in section 5 and see them fail | They pass: somebody has done it |
| The parents want "Stays free" | Ask (section 6). Under "Uses fun time" part A changes nothing. PROVEN by running | They choose "Uses fun time": skip A, do B |

One editor at a time in that tree.

## 4. Steps, in order

Code paths are under the 0.2 trial copy. Codes such as NE9 are the project's queue numbers. Find each place by its words, because line numbers will move.

**Step 1. Mend the mark on homework minutes.** This is part of NE9. Today a "For school" press sticks to later minutes in a Google Doc. After part A, a claimed game would also read "homework" from its first minute. That fix makes it read "said to be for school". Without it, the count in step 6 is wrong too.

**Step 2. Part A, `rules/src/case.ts`, in `at()`.** Run on a scratch copy: the evening above then costs 0 fun, and "Uses fun time" is unchanged.

```diff
-    if (forSchool && money.trustLeft > 0) return say(null, 'trust'); // whatever the hours are for fun
-    if (staysFree) return say(null);
+    if (staysFree) return say(null); // whatever the hours are for fun, and before the shared minutes
+    if (forSchool && money.trustLeft > 0) return say(null, 'trust');
```

**Step 3. The words for part A.** When `schoolPastTrust` is `stays-free`:
- `parent/src/say.ts`, `trustWords`: `"For school" does not use fun time. "Just finding out" has 30 min a day before it does.` Keep the `uses-fun` half as already agreed.
- `parent/src/sheets/limits.ts`: the choice headed "When they are gone, "For school"" becomes ""For school"", with "Never uses fun time" and "Shares those minutes, then uses fun time". Hide the question about taking minutes: see the side effects below.
- Comments: `trustMinutes` and `schoolPastTrust` in `contract/src/rules.ts`, `Counted.as` in `contract/src/pot.ts`. The child's page already says "Free time for finding out", which becomes true.

**Step 4. Part B, three places.** The third is easy to miss, and **the child sees it too**. This replaces the pieces of an earlier plan (T14.2) that touch the guess. They keep "may be school", so leave those pieces out.

`find/src/look.ts` (run on the scratch copy: 37 rows, 0 with a verdict or doubt, 15 with a helpful fact). Delete `guesses`, import `pointsTo`, drop `says` from the loop's names, then:

```ts
// Facts that help the child, and never a verdict. A doubt would be read as a charge.
const facts = reasons.filter((r) => pointsTo(r.kind) === 'school').map((r) => '. ' + r.text).join('');
add(claim?.button === 'for-school' ? 'said-school' : 'nobody-said', said + facts, here.flatMap((m) => m.sights));
```

`parent/src/sheets/session.ts` (not run). Import `pointsTo`, call `helps(suggestion)` where `suggested(suggestion)` was, and replace that function:

```ts
/** Facts that help the child. Never a verdict, and nothing at all if there are none. */
function helps({ reasons }: Suggestion): Html | false {
  const facts = reasons.filter((r) => pointsTo(r.kind) === 'school');
  return facts.length > 0 && html`<ul class="facts">${facts.map((r) => html`<li>${r.text}</li>`)}</ul>`;
}
```

`parent/src/told.ts`, `drawTold()` (not run): delete `guessWords`, the `guess` line and the last entry in `lines`. Then delete `.guess` in `style.css`, and mend "guess" in `README.md`, `parent/README.md` and `find/README.md`.

**Step 5. Delete the sums nobody sees.** NF26: `judge()` in `find/src/suggest.ts` keeps only `school` and `cannot-tell`. Keep `school`, because `suggestDay()` uses it to choose when to speak about "Just finding out". Leave the contract's list of words alone, so an open older page still reads the reply. Harmless if left undone.

**After steps 2 to 5** run the 0.2 merge's `pack.ts`, or `repeat.ts` beside it will rebuild without them. Part A needs a new extension version, never a reused number. An old laptop with the new server only counts the old way. PROVEN by reading `addUp()` in `server/src/control/used.ts`.

**Step 6. Count for the first fortnight of real 0.2 use.** Counts are deleted with the pictures, after 7 days as set now, so read them **each week**. **A parent runs it, or watches it run, and tells the child first that minutes are being counted (a project ruling, 22 December 2026: only a parent reads a real child's records).** It is read only, on the server's `leftajar.sqlite`, in the folder named by `LEFTAJAR_DATA_DIR`:

```sql
SELECT child_id, date(at/1000,'unixepoch') AS day,
  SUM(CASE WHEN counted_as='trust' THEN seconds ELSE 0 END)/60 AS finding_out,
  SUM(CASE WHEN counted_as='school' AND claim_id IS NOT NULL THEN seconds ELSE 0 END)/60 AS said_school
FROM counted GROUP BY 1, 2;
```

It holds under "Stays free" with steps 1 and 2 in. Not run. Two laptops at once count twice. It cannot split out YouTube, because which page was claimed is sealed: a parent looks at those strips. Write down totals only.

### Side effects of part A, all by reading

- **A false "For school" gains a little.** The child keeps up to 30 more minutes of "Just finding out" that day. The larger question, what "For school" should cost on an unlisted site, is already open. Its answers are listing known games (T19.1) and the night close (T19.2).
- **Minutes can no longer be taken away under "Stays free".** `whatIsWrongWithCorrection()` only takes shared minutes claimed as school, and there will be none. Taking is off by default. A parent who wants it needs "Uses fun time".
- A parent's "School" no longer tops up the half hour for "For school", as nothing was spent. It still gives fun back when the child forgot to press.

## 5. Tests

**These fail today.**
1. `rules/test/evening.test.ts`: one minute at a time from 16:00 on `vikings.example`, adding up `uses`. 30 minutes "For school", then 30 "Just finding out". Expect `{ school: 30, trust: 30, fun: 0 }`. Today `{ school: 0, trust: 30, fun: 30 }`. The same with `uses-fun` stays `{ trust: 30, fun: 30 }`.
2. `find/test/find.test.ts`: for all 44 made-up sessions, no `said-school` or `nobody-said` row matches `/own interest|change part way|may be school|can't tell|No mention|No page from/`. Today 37 do. Also expect 15 rows with a fact, so that an empty page cannot pass.
3. `parent/test/judge.test.ts`: `drawTold()` given each of the four verdicts, for "Juniper" and for "You". No "guess" and no "may". Today three of the four fail.
4. `parent/test/control-browser.ts`: a session with only doubting reasons shows no fact. One with a school reason shows its words and no "This may be".

**At least these must change with it.** `rules/test/`: `worked.test.ts` ("For school uses trust time", "and while fun is stopped", "a teacher's video, claimed": now `school`). `properties.test.ts` ("while For school is free": always `school`).
**The pretend household would hide part A:** `counted()` in `parent/test/control-household.ts` calls every claim on an unlisted site `trust`. Make a "For school" claim `school` there under "Stays free". Then `judge.test.ts` (free minutes 24, topped up to 30; 6 may be taken) and `control-browser.ts` ("24 min now, 30 min after") must use "Uses fun time" rules, or they test something that can no longer happen. Check the planned tests U43 and V74 for the same mistake.
**For part B:** `find.test.ts` ("Leftajar can't tell"). `control-browser.ts` ("This may be school."). With step 5, the two `find.test.ts` checks and the list of unfair answers that expect the dropped verdicts, and `find/scripts/measure.ts`.

**Run, once allowed:** `npm run check`, then `node parent/test/control-browser.ts` and `npm run evening`. Then on the test Chromebook: "For school" for 5 minutes on an unlisted page, press "Finished", then "Just finding out". The strip must still have the full 30 minutes. Today it has 25.

## 6. What a parent must decide

1. **Should homework stop using up the half hour?** *Suggested: yes.* This rests on "For school" staying free (open question A5). The price: minutes can then never be taken for a false "For school".
2. **May every "this may be ..." line go, leaving only facts that help?** *Suggested: yes.* The default decision already drops "own interest". This also drops "may be school".
3. **How does the child's school set work?** Google Classroom can email parents, if the school allows it. Otherwise five typed words a term are enough. DOCUMENTED in the research, not reopened since.
4. **After the fortnight:** is 30 the right number for the child, and is a claimed YouTube video, free one at a time, still acceptable? Nothing here mends YouTube. Only the parents can.

Once a month, away from the laptop, ask the child: **"Was there anything you did not look up because of the pictures?"** One yes matters more than any count. Do not log the answer.

## 7. Cost, privacy and undoing it

- **Running cost: £0.** No new work for the laptop or server, and slightly less after step 5.
- **Privacy: better.** Less is said about the child, and nothing new is kept or sent. Step 6 reads numbers already held. Tell the child about the change to the buttons before it arrives.
- **Undo A:** put the two lines and the words back, as a new version. Minutes already counted stay as they were. **Undo B:** put back three small pieces. Neither changes the database.

## 8. When to stop

- **Stop after step 4** if step 5 breaks any test that is not about the dropped verdicts.
- **If parents say they miss a drift,** add one neutral fact, "New site from 16:39". Never "changed", never a verdict.
- **If a child uses "For school" for games on more than two days in the fortnight,** list the site as Fun and talk. If it goes on, choose "Uses fun time" for that child. Do not add watching.
- **If "Just finding out" runs out on more than one school day in ten,** raise that child's number. No code.

**Never:** a cleverer or hosted guesser, matching pages to the curriculum, a homework score, prizes for the right label, the nightly blind check, a "New this week" list, or `findingOutPastTrust`. That last would make any unlisted game free with one honest-sounding tap.
**Wait:** "Show this to a grown-up". First build the child's button for "someone was horrible". "Opened from Classroom" waits for the answer to question 3.

## 9. What was run, and was not

Two small scripts, before and after, on a scratch copy of `contract`, `rules` and `find`. No test suite, type check, build or browser. The changes in `parent/` and step 1 are unrun. All sessions are invented: nothing here says how often either fault will happen at home.
