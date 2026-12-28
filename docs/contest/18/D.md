# Term time, weekends, holidays, bedtimes

22 and 23 December 2026. **PROVEN** = I ran it, and it says how. **DOCUMENTED** = the owner's page or our own code says so. **GUESS** = judgement.

## The answer

**Nobody has to type the school year. Monday to Friday is a school day until somebody at home says it is not.**

1. When a page is shut only because we think it is a school day, the shut page has a button: **"There is no school today"** (or "tomorrow").
2. A parent sees "Ada asks for no school on Thursday 21 January. Back at school:" and a row of days. **One tap on a day is the whole answer.**
3. The laptop hears it at its next check-in, tonight's closing time included. It ends by itself on the day tapped, with or without a connection.
4. Weekends need nothing. Bedtime is two clock times for each child.

The person who loses from a missing holiday is the child, and the child is looking at the shut page when it happens. So the child notices and a parent decides. Software never changes a day by itself.

Upkeep for each child in the seven real school years below: **6 or 7 breaks, so about that many taps**, with a date typed for the summer, plus one tap for each training day that stands on its own or moves. Nothing to set up or renew.

## Exact behaviour

### What kind of day is it?

| Order | Test | Result |
|---|---|---|
| 1 | Saturday or Sunday | Weekend |
| 2 | Inside a listed break | Day off |
| 3 | Anything else, for ever | School day |

Days turn at 04:00 at home, as now. Tonight's closing time looks at tomorrow, as now: Sunday is a school night, Friday is not, and the last night of a break closes early.

### Closing times

Starting numbers, for a parent to change. Fun is what the code offers now. Homework never shuts in the code now; 20:00 and 20:30 are the proposal in `swarm/tune/19b.md` and need a parent's yes.

| | Fun shuts | Homework shuts |
|---|---|---|
| Night before a school day | 19:00 | 20:00 |
| Any other night | 20:00 | 20:30 |

- One late night: "Fun until". One early night: "Stop fun". Both exist already.
- A holiday night is the same as a Friday night. No third bedtime.
- Help sites never shut.
- The clock change needs nothing: times are UK wall-clock times.

### When the child sees the button

**One rule: show it only if that day being off would open this very page now.** The laptop asks its own rules twice, once as things are and once with the day off. It is on both kinds of shut page: the cover over an open page, and our "not open" page.

| Moment (starting numbers, a game unless said) | Button |
|---|---|
| Thursday 09:05, snow day | "There is no school today" |
| Thursday 19:05, fun shut early for Friday | "There is no school tomorrow" |
| Sunday 19:05, or homework at 20:10 | "There is no school tomorrow" |
| Thursday 17:00, the 60 minutes are used | "There is no school today", as a day off has 120 |
| Thursday 17:00, 120 minutes used | None. It would not help |
| Thursday 20:05 | None. Too late whatever tomorrow is |
| A parent pressed "Stop fun", or the site is on the shut list | None |
| That day is asked about and nobody has answered | None for that day. Tomorrow can still be asked about |
| A parent said no | None for the rest of that day. A no last night does not stop a snow-day ask this morning |

All PROVEN by running the real rules (`rules/test/no-school.test.ts` and `extension/test/enforce/no-school.test.ts`). One of those checks looks at every quarter of an hour for two weeks: wherever the button is offered, the page is shut as things are and open with that day off.

**How often is it there?** PROVEN, an ordinary school week, an unlisted game, counted every 5 minutes:

| Fun already used | Before school, 07:00 to 08:30, shut minutes with a button | 15:30 to 20:30, shut minutes with a button |
|---|---|---|
| None | 150 of 450 | 240 of 390 |
| 60 minutes | 150 of 450 | 1,110 of 1,500 |
| 120 minutes | none | none |

So on any school day a child who has used their hour will see it. That is the price of catching an unlisted holiday, and a "no" ends it for the day.

### What the parent sees

> **Ada** asks for **no school on Thursday 21 January**
> Back at school: `Fri 22` `Mon 25` `Tue 26` `Mon 1` `Tue 2` `Mon 8` `Tue 9` `Another day` · `No`

The question is "back at school on", not "last day off", because the return date decides the last late night.

- First answer wins, and the other parent is told. This is how all asks work already.
- Silence is not a no. The day stays a school day.
- There is no phone message. The child's page says "Go and ask them", and a parent opens the parent page.

**Designed, not yet built:**

- "Another day" opens a date box. **The summer needs it.** In my patch the button does nothing.
- A row on the child's card, so a parent can act unasked: "No school from [day], back at school on [day]", and during a break "No school until Monday 22 February · Change".
- "Rowan too", after answering one child, never ticked beforehand.
- Hiding a question once its day is over.

### Changing the end

| What happens | What to do | Effect |
|---|---|---|
| The next Monday turns out to be a training day | The child meets "shut early" on Sunday at 19:00 and presses. Tap Tuesday | Joined on to the same break. Tonight opens again |
| Back sooner than thought | Change, tap the day | Starts then. **Tonight stays as the child was told** |
| Tapped by mistake | Change, tap today | At once |
| Training day moved | Nothing. The old date was never typed | |
| Snow day | The child presses | Today only. Tomorrow is school again by itself |
| Ill at home | Parent's choice | |

The server calls behind "Change" are built and tested. Its button is not; until it is, the limits sheet can remove a break.

### Safety limits

- A break over 75 days is refused as a slip of the year. The longest summer in my sample is 55 days, to the end of August.
- Breaks that touch, weekends aside, become one entry. Entries over 60 days old are dropped when a new one is added. PROVEN: 1,000 breaks over 38 years left fewer than 8 entries.
- Sending the same answer twice changes nothing.

## Evidence

### Seven real school years

The 2026-27 dates of six schools and one council, from their own pages, read again on 23 December and typed in. Then every day from 5 September 2026 to 31 August 2027 run through our own `planFor` with 60 minutes to 19:00 and 120 to 20:00. PROVEN by running. An earlier report picked the schools from search results, so they are not a fair sample of England.

| | Result |
|---|---|
| Breaks in the year | 7 in six calendars, 8 in one |
| Weekdays with no school | 65 to 70 for four state schools and the council set, 86 and 93 for two independent ones |
| **Nobody ever says anything** | Each of those days gives 60 minutes too little and one early night. Never too much |
| Every break answered **a day late** | 7 or 8 days a year wrong. Never too much |
| A typed list with **one entry forgotten** | 1 to 18 days wrong. Leaving out summer, worst is Easter |
| Every break ended one day too **late** | 13 to 15 days or evenings too loose in the year |
| Return day is one of the buttons | **41 of 43** breaks, summer left out. The other two are Wednesday returns at one school |

So forgetting is safe (too little fun) and is felt at once by somebody with a button to press.

### Why not copy the term dates from the school's page?

The plain reading can be wrong. One primary school's page gives the first and last days of its terms, then says in separate lines that children are not at school on four of those very days. DOCUMENTED. Typing the term lines alone gets four days wrong, and nothing says so. Schools also move training days after publishing (`docs/future/calendar-and-routines/research.md`, section 4).

### What we have now

On a snow morning the only thing a child can ask for is "15 more minutes". PROVEN: a yes is accepted, the laptop gets the gift, and the game stays shut, because the hours have not changed. A parent can add the day in the limits sheet and save it for today, but nothing prompts that and the child cannot say it. "Fun until" is to move only the end (decided), so it will not open a morning.

### The code

The patch, not published, is **152 lines added and 29 removed** outside tests, plus the tests and the three small scripts behind the sums here (`year.ts`, `share.ts`, `gap.ts`). It applies cleanly to `leftajar-next/trial` (dry run, 23 December). It uses the asks 0.2 already has, so sending, waiting, "first answer wins" and clean-up are old code.

PROVEN by running, with the real server on a real port, a real database and the real rules:

- Snow day: shut at 09:05, child asks, parent taps Friday, a laptop holding its check-in open hears at once, the game is allowed, with 120 minutes, Friday is a school day again.
- The evening before; a training day tacked on to half term; limits already waiting for tomorrow are kept.
- "Back at school tomorrow" leaves tonight alone; "today" is at once.
- Same answer twice, second parent, a "no", a yes with no day, a day that is over, a year's slip.
- 400 random histories of 10 steps agree with a plain set of days.

**The last run,** PROVEN 23 December:

- The 18 new tests pass (server 12, rules 2, extension 4). They include both kinds of shut page through the real server: "not open" on a snow morning, and the cover at 19:00.
- The type check is clean for every package.
- With the change in, the contract, rules, server control, extension enforcement and parent tests ran: 403 of 404 in 29 files. The failure was a wrong assumption in my own test (it looked for a cover where the laptop shows "not open"). That test is rewritten and passes. The other suites were not run.

**A fault in my first version, mended.** It could throw away limits waiting for tomorrow: once today's rules were written again, waiting ones that needed no change were left underneath. Two tests fail on that code ("20:00" where "21:00" was saved) and pass now.

**Not proven:** nobody has seen these buttons drawn, in a browser or on a Chromebook. No child has used it. The browser tests were not run.

## What to build, in order

1. **NP1 first,** by its better fix: delete `terms`, `knownUntil` and `chosen`. The day rule is then the three lines above. Only safe before the first real save.
2. **The rule for the button:**

```ts
export function noSchoolWouldOpen(question: Question): string | null {
  const { rules, now } = question;
  if (!rules || decide(question).shut === null) return null;
  const today = playDay(now, rules.timeZone);
  return schoolDaysToDoubt(rules.calendar, today).filter((day) => day <= addDays(today, 1))
    .find((day) => decide({ ...question, rules: { ...rules, calendar: withDaysOff(rules.calendar, day, addDays(day, 1)) } }).shut === null) ?? null;
}
```

3. **A third kind of ask,** `{ kind: 'no-school', day }`, answered with `backOn`. The server writes today's rules, and any waiting ones, in one transaction. **Both must be written** once the first is, even if the second already says the same, or the newer today row buries the waiting limits.
4. **Two parent calls:** `noSchool { childId, from, backOn }` and `backAtSchool { childId, on }`. For a later `on`, the change starts tomorrow, which keeps tonight as promised.
5. The date box, then the card row, then "Rowan too".
6. **Then** take the "Days with no school" boxes out of the limits sheet. Not before 5.

All of it belongs in one 0.2 release, so no server meets a kind of ask it cannot read. It touches `contract`, `rules`, `server`, `extension` and `parent`: give it to one builder.

## What it costs

- **Money:** £0. No feed, key, account, timer or outside request.
- **Setting up:** nothing.
- **Each year:** 7 or 8 answers for each child, and a look at the closing times each September.
- **Privacy:** no school name, no term dates, nothing fetched. The day off is in the sealed rules; the record says only "the calendar".
- **The child:** one press where the trouble is, worded as a fact, not a plea, and then telling a parent.

## How to prove it

**In code:** the tests above, then a browser test for each of: button at 09:05 and 19:05, gone at 20:05, gone after a "no", one tap on the parent page, the date box.

**On a test laptop with a pretend child,** two passes in a row for each:

1. A weekday at 08:30. Open a game, press, tap tomorrow on a phone. Pass: "Open it" opens the game within two minutes, and next morning it is shut until 15:30 with nobody touching anything.
2. A game open at 19:05 before a school day. Press, tap a day. Pass: open again within two minutes, shut at 20:00.
3. As 1, then Wi-Fi off overnight. Pass: the day off still ends.
4. After "Stop fun". Pass: no button.

**In real life:** the next half term. Pass: by Monday morning every child has the right hours and no parent opened the limits sheet.

**Stop and think again if,** by the end of the summer term, a child twice spent a whole day of a break on school hours without asking, or asked falsely more than once a week for a month.

## What it gives up

- **Before 08:00 there is no button,** because a day off does not open until 08:00. PROVEN: none at 07:30, one at 08:05. A parent who leaves at 07:45 is not asked. Showing it when the day off would open the page at 08:00 would mend this; not built.
- **One evening case has none.** An unlisted first day of half term, 19:05, the 60 minutes used: PROVEN, no button, as neither "today off" nor "tomorrow off" opens the page alone. With 59 used there is one. It returns after 08:00 next morning.
- **Away from home, the question cannot arrive.** The server is at home. A family that leaves on Friday with nothing said gets school hours that week. Setting it before leaving needs the card row, or the limits sheet.
- **A quiet child loses** an hour a day. Unfair, not unsafe.
- **A break that ends too late is reported by nobody.** The child gains. The card line, when built, is the only guard.
- **A wrong tap** can give three weeks off. Until "Change" is built it is undone in the limits sheet.
- **A parent who likes typing the year once** is bothered less by a list than by seven asks.
- **No Saturday school,** no half days, no different Tuesday for a club. "Fun until" and "Give" cover those by hand.

## Not worth doing

| Idea | Why not |
|---|---|
| Council or school calendar feeds, or reading school letters | More to go wrong than seven taps, and silent when wrong |
| Bank holidays built in | In these calendars only 3 May 2027 falls in term. One tap |
| Guessing a holiday from use at 10:00 | The child is there and can say so |
| Opening the page on the child's word until a parent answers | A free pass every evening |
| Bedtimes that change by month | Two times are enough |

## Questions for a parent

1. The four closing times, for each child?
2. Is "back sooner leaves tonight alone" right? I think so: a promise for tonight is kept.
3. Is an ill child on a school day? Suggested: yes, and decide each time.

## Code read

Our own code read: `contract/src/rules.ts`, `asks.ts`; `rules/src/decide.ts`; `server/src/control/rules.ts`, `asks.ts`; `extension/src/enforce/`; `parent/src/cards.ts`, `control.ts`, `saving.ts`, `sheets/limits.ts`, all under `leftajar-next/trial/`.
