# Earning time: for, against, and the simplest fair version

Research for later. Everything here was read on 22 December 2026 unless a date is given.

**PROVEN**: seen in our own code or test notes. **DOCUMENTED**: an official page or published paper says so. **GUESS**: my reading. **(abstract)**: I read only the abstract. **(summary)**: an automatic page summary, not the page word for word. **(search)**: only a search result, so check before relying on it.

Read first and not repeated here: `docs/topics/time-policy.md`, `arch-trust-first.md`, `docs/future/homework-or-interest/research.md`.

## 1. The answer

1. **Do not build earning.** `design-draft.md` (section 11) and `arch-trust-first.md` (section 15) already said no, and `vision.md` records a decision against "reward" language. The evidence does not overturn that. It does change the reason.
2. **The usual reason is weak.** "It makes screens the prize" has little direct proof. In the closest experiment, liking for the *prize* was no different from the comparison group. The *price* was liked less. [1] That is one study of 4 year olds with two drawing games, so it is a hint, not proof.
3. **The better-supported worry is the price.** Promised rewards made interesting tasks less liked across 128 studies. [9] So never pay minutes for homework or reading. I would add kindness and telling the truth, on thinner evidence. [11]
4. **Never let software turn homework minutes into fun minutes.** It would pay for leaving a document open. Section 5.
5. **The simplest fair version already exists.** A parent sees a job done and taps "Give 15 min". It works today in the 0.2 code, needs nothing new, and a named parent decided. PROVEN by reading.
6. **One small thing is worth fixing.** A parent can add words to a "no" but not to a "yes". Patch in section 7.

Cost: £0. No new service, no new permission, no new data about the children.

## 2. The case for earning

This is stronger than most advice pages admit.

| Finding | Who | Read as |
|---|---|---|
| Children had to earn television by moving. Daily activity rose 65%, against 16% in the comparison group. Television fell by about 116 minutes a day | 30 overweight children aged 8 to 12, 8 weeks, 2006 [2] | DOCUMENTED (abstract) |
| Same idea with an exercise bike. About 64 minutes of pedalling a week against 8, and far less television | 10 children, 12 weeks, 2001 [3] | DOCUMENTED (abstract) |
| Same idea, not overweight. Activity up 44% and television down 68 minutes a day over 4 months. A year on, television was still 31 minutes a day lower | 61 children aged 8 to 12, 2012 [4] | DOCUMENTED (summary of abstract) |
| A small object or praise for tasting a *disliked* vegetable did not reduce liking. Eating more of it lasted three months with a reward, but not without | Trial, 2011 [5] | DOCUMENTED (abstract) |
| Of 26 things taught on parenting courses, praise and natural consequences were among the three linked with better results | 154 trials on difficult behaviour, 2019 [6] | DOCUMENTED (abstract) |
| Rewards for *dull* tasks raised later free choice of them | Review of over 100 experiments, 2001 [7] | DOCUMENTED (summary of abstract), disputed below |
| The NHS says rewards can help, are given after the deed, and should name what was done well | Advice for young children [8] | DOCUMENTED (summary) |

**Why the television trials do not settle it for us:**

- They locked **all** television until it was earned. The project has chosen a daily amount that is simply the child's. Copying the trials would mean taking that away first.
- Television fell partly because it was locked. That is what a limit does.
- They counted movement and minutes. The abstracts say nothing about rows, bargaining, or whether children still liked being active.
- They were tiny, and two were about weight.
- `tv-streaming/research.md` has a fourth, with 70 younger children, where a box on each screen held the limit. It also used rewards, so it cannot say which part worked.

## 3. The case against earning

| Finding | Who | Read as |
|---|---|---|
| Children told they could "win a chance" to do drawing B by first doing drawing A chose A less, weeks later. Interest in B did not change | 64 children, average age 4 and a half, 1982 [1] | DOCUMENTED (read in full for this experiment) |
| Promised rewards for doing or finishing an *interesting* task lowered later free choice of it. Objects did more harm to children than to students | 128 studies, 1999 [9] | DOCUMENTED (abstract) |
| Praise did not clearly raise children's later free choice (7 studies, small and uncertain). It did for students | Same team, 2001 [10] | DOCUMENTED (read in part) |
| Toddlers given an object for helping then helped less. Praise did no harm | 20 months old, 2008 [11] | DOCUMENTED (abstract) |
| Children with pocket money did no more housework than children without | 28 Los Angeles families, 2009 [12] | DOCUMENTED (read in part) |
| Parents who use screens to steer behaviour have children with more screen time | Four studies below | DOCUMENTED, but weak |

### The "more screen time" studies are weaker than they sound

- **Wrong ages.** Two cover children under about 5 [13][14]. Two cover ages 12 to 13 [15][16]. I found none for primary age.
- **They mix two things.** Three of the four abstracts lump "reward or punishment" or "to control behaviour" together. The fourth says "control or reward". In the largest, about 39% of parents offered screens as a reward and about 78% took them away as a punishment. The two were scored as one. [15] (summary)
- **Where they were split, taking away looks worse.** In one study of the same US group, "take away" ranked 7th of 14 habits for predicting screen time, and "offer as reward" ranked 12th. [17] (summary) In another, taking away went with slightly more adult-rated games, and rewarding with slightly *fewer* adult-rated films. [18] (abstract)
- **They cannot show cause.** Parents may reach for screens because a child already loves them. The newest study followed children for a year, which is better, but it is still not a trial. [16]
- **The size is modest:** about 0.36 hours a day more for each step on a four-point scale. [15] (summary)
- Extra minutes are also exactly what a reward *is*. Some of the link is arithmetic. GUESS

### Two fair warnings about the experiments

- **Chores are not drawing.** The 1999 and 2001 reviews left out dull tasks on purpose. [10] They cannot tell us what paying for the bins does. The rival review says paying for dull things helps [7]; the first team rejects that review's earlier version as flawed [10]. Treat it as unsettled.
- **The pocket money study is thin.** Only 7 of the 28 families tied the money to chores. It shows that pocket money in general did not buy housework. It hardly tests a clear deal.

## 4. What to take from it

- **Order, not price.** In the 1982 experiment the comparison group were told "we'll start with A", then did B. Same two things, same order, no harm. Only "win a chance" did harm. [1] So "jobs, then fun" as the normal shape of the day looks safer than "do jobs to win fun". GUESS that this carries over to older children and real chores: nothing was held back from the comparison group.
- We can already do this with no code: set the time fun opens to after the usual jobs. PROVEN by reading: `funOpens` in `contract/src/rules.ts`.
- **Chores are worth having, unpaid.** In 9,971 US children, those who rarely did chores at about 5 were a little more likely to rate themselves low at about 8 (odds 1.17 to 1.27 times). [19] (abstract) A small link, not proof of cause.
- **Keep the floor.** The daily amount is never earned and never lost through chores.
- **Taking away is the worse half.** That fits the existing rule that nothing is taken automatically, and `mayTakeMinutes` being off.
- **Bargaining is normal.** In 91 Canadian mothers and children of about 11 and a half who had named screens as a main argument, many parents used screens as a token, and children often felt they had "earned" them. Children also said they had little say in the rules. [20] (summary) So settle any deal *with* the child, on a calm day.

## 5. Why homework must never earn minutes

This is the version every app sells, and the one to refuse.

- **It joins two pots kept apart on purpose.** The project's rule is that homework never uses fun time. It should not make fun time either.
- **It pays for the wrong thing.** We can count minutes on a homework page. We cannot count effort. At a made-up rate of 4 to 1, a document left open for an hour with an occasional key press buys 15 minutes. `screens-homework.md` already warns that children learn to leave one open.
- **It puts a price on a small lie.** "For school" already costs less than "Just finding out" (see `homework-or-interest`, section 4). Earning would widen that gap.
- **It goes against the best-supported finding** in section 3: rewards for doing something interesting.
- **It makes the pictures into payslips.** They exist for safety and for talking. A child who must prove work to be paid has a new reason to fear a bad picture.

Rewarding marks is no better. The results are out of a primary child's control. A large English trial of rewards for older pupils found no overall gain in exam results. [21] (search)

## 6. What others offer

| Product | Earning? | Read as |
|---|---|---|
| Google Family Link | None on its time limits page. "Bonus time" is given by hand [22] | DOCUMENTED (summary) |
| Microsoft Family Safety | None on its limits page. A parent may allow more [23] | DOCUMENTED (summary) |
| Apple Screen Time | None on the page I opened [24] | DOCUMENTED (summary) |
| Amazon Kids "Learn First" | Yes. Entertainment is shut until reading or learning goals are met. Page updated 9 September 2025 [25] | DOCUMENTED (summary) |
| Small phone apps | Yes: chores, sums, photo proof. Mostly iPhone only. About $30 to $50 a year each. No mention of Chromebooks [26] | From one seller's blog. Check before use |
| Family Hub, for a home automation system if a household has one | Yes: chores, stars, minutes through Family Link or Microsoft. Free, GPL-3 [27] | DOCUMENTED (summary). Ideas only, no code |

- The big three have left it out of the pages I read. They do not say why.
- Amazon's version is the closest to "homework first". It shuts the fun until a *time* goal is met, so it has the same open-document fault. GUESS
- I found no independent test of any of these apps. Everything praising them came from people selling them.

**No UK official line yet.** The government announced guidance on screens for ages 5 to 16 on 8 June 2026, due "this autumn". [28] I could not find it published. Look again in January, and check whether it mentions rewards.

## 7. The simplest fair version

### What works now, with nothing built

1. The child does something a parent noticed.
2. The parent says thank you, and says what for.
3. If they wish, they tap **Give 15 min**. The laptop says "Alex gave you 15 more minutes of fun."

PROVEN by reading `parent/src/sheets/give.ts`, `parent/src/cards.ts` and `words.ts` in 0.2. Not run by me. The amounts are 5 to 60 minutes. A child can also use "Ask for more time" and say why.

**A surprise is better than a promise.** Rewards nobody expected did no clear harm. [10] If it comes every time, it is a promise.

**Two limits to know:**

- Gifts end with the day and do not move closing time. A job done ten minutes before fun shuts buys ten minutes, unless the parent also moves closing time. The full give sheet says so and offers that in one tap. The quick "Give 15 min" button does not open it.
- **Nothing caps gifts.** One gift can be up to 240 minutes, and gifts add up. The page asks again only if somebody gave within the last 10 minutes. The 4 hour ceiling is on the rules, before gifts. PROVEN by reading `contract/src/pot.ts`, `rules.ts` and `cards.ts`. That is fine for a kindness. It is not fine for a price list.

### If a parent still wants a deal

Use a card on the fridge, not software. Eight rules:

1. **The daily amount is safe.** No job adds to it by right, and no missed job cuts it.
2. **Ordinary jobs are unpaid.** Own room, own plate, own bag. Everyone in the house has some.
3. **Only extra, dull, finished jobs count:** wash the car, clear the leaves. A grown-up can see it is done.
4. **Never:** homework, reading, practice, kindness to someone else, owning up, or showing a grown-up something worrying.
5. **One price, 15 minutes. At most one a day and three a week for each child.**
6. **Said before the job starts, on a calm day.** Never offered when fun has just run out. That turns every ending into an auction. GUESS
7. **Same number of chances for each child,** with jobs that fit their age. No child should lose out for being smaller.
8. **Once given, never taken back.** Saying no to a job costs nothing.

Let the child pick something else instead: choosing the film, a later story, baking. Then screens are not the only prize.

**What it comes to:** with the made-up settings in `time-policy.md` (60 minutes on school days, 120 at weekends) a week is 540 minutes. Three jobs add 45, or 8%. One a day adds 105, or 19%. Unlimited jobs are no limit at all.

### The one patch: let a yes carry a thank-you

The answer to an ask already has room for a note. The server keeps it, and the child's page and laptop already show it. The "no" sheet fills it in. The give sheet always sends `note: null`. PROVEN by reading.

For whoever owns `leftajar-next/parent/src/sheets/give.ts`. The copy in `trial/parent/` is the same but for one import, so change whichever is live after the merge. **Not run.**

After `let later = false;` add:

```ts
let note = '';
```

In `body`, just before `${well(`, add:

```ts
${given.askId && html`<label class="field"><span>A word with it? You can leave this empty</span><input name="note" value="${note}" maxlength="300" autocomplete="off"></label>`}
```

After the `tap:` line add:

```ts
typed: (_, value) => { note = value; },
```

In `press()`, change `says: 'yes', note: null, minutes: chosen` to:

```ts
says: 'yes', note: note.trim() || null, minutes: chosen
```

- It copies the pattern in `open-site.ts`. No contract change, so older laptops are not affected.
- Tests to add: a yes with words shows them on the child's page; an empty box sends `null`; typing survives a change of minutes; a retry after a lost reply counts once.
- It is reached by **Other** beside the ask. The one-tap yes stays quick and wordless, unless the minutes will not fit before fun shuts.
- `docs/swarm/tune/15b.md` changes how a yes is announced. It keeps a yes that has a note, so the two fit together. Merge that one first.
- It does not cover a gift nobody asked for. For that, say it aloud. Adding a reason to the `give` order would be a contract change, and is not worth it now.

### Do not build

Points, stars, streaks, levels, a job list, photo proof, a price list, automatic minutes, a league table between children, borrowing from tomorrow, or saving minutes up. Each needs rules, tests and arguments, and none has evidence for this age.

## 8. What to measure later

**When:** not before 0.2 has run for four ordinary school weeks. **Trigger:** a parent asks for earning, on two separate occasions. If nobody asks, do nothing.

**How: six weeks, on paper.** Two weeks as normal, two with the fridge card, two as normal again.

| Count each day, for each child | Why |
|---|---|
| Ordinary jobs done without a second reminder, out of the same five | The real worry: do unpaid jobs fade? |
| Times they ask "what do I get?" for an ordinary job | The first sign of a price on everything |
| Extra jobs done | Does the deal do anything? |
| Minutes given | The true size of it |
| Rows about fun ending, or about who got more | The cost to the house |

**Stop at once if** "what do I get?" comes on two days in one week, or the children argue over fairness twice in one week.

**Keep it only if** extra jobs were done in both card weeks, ordinary jobs in the last two weeks are no lower than in the first two, *and* the child, asked away from the laptop, says it was fair. Otherwise bin the card.

So few children over six weeks cannot prove anything about children. It can show whether it suits that home. The likeliest result is that the card is forgotten by week two, which is also an answer. GUESS

**For the patch:** count yeses with words over the first month. If there are none, take the box out.

## 9. Dead ends

- A trial of screen minutes as pay for *chores* or *homework* in primary-age children. None found in several searches.
- A trial showing that using screens as a prize makes children want screens more. None found. The 1982 result points the other way, though for two equal drawing games, not for a favourite one.
- A 1989 study of rewards and helping in 72 school-age children [29]. It is the nearest match to our question. I could find only one line about its purpose, so I give no result.
- Independent reviews of the earning apps, or of families who gave them up.
- Official UK or US advice for or against screens as a reward. The 2026 US doctors' policy refused to open.

## 10. Choices for a parent

1. Leave earning out for good, unless it is asked for later? *Suggested: yes.*
2. Agree that homework and reading never earn minutes? *Suggested: yes, whatever else you choose.*
3. Set the time fun opens to after the usual jobs? *Suggested: try it. It is an order, not a price.*
4. Add the thank-you box to a yes? *Suggested: yes, when 0.2 is next open for changes. It is not urgent.*

## 11. What I could not check

- Most papers were read as abstracts only (marked). In the 1982 paper I read the third experiment; in the 2001 review and the 2009 family study, the parts used here.
- The rival 2001 review [7] is scanned pages. I read a summary of its abstract, not its tables.
- Web pages came through an automatic summary. A feature missing from one page may be on another.
- Internet Matters, a UK charity, is reported to advise against screens as a reward. [30] (search) Its page refused to open.
- I did not check how long gifts are kept on the server, so section 8 counts them on paper.
- Nothing here was run, built or tried with a child.

## Sources

Opened 22 December 2026, unless marked (search).

1. Lepper and others, 1982, experiment 3: https://bingschool.stanford.edu/sites/bingschool/files/1982_lepperetal.pdf
2. Goldfield and others, 2006: https://doi.org/10.1542/peds.2005-3052
3. Faith and others, 2001: https://doi.org/10.1542/peds.107.5.1043
4. Roemmich and others, 2012: https://www.ars.usda.gov/research/publications/publication/?seqNo115=275470
5. Cooke and others, 2011: https://doi.org/10.1177/0956797610394662
6. Leijten and others, 2019: https://doi.org/10.1016/j.jaac.2018.07.900
7. Cameron, Banko and Pierce, 2001: https://pmc.ncbi.nlm.nih.gov/articles/PMC2731358/
8. NHS, dealing with child behaviour problems: https://www.nhs.uk/baby/babys-development/behaviour/dealing-with-child-behaviour-problems/
9. Deci, Koestner and Ryan, 1999: https://doi.org/10.1037/0033-2909.125.6.627
10. Deci, Koestner and Ryan, 2001: https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf
11. Warneken and Tomasello, 2008: https://doi.org/10.1037/a0013860
12. Klein, Graesch and Izquierdo, 2009: https://www.celf.ucla.edu/2010_conference_articles/Klein_et_al_2009.pdf
13. Tang and others, 3 December 2018, 62 children aged 1 and a half to 5: https://doi.org/10.1186/s40608-018-0214-4
14. Arts and others, 6 August 2026, 107 children aged 0 to 4: https://doi.org/10.1186/s12889-026-28901-0
15. Nagata and others, 2025 (online 5 June 2024), 10,048 children aged 12 to 13: https://pmc.ncbi.nlm.nih.gov/articles/PMC11626836/
16. Nagata and others, 2026 (online 10 June 2026), 7,947 children, one year on: https://doi.org/10.1111/apa.70609
17. Parents' limits over time, same US group: https://pmc.ncbi.nlm.nih.gov/articles/PMC13716224
18. Nagata and others, 4 February 2025: https://doi.org/10.1186/s12887-024-05367-w
19. White, DeBoer and Scharf, 2019: https://doi.org/10.1097/DBP.0000000000000637
20. Mothers and children on screen arguments: https://pmc.ncbi.nlm.nih.gov/articles/PMC8125393/
21. Education Endowment Foundation, Increasing Pupil Motivation (search): https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/increasing-pupil-motivation
22. Family Link, time limits: https://support.google.com/families/answer/7103340?hl=en
23. Microsoft, screen time limits: https://support.microsoft.com/en-us/account-billing/set-screen-time-limits-across-devices-a593d725-fc4c-044c-284d-32eab0305ffd
24. Apple, Screen Time: https://support.apple.com/en-gb/108806
25. Amazon, Parent Dashboard: https://www.aboutamazon.co.uk/news/devices/set-parental-controls-using-amazon-parent-dashboard
26. A seller's comparison of earning apps: https://thetaskr.app/blog/best-earn-screen-time-apps
27. Family Hub, a public add-on for a home automation system, not linked.
28. GOV.UK, 8 June 2026: https://www.gov.uk/government/news/newguidance-on-screen-use-for-children-aged-5-16
29. Fabes and others, 1989: https://doi.org/10.1037/0012-1649.25.4.509
30. Internet Matters (search): https://www.internetmatters.org/hub/question/should-i-use-screen-time-as-a-reward/
