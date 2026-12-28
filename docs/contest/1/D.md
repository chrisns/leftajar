# Judging school work by context

23 December 2026. **PROVEN**: run here. **INVENTED**: run here on the 320 made-up sessions in `docs/context/sessions`, so it shows how rules break, not how often. **CODE**: read in `leftajar-next` today. **GUESS**: nobody has checked. This is a design. No product code was changed, and no child or parent has tried it.

## The answer

**The software never says whether anything was school work. It keeps each day as a sum with a sure part and a doubtful part, and asks a parent only when the doubtful part could change whether games are open.** The parent judges, with the context in front of them.

Three kinds of minute, decided by the list alone:

| Kind | What it is | At that moment |
|---|---|---|
| Free | Homework list, search, help | Free, as now |
| Play | Listed fun | Uses fun time at once |
| Unsettled | On no list (where a parent chose `either`), or a fun page where the child presses For school | Uses the free minutes first (today's `trustMinutes`), then counts against fun **for now** |

If a parent chose `just-play` or `ask` for unlisted sites, those stay as they are.

## What happens live

F is today's fun time, A the free minutes (30), W the grace (15, new), T the point at which to ask (15).

- **sure** = F, less play, less unsettled minutes over A. This is what is left if none of the unanswered pages was school.
- **doubt** = the minutes that answers could still give back.
- Games are open while **sure plus the smaller of doubt and W** is above zero.
- An unsettled page is open while free minutes remain, even after games shut. After both are gone, the existing `schoolPastTrust` setting decides: with `stays-free`, For school opens it; with `uses-fun`, it stays shut.
- Listed homework is never touched. Help sites are never counted, as now. Laptop and fun hours, blocked sites and a parent's orders work as now. Outside fun hours an unsettled page needs For school, as today.

## What is provisional, and how it is settled

Only the doubtful minutes are provisional.

- **The card.** It appears on the parent page only when doubt is above zero, sure is T or less, and fun hours last long enough for it to matter. One row per page, biggest effect first, never likeliest first: picture, title, address, minutes, what was open just before, and anything the child wrote. Three buttons: **School**, **Not school**, **Leave it**. No score, no hint, no suggestion.
- **School** removes those minutes from the sum at once, and also frees any free minutes they used. No second "give back" tap.
- **Not school** leaves them counted. If that takes away grace, give the usual warning before shutting (a build item, not part of the sum below).
- **Nobody answers.** Games shut when the grace runs out. Nothing else happens: no verdict is recorded and nothing moves to another day. A later answer can be given back with today's correction button, which a parent presses.
- **The child sees:** "22 minutes left. 14 more depend on a grown-up looking at *Volcano maze*." They can walk across the room and ask. I found no push or email code in `control/src` or `parent/src`, and this adds none.

**Example** (F 60, A 30, W 15). 50 minutes on an unlisted river quiz: 30 free, 20 for now. Sure 40, doubt 20, no card. Then games. At 25 minutes of games, sure is 15 and the card appears. **School**: 35 minutes of games left. **Not school**: 15 left and no grace. **Silence**: 30 more minutes, then shut. If the quiz really was school, silence cost them 5 minutes (doubt minus W).

**W is a parent's dial.** At 0, an unanswered page past the free minutes costs fun at once. Very large, nothing is ever taken until a parent says **Not school** (and unlisted use then has no daily limit). 15 is my GUESS at the middle. Neither end is built in.

## The whole of the logic

One small pure function, so it can be swapped. Today's defaults are not built into anything else.

```ts
// The whole engine. Pure: no clock, storage or browser. One child, one day of play, one entry per minute used.
// free: homework list, search. play: listed as fun. open: on no list, or a fun page the child has said is for school.
export type Minute = { kind: 'free' | 'play' | 'open'; piece: string };
export type Rules = { fun: number; allowance: number; wait: number; ask: number };
/** What a parent has said of a page today. Only a parent can make one. */
export type Answers = ReadonlyMap<string, 'school' | 'leave'>;

export function sums(used: readonly Minute[], said: Answers, r: Rules, toClosing = Infinity) {
  const play = used.filter((m) => m.kind === 'play').length;
  const open = used.filter((m) => m.kind === 'open' && said.get(m.piece) !== 'school').length;   // not called school
  const own = used.filter((m) => m.kind === 'open' && said.get(m.piece) === 'leave').length;     // called not school
  const over = (n: number): number => Math.max(0, n - r.allowance);
  const sure = r.fun - play - over(open);            // left, if nothing unanswered was school
  const doubt = over(open) - over(own);              // what answers could still give back
  const reach = Math.max(0, sure + Math.min(doubt, r.wait));
  return { sure, doubt, reach, opensPlay: reach > 0, opensOpen: open < r.allowance || reach > 0,
    ask: doubt > 0 && sure <= r.ask && toClosing > Math.max(0, sure) };
}

/** The card: biggest effect first, never likeliest first. */
export function card(used: readonly Minute[], said: Answers, r: Rules) {
  const pieces = [...new Set(used.filter((m) => m.kind === 'open' && !said.has(m.piece)).map((m) => m.piece))];
  return pieces.map((piece) => ({ piece, minutes: used.filter((m) => m.piece === piece).length })).sort((a, b) => b.minutes - a.minutes);
}
```

## Evidence

### PROVEN: the sum keeps these promises

Every evening of up to 9 minutes that the gates allow with nobody answering (F 3, A 2, W 2), with every truth and every set of true answers: **18,628 evenings, 1,192,192 checks, no failures.**

- A. If nobody was ever asked, the truth could not have changed whether games were open.
- B. If games are shut and nobody answered, a child who was doing school work has lost at most doubt minus W.
- C. Once every page is answered truly, the figure equals that of a clock that knew all along.
- D. A **School** answer never costs a minute.
- E. With nobody answering, games plus unsettled pages never exceed F + A + W (without the For school door).
- F. While free minutes remain, an unsettled page is never shut.

This is exhaustive for small numbers, not a proof for all numbers. The checker is at the end.

### CODE: two things today's clock does

1. An unlisted page with no button pressed uses fun time at once (`rules/src/case.ts` line 81). With a button, the free minutes go first (lines 77 to 80). So the child's button, which the project has decided does not settle it, decides what is charged.
2. **What a parent's "school" gives back depends on what came first.** PROVEN by running `addUp` from `rules/src/minutes.ts`: 40 minutes under For school, 30 from the free minutes and 10 from fun. A parent says school for the first 30. Fun used stays at 600 seconds; only the free minutes reset (the server does the same, `control/src/used.ts` line 20). The give-back correction only covers fun minutes inside the answered stretch, and there are none. Under the sum above, nothing is charged, because 10 unsettled minutes fit inside 30.

### INVENTED: replay

Listed Google documents, search and blank pages are free. Every other site is unsettled, YouTube included. "Truly unclear" counts as not school. Games are added. The pretend parent is perfect and answers every row, so the answered rows are a best case. "Wrongly" is against a clock that knew which minutes were school and gave the same free half hour (the first row has none, and is judged without one).

**Homework first, then 60 minutes of games wanted, 60 minutes of fun.** Totals in minutes, "two sessions an evening (160 evenings) / four (80 evenings)".

| Rule | Homework shut | Other things wrongly shut | Wrongly let through |
|---|---|---|---|
| Every unsettled minute costs (today, no button) | 1 / 173 | 1600 / 1428 | 0 / 0 |
| 30 free, then fun, no answers | 0 / 21 | 505 / 1344 | 0 / 0 |
| Unsettled never costs | 0 / 0 | 0 / 0 | 306 / 1074 |
| **This, nobody answers** | 0 / 6 | 31 / 502 | 180 / 150 |
| **This, answered 10 minutes after the card** | 0 / 6 | 16 / 43 | 20 / 59 |
| **This, answered 30 minutes after** | 0 / 6 | 1 / 29 | 186 / 203 |
| Same without grace, answered 10 minutes after | 0 / 6 | 16 / 43 | 20 / 59 |
| Same without grace, answered 30 minutes after | 0 / 21 | 474 / 825 | 68 / 442 |

What this says:

- Against today's nearest rule (30 free, then fun), quick answers take "wrongly shut" from 505 / 1344 minutes to 16 / 43, and let 20 / 59 through.
- With nobody answering, the gain comes from the grace and is paid for in extra minutes (180 / 150).
- **The grace matters when parents are slow or absent.** In the table, at 10 minutes it changed nothing. In one tight case (45 minutes of fun, games first, four sessions) it still did a little: homework shut 102 to 92, other wrongly shut 25 to 10, let through 32 to 92.
- A card appears on 76 of 160 evenings, and 71 of 80 longer ones.

**Games first (all 60 used), then homework.** Without the For school door, unsettled homework shuts once the half hour is gone: 185 / 724 minutes. With `stays-free`, none is shut, but a child who presses For school on everything gets 306 / 1074 minutes they should not have. This design does not solve that; it leaves a parent's setting in charge.

## Why not have software judge each page

- From `docs/context/EVIDENCE.md` (other people's work here; the figures are from the same invented sessions): no study was found of telling a primary child's homework from their own interest on screen. Even a perfect judge is wrong on 21.6% of minutes with one answer per evening, against 2.0% with one per page run. An AI judge admitted doubt on only 37% of the unclear minutes.
- The sum needs no judge, no model, no training, no words sent anywhere. There is nothing to be wrong or to argue with. If a judge is ever built, it may add a line of facts to a card row. It still moves no minutes.

## What it costs

No new service, model, permission, money or GPU. Changes, all before 0.2 has users:

- `contract`: counted minutes are marked `play`, `open` or `school` (today `fun` mixes listed games with unlisted pages). `Used` carries play, unsettled not called school, and called not school.
- `rules`: `sums()` replaces the order "button, trust pot, fun pot"; new setting W. "Just finding out" no longer affects any count; keep it, if wanted, as the child's words on the card.
- `control`: add up the three figures. Refuse a same-day give-back, or a minute is returned twice. Let the later-day give-back cover unsettled minutes.
- `parent`: the card. Answers already cover stretches of one laptop's time, so a row sends one answer per stretch.
- Child's page and warnings: show the sure and doubtful figures.

## How to prove it

1. **Before any code, two weeks on paper** from 0.1's pictures. Each evening a parent counts the unlisted minutes, works the sum by hand, and notes: would a card have appeared, were they free to look before games would have shut, and could they settle it in under a minute. **Set the pass mark now:** answered in time on at least half the card evenings. If it fails, drop the card and the grace and settle at the weekly look.
2. **Tests:** statements A to F, a help-site visit that reaches neither sum nor card, two laptops apart, an answer arriving mid-game, a day change at 04:00.
3. **After two real weeks:** count cards, rows per card, minutes to answer, and how often **Not school** was pressed. If parents almost always press School, make unsettled free and delete all this.

## What it gives up

- **It depends on a parent looking that evening.** If nobody does, homework beyond the free half hour stays counted against games. That breaks "real homework never costs fun time" until someone answers, and after that day it can only be put back by hand. Unlisted homework also uses the free minutes until answered.
- **With nobody looking, a child gets up to A + W extra minutes of unlisted anything each day**, and more on two laptops that are offline from each other.
- **Counting an unanswered page against fun is a written rule acting, not a parent deciding.** If "software never takes time away" forbids that, W must be very large, and the daily limit on unlisted use goes.
- **Cards are long.** In the main case the median is 10 pages on a two-session evening and 16 on four (INVENTED, and those sessions change page often). I did not measure how few taps would settle one. This is the likeliest reason for it to fail.
- **No instant "yes, that's school".** Nothing praises or confirms homework.
- **A page used both ways gets one answer** unless the parent opens the row and splits it, which is not designed here.
- **A set video on a fun site** needs the For school press, and after games have used everything it needs the door or a parent.
- The page's title is the child's to choose in their own documents. The picture beside it is what to trust.
- GUESS: that parents will answer, and that children find "14 more depend on a grown-up" fair. Ask them.

## Checker

Save the function above as `sums.ts` and this as `prove.ts`, then run `node prove.ts`.

```ts
import { sums, type Answers, type Minute, type Rules } from './sums.ts';
// Every evening of up to 9 minutes that the gates let happen with nobody answering, every truth, every set of true answers.
const r: Rules = { fun: 3, allowance: 2, wait: 2, ask: 2 };
const kinds: Minute[] = [{ kind: 'play', piece: 'p' }, { kind: 'open', piece: 'a' }, { kind: 'open', piece: 'b' }, { kind: 'open', piece: 'c' }];
const fail: Record<string, number> = {}; let evenings = 0, checks = 0, longest = 0, eg = '';
const bad = (what: string, m: Minute[]) => { fail[what] = (fail[what] ?? 0) + 1; eg ||= what + ': ' + m.map((x) => x.kind + ' ' + x.piece).join(', '); };
const truths = Array.from({ length: 8 }, (_, i) => new Set(['a', 'b', 'c'].filter((_, j) => (i >> j) & 1)));
// a clock that knew the truth, written apart from sums()
function fair(m: Minute[], school: Set<string>): number {
  let fun = r.fun, spare = r.allowance;
  for (const x of m) if (!school.has(x.piece)) { if (x.kind === 'open' && spare > 0) spare--; else fun--; }
  return Math.max(0, fun);
}
function walk(m: Minute[], asked: boolean): void {
  evenings++; longest = Math.max(longest, m.length);
  const quiet = sums(m, new Map(), r); asked ||= quiet.ask;
  if (m.length > r.fun + r.allowance + r.wait) bad('E. more than day + free + credit got through', m);
  if (m.filter((x) => x.kind === 'open').length < r.allowance && !quiet.opensOpen) bad('F. free minutes left, yet shut', m);
  for (const school of truths) {
    const f = fair(m, school);
    if (!asked && quiet.opensPlay !== (f > 0)) bad('A. nobody was asked, yet the truth mattered', m);
    if (!quiet.opensPlay && f > Math.max(0, quiet.doubt - r.wait)) bad('B. shut, and the truthful child lost more than doubt - wait', m);
    for (const said of truths) { checks++;
      const answers: Answers = new Map([...said].map((p) => [p, school.has(p) ? 'school' as const : 'leave' as const]));
      const b = sums(m, answers, r);
      if (said.size === 3 && b.reach !== f) bad('C. all answered truly, and still not the fair figure', m);
      for (const p of said) if (school.has(p)) { const before = new Map(answers); before.delete(p); if (sums(m, before, r).reach > b.reach) bad('D. a School answer cost minutes', m); }
    }
  }
  if (m.length < 9) for (const k of kinds) if (k.kind === 'play' ? quiet.opensPlay : quiet.opensOpen) walk([...m, k], asked);
}
walk([], false);
console.log({ evenings, checks, longest, limit: r.fun + r.allowance + r.wait, fail, eg });
```
