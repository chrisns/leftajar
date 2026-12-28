# Plan: chores and rewards

Written 22 December 2026. Names of children in code are made up.

**PROVEN** = read in our own code. Nothing was run. **DOCUMENTED** = a publisher's page or paper says so, often only its abstract or a summary. **GUESS** = the project's judgement, or a source that nobody here has opened.

## Verdict: never

**Do not build earning.** No points, stars, streaks, levels, job list, photo proof, price list, automatic minutes, saving up, borrowing from tomorrow, or table comparing children.

- **Homework must never buy fun minutes.** This is a rule, not a preference. The product can count minutes on a page, not effort. An open document would earn. It would also turn the pictures into payslips, and give a child a reason to fear them.
- **The rest is not worth code.** A parent can already say thank you and give minutes by hand. Nobody has asked for more.
- Do not say "science proves rewards are harmful". It does not. See "The evidence, fairly".

This is "never" and not "wait" because even the reopening rule below leads to a card on the fridge, not to software.

**Also drop the one patch the research suggested** (a thank-you box on a yes). The box shows only when the child has *asked* for time. A parent who sees a job done and taps "Give 15 min" never meets it. That parent is in a home and can say it aloud.

## Background for a new agent

Leftajar is a replacement for Google Family Link: a Chrome extension, a home server and a parent page, for primary-age children.
- 0.1 is one picture a minute. 0.2 adds limits and "Give 15 min". A child stays on Family Link until 0.2 is proven.
- Each child has a daily amount of fun time. Homework never uses it up. A gift from a parent adds to it for that day only.
- A child may also play Android games. Leftajar does not time those, so its "fun minutes" are Chrome minutes only.

## Smallest useful version: no code

**Now, while a child is on Family Link**
1. A parent notices something done well. They say thank you, and say what for.
2. If they wish, they add Bonus time by hand in Family Link. DOCUMENTED (summary) [1]
3. It is a surprise, not a price. Unexpected rewards did no clear harm in the studies. DOCUMENTED [2]. If it comes every time, it has become a promise.

**Once 0.2 is running and the child has moved**
- The same, but tap **Give 15 min**. The laptop says who gave it. PROVEN
- The minutes end with the day and do not move closing time. Near closing, use the "…" button beside it: that sheet warns if they will not fit, and offers to move closing time.

**Now or later, never give minutes for:** homework, reading, practice, kindness, owning up, or showing a grown-up something worrying. A new book is a fine thank-you for reading.

## What the code already has, and must not grow

Read these before believing anyone who says a feature is missing. Paths are under the 0.2 trial copy. The code was part way through a merge on 22 December, with a second copy of some parts. Check which one is live.

| Where | What it does (PROVEN) | Leave out |
|---|---|---|
| `parent/src/control.ts`, `give-15` | One tap sends `{ kind: 'give', minutes: 15 }` | A reason, or a job name |
| `parent/src/sheets/give.ts` | Other amounts, 5 to 60 minutes | The note box |
| `contract/src/routes.ts`, `orders.ts` | One gift is 1 to 240 minutes. Nothing caps the total | A new kind of order such as "earned" |
| `contract/src/pot.ts`, `pot()` | Fun is the day's plan plus `give` and `correct` orders, less fun used. School minutes are not an input | Any school or job input |
| `rules/src/correct.ts` | A parent may hand back fun that turned out to be schoolwork | Treating this as pay. It is a refund, never more than was used |
| `contract/src/rules.ts`, `funOpens` | A fixed time for each kind of day. Knows nothing about jobs | A "jobs done" switch |

No cap on gifts is fine for a kindness, but not for a price list. Two known faults can give a gift twice: called NP4 and NP12. They matter for ordinary gifts. Fix them there, not here.

## Steps, in order

1. **Now:** nothing to build. Tell the parents the four suggestions under "Parent decisions".
2. **When 0.2 goes live:** show the parents "Give 15 min" and its two limits (ends with the day, does not move closing time).
3. **Then close this topic.** Reopen it only by the rule below.

## Reopening: a card on the fridge, not software

**Only if** the parents ask for earning, on two separate occasions, **and** 0.2 has run for four ordinary school weeks. Changing two things at once would hide which one did what.

The card. These rules are judgement, not findings (GUESS):
1. The daily amount is safe. Jobs never cut it, and a missed job costs nothing.
2. Ordinary jobs are unpaid: own room, own plate, own bag.
3. Only extra, dull, finished jobs that a grown-up can see: wash the car, clear the leaves.
4. Nothing from the "never give minutes for" list above.
5. One price, 15 minutes. At most one a day and three a week for each child.
6. Agreed with the child on a calm day, before the job. Never offered when fun has just run out.
7. The same number of chances for each child, with jobs that fit their age.
8. Once given, never taken back. The child may choose something else instead, such as picking the film.

Three jobs a week is 45 minutes. With made-up settings of 540 minutes a week that is about 8% more.

## What must be proven first, and how

**Before any card stays up:** six weeks on paper, two as normal, two with the card, two as normal. Each day, for each child, write down only:
- ordinary jobs done without a second reminder, out of the same five;
- times they asked "what do I get?" for an ordinary job.

Do not tally minutes. The server's record keeps "pressed, give 15 minutes" and yeses to asks for 90 days (PROVEN, `server/src/clean-up.ts`), so they can be added up at the end, less any marked "took-back". It does not say why they were given: tick the card for that.

**Keep the card only if all three hold:**
- extra jobs were done in both card weeks;
- ordinary jobs in the last two weeks are no lower than in the first two;
- each child, asked away from the laptop, says it was fair.

If it passes, the answer is the card. It is still not a reason to write code. One household cannot prove anything about children in general, only whether it suits that house.

## Tests that would fail today

**None, and that is the honest answer.** Nothing is being changed, so there is no missing behaviour to test. Do not invent a failing test to make this look like work.

The rule "homework never buys fun" already holds by construction. These cover the ground nearby:
- `server/test/control/minutes.test.ts`: "a parent's 'for school' ... moves no fun" and "only a parent's correction moves minutes".
- `rules/test/properties.test.ts`: "homework does not depend on minutes, orders or buttons".

**One optional guard,** for whoever next edits `minutes.test.ts`. It uses that file's own helpers. It should **pass** today. Not run:
```ts
test('an hour of homework buys no fun', async () => {
  const { blue, control } = await ready();
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 60, 'school') });
  const child = await control();
  expect(child.orders).toEqual([]);
  expect(pot(child.rules[0]!, child.day, readable(child.orders.map((o) => o.order)), child.used).funLeft).toBe(60 * 60);
});
```
To show that it can fail: in a scratch copy, make the server add a 15 minute `give` order (`addNew()` in `server/src/control/orders.ts`) when school minutes arrive, and watch it go red.

## Parent decisions

1. **Leave earning out for good, unless the parents ask twice?** Suggested: yes.
2. **Homework and reading never earn minutes, whatever else you choose?** Suggested: yes.
3. **Open fun later on school days, after the usual jobs?** Suggested: only if your house already has a jobs time. It is a clock. Fun opens whether or not the jobs are done, and the same minutes are squeezed nearer to bedtime. If you enforce it with "no fun until it is done", it becomes the deal this plan advises against.
4. **A fridge card?** Suggested: not now.

## The evidence, fairly

- **For interesting tasks,** promised rewards lowered later free choice (effect -0.68). **For dull ones** there was no clear effect (+0.18, range -0.03 to 0.39). So paying for the bins is a family choice, not a known danger. DOCUMENTED [2]
- **Closest trial:** 30 children aged 8 to 12 earned television by moving. They did not measurably want television more, or like activity less. DOCUMENTED (abstract) [3]. Too small to rule out a little harm, and all television was locked first, which this design does not do.
- **"First do A to win B"** made 4 year olds like A less. Interest in B rose, but not by enough to count. DOCUMENTED [4]
- **Reading is mixed.** Tokens lowered it in one study. Cash for books helped some pupils in Dallas. DOCUMENTED (abstracts) [5][6]. We cannot check that a book was read, so do not risk a child who likes reading.
- **A US doctors' page** is open to allowances or stickers for jobs. DOCUMENTED (summary) [7]
- **Not opened by anyone here, so do not quote:** the 2017 Lebanon study (ages 6 to 11), the 1989 helping study, the snack study, and the Internet Matters advice.
- **Not found:** any trial of paying for *chores* in screen minutes. UK guidance on screens for ages 5 to 16 was due in autumn 2026 and was not found on 22 December. If it appears, check it for rewards. It should change this plan only if it speaks to homework or to a fixed daily amount.

## Cost, privacy and undo

- **Running cost:** £0. No service, storage, AI or permission is added.
- **Privacy:** no new data about a child. The card and the counts stay on paper and go in the bin afterwards. Pictures are never used as proof of a job or of homework.
- **Undo:** take the card down. Give anything already promised first. If fun was set to open later, set it back in Limits. A gift tapped by mistake can be taken back that day. There is no code or data to remove.

## When to stop

- **This topic:** stop now. It is finished unless the parents ask twice.
- **The card, at once, if** "what do I get?" comes on two days in one week, or there are arguments about fairness twice in one week, or it is forgotten by week two. Being forgotten is the likeliest result (GUESS), and a good enough answer.
- **Any agent asked to build this:** stop at the first line of code and show the parents this page.

## Sources

Opened during the research on 22 December 2026, not again for this plan.
1. Google, Family Link time limits, no date seen: https://support.google.com/families/answer/7103340?hl=en
2. Deci, Koestner and Ryan, 2001: https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf
3. Goldfield, 2012: https://doi.org/10.1007/s10865-011-9328-6
4. Lepper and others, 1982: https://bingschool.stanford.edu/sites/bingschool/files/1982_lepperetal.pdf
5. Marinak and Gambrell, 2008: https://eric.ed.gov/?id=EJ811774
6. Fryer, 2011: https://doi.org/10.1093/qje/qjr045
7. American Academy of Pediatrics, 9 February 2024: https://www.healthychildren.org/English/family-life/family-dynamics/communication-discipline/Pages/Chores-and-Responsibility.aspx
