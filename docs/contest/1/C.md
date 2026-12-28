# Judging school work by context: live, not settled, settled

23 December 2026. **PROVEN**: I ran or counted it. **DOCUMENTED**: read in our code (paths under `leftajar-next/trial`) or in a named source. **GUESS**: my view. Counts use the invented sessions in `docs/context/`: they compare designs and do not forecast home.

## 1. The answer

1. **Nobody has to prove anything while they work.** A page nobody has settled is free first, from one allowance a day. After that it uses fun time, in plain sight.
2. **The child's answer never moves the clock and never opens a page.** "For school", "Just for me", "Both, or not sure" and silence all cost the same, so no answer is worth faking and forgetting costs nothing.
3. **Context is settled by a parent,** over a stretch of the evening and not a site. What they decide only gives time back.
4. **The child can ask early.** With 10 free minutes left, one tap asks a parent to open that page. Nothing waits on the reply.
5. **The software does not judge.** It puts the facts side by side and says "Can't tell what this was for".
6. **What it can leak has a number.** On a school day with 60 minutes of fun and 45 of allowance, unsettled pages get at most 105 minutes unless a parent adds some (laptops in touch with home). With the first settings ("stays free"), one press of "For school" has no limit.

Plainly: **live, context plays no part.** The live rule is a counter, a middle default between the two the project rejected. It does not care which unlisted site it is or which button was pressed. Context is used by a person, afterwards or when asked. The rule sits in one small function that can be replaced.

## 2. The three states

| State | What is in it | Cost | Who put it there |
|---|---|---|---|
| **Homework** | Google Docs, Slides, Sheets, Forms, Drive, Classroom, the household's homework list, and anything a parent opened as homework for a while | Free at any hour, no question | A parent, or built in |
| **Fun** | Cloudgame and other sites a parent has listed as "Fun" | Fun time from the first minute. No allowance | A parent |
| **Not settled** | Every other page. That includes the old "could be either" kind and the old "fun, but one page may be school" kind (YouTube in the example rules) | The table below | Nobody yet |

Search results stay neutral. Help sites are never shown, counted, asked about or shut. Laptop closing hours, if set, still shut everything they shut today.

### Live: what a page that is not settled costs

The first row that fits wins.

| Now | Page | Uses |
|---|---|---|
| A parent pressed **Stop fun** | Covered | Nothing |
| Outside fun hours (before they open or after they shut), and the child has not tapped "Keep this page" | Covered, with that button if any allowance is left | Nothing |
| Allowance left (in fun hours, or the page was kept) | Open | Allowance |
| Fun is open and fun time is left | Open | **Fun time** |
| Otherwise | Covered, with "Ask a grown-up" | Nothing |

- **"Keep this page" needs no reason.** It covers that one site until the allowance runs out or the day ends at 04:00.
- A cover hides a web page and does not close it (DOCUMENTED, `extension/src/enforce/deliver.ts`), so typed answers should survive (GUESS until test 3).
- Stop beats the allowance because a parent has just pressed it and can be asked. Listed homework stays open. This changes accepted gap G34, so tell a parent.

### What the child sees

One number at a time. No "pending", no "being checked".

| Moment | Words |
|---|---|
| Allowance in use | "Free for now. 31 minutes left today." |
| 10 minutes left | "Needed for school? **Ask a grown-up** to keep it open. You can carry on." |
| 5 minutes left | "In 5 minutes this page starts to use fun time." |
| It ends | "This page uses fun time now. If it was for school, tell us. A grown-up can give it back." |
| Outside fun hours | "Fun is closed. Need to finish something here? **Keep this page** (22 minutes left today)." |
| Everything is used | "This page is covered for today. Nothing is lost. Docs and Classroom still work. **Ask a grown-up.**" |
| Any answer, or a changed one | "Thanks for telling us." |

The question is one small strip, shown when a page starts to use fun time or is kept, once for each site each day, never over work: **What is this for? Any answer is fine.** [For school] [Just for me] [Both, or not sure], then an optional "What were you finding out or making?" Skipping leaves no trace. Never ask about a minute that was not pictured: it may be a help page.

**Asking early** reuses the site question the extension already sends (address, title, the child's words). A parent's yes opens that address as homework for today, on the sheet that exists (DOCUMENTED, `server/src/control/asks.ts`, `parent/src/sheets/open-site.ts`). A no, or nothing, changes nothing. Do not offer it on YouTube: a video's name comes after the "?" and a site rule cannot hold that, so a yes would open every video.

## 3. While it is not settled

Fun minutes spent on such a page are provisional for as long as the stretch is kept (`keptDays`, 1 to 30). The parent's page shows a stretch, not a verdict:

> **Not settled, 16:40 to 17:10.** 12 minutes of fun time used.
> Pictures. Pages: Viking longships; How sails work.
> They said: "for my ship poster". Set and still open: *Viking ship poster, due Friday*.
> Went back to the document *Longship* three times in between.
> Can't tell what this was for.

- **Facts allowed:** what was open, what was made, what a parent wrote down as set, the child's words, going back to one document.
- **Never shown, stored or used:** "not school", "own interest" as the software's view, a percentage, a match score, favourite subjects, how they type, "did not answer", "no homework found", a comparison between weeks.
- **Today's parent sheet breaks this.** It can print "This may be their own interest" from page names (DOCUMENTED, `parent/src/sheets/session.ts`, fed by `find/src/suggest.ts`). Stop printing the leaning.
- **An empty line is left out, not reported.** 67% of school minutes in the invented sessions had no task on record (DOCUMENTED, `research/10.md`). Much real homework is on paper.
- **Only stretches that cost fun time are put forward.** The rest can be looked at, but nothing waits.
- At most one reminder a day, half an hour before fun shuts, and only if something is waiting.

## 4. Settled

| A parent says | Minutes | Child's page |
|---|---|---|
| **School** | Fun time it used comes back. Allowance it used refills (same day) | "12 minutes back. Dad says the ship page was school." |
| **School, and open this for the task until Friday** | The same, and it is homework until then | The same, plus "Open until Friday" |
| **Not school** | Nothing moves | Nothing pops up. The answer is on their page with "Not right? Say so" |
| **Can't tell** | Nothing moves. This is a proper ending | Nothing |
| Nothing at all | Nothing moves | Nothing |

1. **Give back where it can be played:** today if it fits before fun shuts, or else the next day with fun. The server already takes a later day.
2. **A settled "School" is a ratchet.** Changing it later never takes back what was given.
3. If two parents differ, the kinder answer stands (DOCUMENTED, the code does this now).
4. A stretch's ends can be moved, so a mixed hour can be half school.
5. "Not school" is about that stretch only. It makes no rule. Listing a site as Fun is a separate, deliberate step.
6. "May take minutes" stays off and leaves this screen. Switched on, pressing "For school" could cost more than saying nothing.

**When software gets it wrong, nothing happens,** because it never said anything that moved a minute.

## 5. Evidence

### The count

All 320 sessions, one minute at a time, through our real rules code with the change in appendix A: 1,631 school, 1,024 play and 915 own-interest minutes on pages nobody had listed. Cloudgame is listed as Fun, and no school site beyond Google's. 60 minutes of fun on school days. All PROVEN, appendix C.

"Honest" presses the right button every time, which no child does. "New" is the same whatever they press. In "new" they tap Keep whenever offered. A "sitting" is one invented session.

**School minutes that cost fun time, and days it happened**

| | One sitting a day (320 days) | Two (160) | Four (80) |
|---|---|---|---|
| Today, presses nothing | 1,577 in 164 | 1,577 in 119 | 1,524 in 75 |
| Today, honest, or "For school" every time | 0 | 0 | 0 |
| New, 30 minutes | 18 in 5 | 170 in 31 | 715 in 52 |
| **New, 45 minutes** | **0** | **23 in 5** | **371 in 35** |
| New, 45, parent says "School" half way through the day | | 11 in 2 | 153 in 19 |
| New, 45, child asks early, yes after 5 minutes | 0 | 9 in 2 | 67 in 15 |
| New, 45, child asks early, yes after 15 minutes | 0 | 22 in 5 | 177 in 32 |
| New, 60 minutes | 0 | 0 | 149 in 19 |

So asking early helps if a parent answers fast. Answered after 15 minutes of laptop use it does next to nothing with two sittings (22 against 23) and halves the four-sitting figure. With two sittings it put 27 questions on 21 of 160 days. That assumes they ask only about real school pages and every yes is right.

**What gets through, and who has to look (two sittings)**

| | Play free | Own interest free | Days with something to settle |
|---|---|---|---|
| Today, "For school" every time | 1,024 of 1,024, **no limit** | 915 of 915 | 0 of 160, so nothing is put in front of anyone |
| Today, honest | 0 | 804 | 111 |
| New, 30 | 784, at most 30 a day | 750 | 74 |
| **New, 45** | **995, at most 45 a day** | **855** | **17** |

**School minutes covered when the evening is moved after fun has shut (two sittings, of 1,631)**

| Today, presses nothing | Today, "For school" | New 30 | **New 45** | New 60 | New, never taps Keep |
|---|---|---|---|---|---|
| 1,631 | 0 | 179 | **30** | 0 | 1,631 |

**What it shows.** Today is fair only to a child who presses the right button every time. One who forgets, or cannot read it, pays for nearly all homework on unlisted sites. One who learns to say "For school" pays for nothing, ever.

### Other checks (PROVEN unless marked)

| Claim | Result |
|---|---|
| No answer moves the clock, cover, deadline or a warning | 3,672 states of one ordinary page and one video: identical for all three answers. Under today's rule the answer changes the result in all 1,836 kept states compared |
| The most one school day gives an unsettled page | 105 minutes over 300 random runs. Today "For school" from 06:00 to 23:59: 1,079 minutes |
| A parent can settle a page ahead | Today's `open-site` order as school stayed free eight days later with everything spent, then ended by itself. The server takes any later end. The parent sheet offers only 1 hour, today or always, so it needs a date (DOCUMENTED) |
| Nothing changes until switched on | 158 tests in the copy's `rules/test` passed with the change, mine included |
| An answer can take time away today | 20 free minutes used. "School" makes it 0. The same parent changes to "own interest" and it is 20 again, whatever "may take minutes" says (`server/src/control/used.ts`) |
| Give-back can lapse today | The parent page always sends it to today (`parent/src/sheets/session.ts`, DOCUMENTED). It does warn that fun has shut. `whereItLands`, which picks a day, is called by no shipped code |
| Google Drawings | On no list, so set work there costs fun time unless they press "For school" |

**A clash to settle:** NR17 in FIX-QUEUE.md says delete `correct.ts` and `roomForFun`. `parent/src/fun.ts` imports `roomForFun`, so keep that. And use `whereItLands` rather than delete it, after mending its fault about days with no play.

### Why no automatic judge

- **A live clue I tried failed.** Allow "Keep" only if homework was open in the last 10 minutes: with fun shut, it covered 786 of 1,631 school minutes and still let 543 of 1,024 play minutes through (PROVEN). Paper homework and a first look-up have no document open.
- "Fits what was set" was wrong in 10 to 19 of 106 sessions (DOCUMENTED, `research/10.md`).
- **Context does work, once all of it is in.** I rescored the saved blind AI answers on 160 sessions, per minute (PROVEN, appendix D). Site names and times only: they called 424 of 782 own-interest minutes "school". Whole session and the child's words: they found 1,518 of 1,522 school minutes. That is hindsight, on stories written by AI and read by AI, so it flatters. Even then they gave a firm answer for 333 of 524 minutes marked truly unclear.
- One answer for a whole evening is wrong on 21.6% of minutes even with a perfect judge, against 2.0% for one per page run (DOCUMENTED, `research/5.md` via `EVIDENCE.md`). Hence stretches.

### Why equal cost and one-way answers

No study I know of asks primary-age children what a page was for and checks it (DOCUMENTED, `research/11.md`). The nearest:

- Children aged 4 to 8 who had peeked at a toy lied far more under threat of punishment: 86% against 45% with the same appeal to honesty, and 35% with no threat and a promise of pleasing the adult. [BPS Research Digest, 15 January 2015](https://www.bps.org.uk/research-digest/how-get-kids-tell-truth-its-not-all-about-carrot-or-stick), read 23 December 2026 (DOCUMENTED).
- Parents judging their own children aged 8 to 16 were at chance, believed them more than others did, and felt sure. [Evans, Bender and Lee, 2016, abstract](https://doi.org/10.1016/j.jecp.2016.02.011), read 23 December 2026 (DOCUMENTED).

So a doubting screen would be poor at it, and hard on the honest. We remove the reward for a false answer instead of hunting for one (GUESS that this carries over to homework).

## 6. What it costs to build

| Change | Where | Size |
|---|---|---|
| `unsettled()`, the one place to change | `rules/src/case.ts`, `contract/src/seams.ts` | Appendix A. Nothing passes `kept` yet, so behaviour is unchanged until wired in |
| Remember "kept" for a site until 04:00, pass it to `decide` and `warn` | extension | Small |
| Third answer, equal words, new strip | extension, contract | Small. The server must know the new answer before any laptop sends it |
| "Ask a grown-up" on the strip at 10 minutes | extension | Small. Ask, sheet and order exist |
| Ratchet: a minute any parent has called school stays free | `addUp` and the parent page's preview | One condition each |
| Give back on the right day | parent page calls `whereItLands` | Small |
| "Until Friday" | parent sheet, using `open-site` | Small |
| Stop printing the software's leaning | parent sheet | Small |
| Set work: one typed line and a due date | already wanted by the research | Small |
| Drawings on the built-in list | `contract/src/sites.ts` | One entry |

No new kind of time, no model, no outside service, no extra data. `schoolPastTrust` stops being read (keep the field, so older laptops can still read their rules). The allowance is today's `trustMinutes`, raised from 30 to 45.

**Not worth building:** a live homework guesser, extra allowance only "beside homework", a "maybe" balance, automatic refunds, honesty scores.

## 7. How to prove it

**Before a child uses it**
1. Appendix B passes. Add: any order of late, repeated and changed answers never lowers what is left (needs the ratchet).
2. In a browser: an unlisted page with allowance at 0 and fun at 5. The strip, the count and the cover agree on two laptops.
3. Type half an answer on an unlisted page, let it be covered, then open it again. The words are still there.
4. A help page inside a stretch changes no count, no question and no wording.
5. Give back 12 minutes at 17:40, 18:55 and Friday 21:00. All of it can be played.
6. Ask early, say yes on the phone: the page goes free within a minute, without reloading or losing typing.

**At home, two ordinary school weeks,** not in a holiday, the child told first.

| Count for each child | If so |
|---|---|
| School minutes that cost fun time and did not come back by the next evening | Any at all: find out why that day |
| Days when more than 15 minutes of allowance went on what a parent calls plain play | Three or more in a week: list those sites as Fun. Still so a week later: go to 30 |
| Days with something to settle, or an early question | More than three a week: list the school's sites, or raise the allowance |
| "Did it count anything wrong? Did we put it right?" | "No" to the second beats every number above |

These limits are GUESSES.

## 8. What it gives up

1. **Play gets through.** In one sitting nearly all of it, up to 45 minutes, YouTube included unless it is listed as Fun. An allowance is a limit, not a judge. Listing the known games on day one is the real lock.
2. **105 means 105** on a school day (165 at a weekend with 120 of fun). Parents who want 90 should choose 45 of fun or an allowance of 30. Two laptops out of touch with home each count their own.
3. **With no laptop closing time, the 45 can be used at ten at night.** Set one if that matters.
4. **Some real homework is charged first and given back later.** That bends "homework never uses up free time" on long days, and if nobody answers it stays bent. Today's "For school" does not have this fault. A parent must choose: this, or a button with no limit.
5. **Real homework can be covered** when allowance and fun are gone, or after Stop. The way out is a parent, a page opened for the task, or Docs. A child who misses "Keep this page" is stuck sooner.
6. **Play first, homework later is unlucky,** and so is browsing before school: the allowance may be gone. A parent or a listed site mends it.
7. **A set YouTube video cannot be opened on its own** for free. It uses allowance, then fun, then is given back.
8. **It never says "this was play".** Parents who want that verdict must look at the pictures.
9. **No real evidence yet.** Every count is from sessions written by software, and two or four "in a day" are file neighbours, often on one topic.

## 9. For a parent to decide

1. 30, 45 or 60 minutes? I suggest 45: 30 gives you something to settle on 74 of 160 invented days, 45 on 17.
2. May some real homework be charged and then returned, so that no button is unlimited?
3. Should Stop cover pages that are not settled? I suggest yes.
4. Should YouTube share the allowance, or be listed as Fun? I suggest sharing for two weeks, then look.

To the child: "We can see the page. We can't see what it was for. You get 45 minutes a day where it doesn't matter. After that it uses fun time, and if it was for school we give it back."

## Appendix A. The change

To reproduce: `cp -Rc leftajar-next/trial` into a spare folder, point `node_modules/@leftajar/contract` and `rules` at the copy, apply this, add the files in B and C, and run them.

```diff
--- rules/src/case.ts
+++ rules/src/case.ts
@@ -8,12 +8,22 @@
 export type Spends = 'fun' | 'trust' | 'free';
 export type State = { kind: SiteKind; shut: WhyShut | null; spends: Spends; /** Homework, not play: nothing may stop it from inside. */ homework: boolean; pot: Pot };
 export type Stop = { at: number; why: WhyShut };
-type Known = { rules: RulesDraft; url: string; orders: readonly Order[] };
+type Known = { rules: RulesDraft; url: string; orders: readonly Order[]; /** Did they tap to keep this page after fun shut? Not given at all: the old rule, where the answer counts. */ kept?: boolean };
 
 const atHome = (kind: SiteKind): boolean => kind === 'school' || kind === 'neutral';
 /** What a child may say about each kind. */
 export const buttonsFor = (kind: SiteKind): Button[] => (kind === 'either' ? ['for-school', 'finding-out'] : kind === 'play' ? ['for-school'] : []);
 
+/**
+ * What a page nobody has settled costs now. THE ONE PLACE TO CHANGE. What the child answered is not passed in, on purpose.
+ * null: it is covered.
+ */
+export function unsettled(p: { hours: 'open' | 'stopped' | 'fun-closed'; kept: boolean; freeLeft: number; funLeft: number }): Spends | null {
+  if (p.hours === 'stopped' || (p.hours === 'fun-closed' && !p.kept)) return null;
+  if (p.freeLeft > 0) return 'trust';
+  return p.hours === 'open' && p.funLeft > 0 ? 'fun' : null;
+}
+
 /** The button in force, if it means anything on this kind of page. A video needs a claim for that very video. */
 export function buttonOf(kind: SiteKind, claim: Claim | null, at: number): Button | null {
   if (!claim || !buttonsFor(kind).includes(claim.button) || (kind === 'play' && claim.page === null)) return null;
@@ -24,7 +34,7 @@
  * One page under one set of rules, asked about at any moment. at() is the whole of the house rules: read that first.
  * What cannot change with time is worked out once.
  */
-export function openCase({ rules, url, orders }: Known) {
+export function openCase({ rules, url, orders, kept }: Known) {
   const { timeZone } = rules;
   const each = [...new Map(orders.map((o) => [o.id, o])).values()].sort((a, b) => ms(a.at) - ms(b.at));
   const usual = closest<SiteRule>([...builtInSites, ...rules.sites], url);
@@ -74,6 +84,11 @@
     if (hours === 'laptop-closed') return say(hours);
     if (kind === 'ask') return say('ask');
     if (atHome(kind)) return say(null);
+    if (kept !== undefined && buttonsFor(kind).length > 0) {
+      const cost = unsettled({ hours, kept, freeLeft: money.trustLeft, funLeft: money.funLeft });
+      const shut = cost ? null : hours === 'open' ? 'no-time-left' : hours;
+      return { kind, shut, spends: cost ?? 'free', homework: false, pot: money };
+    }
     if (forSchool && money.trustLeft > 0) return say(null, 'trust'); // whatever the hours are for fun
     if (staysFree) return say(null);
     if (hours !== 'open') return say(hours);
--- contract/src/seams.ts
+++ contract/src/seams.ts
@@ -24,6 +24,8 @@
   used: Used | null;
   /** The claim in force on this page, after the laptop has matched the video. */
   claim: Claim | null;
+  /** Present only once homework is settled by context: did the child tap to keep this page after fun shut? */
+  kept?: boolean;
 };
 export type WhyShut = 'closed' | 'ask' | 'fun-closed' | 'no-time-left' | 'stopped' | 'laptop-closed';
 export type Verdict = {
```

## Appendix B. `rules/test/context.test.ts`

`npx vitest run rules/test/context.test.ts --maxWorkers=1`

```ts
import { exampleRules } from '@leftajar/contract/example';
import { Order, type Rules } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { openCase } from '../src/case.ts';
import { decide, warn, whereItLands } from '../src/index.ts';
const rules: Rules = { ...exampleRules.juniper, trustMinutes: 45 };
const page = 'https://vikings.example/ships', video = 'https://www.youtube.com/watch?v=abc', game = 'https://cloudgame.example/play', doc = 'https://docs.google.com/document/d/1/edit';
const D = '2026-12-08', ms = (t: string, d = D) => Date.parse(d + 'T' + t + ':00Z'), iso = (t: number) => new Date(t).toISOString();
const used = (fun: number, free: number, day = D) => ({ day, funSeconds: fun * 60, trustSeconds: free * 60 });
const order = (what: object, id = 'o1') => Order.parse({ id, by: 'Alex', at: '2026-12-08T10:00:00.000Z', what }) as Order;
const claim = (button: 'for-school' | 'finding-out', url: string, t: number) => ({ id: 'c1', button, from: iso(t - 60_000), to: iso(t), pressedAt: iso(t), finishedAt: null, words: null, page: { url, title: '' } }) as any;

test('no answer changes the clock, the cover, the deadline or a warning; today it does', () => {
  const n = { asked: 0, open: 0, differsToday: 0 };
  for (const url of [page, video]) for (let t = ms('06:00'); t < ms('23:00'); t += 10 * 60_000) for (const fun of [0, 30, 60]) for (const free of [0, 44, 45]) for (const kept of [true, false]) {
    const ask = (button: 'for-school' | 'finding-out' | null, k?: boolean) => { const q = { rules, now: iso(t), url, orders: [], used: used(fun, free), claim: button && claim(button, url, t), ...(k === undefined ? {} : { kept: k }) }; return { v: decide(q), w: warn(q, null) }; };
    const all = (['for-school', 'finding-out', null] as const).map((a) => ask(a, kept));
    expect(all[1]).toEqual(all[0]); expect(all[2]).toEqual(all[0]);
    n.asked++; if (all[0]!.v.shut === null) n.open++; else expect(all[0]!.v.buttons).toEqual([]);
    if (kept && JSON.stringify(ask('for-school')) !== JSON.stringify(ask(null))) n.differsToday++;
  }
  console.log(JSON.stringify(n));
});
test('one school day never gives pages nobody settled more than fun plus the allowance', () => {
  let r = 7, most = 0; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647;
  for (const url of [page, video]) {
    const [kept, notKept] = [true, false].map((k) => openCase({ rules, url, orders: [], kept: k }));
    for (let run = 0; run < 150; run++) { let [f, u] = [0, 0]; for (let t = ms('06:00'); t < ms('23:59'); t += 60_000) { if (run && rnd() < 0.5) continue; const s = (run === 0 || rnd() < 0.8 ? kept : notKept)!.at(t, used(f, u), 'for-school'); if (s.shut) continue; s.spends === 'fun' ? f++ : u++; } most = Math.max(most, f + u); }
  }
  expect(most).toBe(105);
  for (const url of [page, video]) { let [today, f, u] = [0, 0, 0]; const old = openCase({ rules: exampleRules.juniper, url, orders: [] }); for (let t = ms('06:00'); t < ms('23:59'); t += 60_000) { const s = old.at(t, used(f, u), 'for-school'); if (s.shut) continue; today++; if (s.spends === 'fun') f++; if (s.spends === 'trust') u++; } console.log('today, For school from 06:00 to 23:59,', url, today, 'minutes'); }
});
test('fun shut: covered until a tap, then the allowance, never fun time', () => {
  const at = (kept: boolean, free: number) => openCase({ rules, url: page, orders: [], kept }).at(ms('19:05'), used(20, free), null);
  expect(at(false, 0).shut).toBe('fun-closed'); expect(at(true, 0)).toMatchObject({ shut: null, spends: 'trust' }); expect(at(true, 45).shut).toBe('fun-closed');
});
test('Stop wins; listed homework stays; a listed game never gets the allowance', () => {
  const stop = order({ kind: 'stop-fun', from: '2026-12-08T17:00:00.000Z', to: '2026-12-08T18:00:00.000Z' });
  expect(openCase({ rules, url: page, orders: [stop], kept: true }).at(ms('17:10'), used(0, 0), 'for-school').shut).toBe('stopped');
  expect(openCase({ rules, url: doc, orders: [stop], kept: false }).at(ms('17:10'), used(60, 45), null).shut).toBe(null);
  expect(openCase({ rules, url: game, orders: [], kept: true }).at(ms('17:10'), used(0, 0), 'for-school').spends).toBe('fun');
});
test('a parent who settles a page keeps it free until the time they gave, with the order that exists today', () => {
  const task = order({ kind: 'open-site', site: { domain: 'vikings.example', path: null }, as: 'school', from: '2026-12-08T10:00:00.000Z', to: '2026-12-18T23:00:00.000Z' });
  const house = openCase({ rules, url: page, orders: [task], kept: false });
  expect(house.at(ms('19:30', '2026-12-16'), used(60, 45, '2026-12-16'), null)).toMatchObject({ shut: null, spends: 'free' });
  expect(house.at(ms('17:30', '2026-12-21'), used(0, 0, '2026-12-21'), null).spends).toBe('trust');
});
test('where 12 minutes back lands, and Google Drawings is on no list', () => {
  for (const t of ['17:40', '18:40', '18:55', '21:00']) console.log('back at', t, JSON.stringify(whereItLands('give-back', 12, { rules: [rules], orders: [], used: used(60, 45), now: D + 'T' + t + ':00.000Z' })));
  expect(decide({ rules, now: D + 'T17:00:00.000Z', url: 'https://docs.google.com/drawings/d/abc/edit', orders: [], used: null, claim: null })).toMatchObject({ site: 'either', uses: 'fun' });
});
```

## Appendix C. The count, `count.ts`, beside `rules/` in the copy

`node count.ts <path to docs/context>`

```ts
// node count.ts <docs/context folder>. One minute at a time through the real rules, with case.ts changed as in A.
import { readFileSync } from 'node:fs';
import { openCase } from './rules/src/case.ts';
import { planFor, type RulesDraft } from '@leftajar/contract';
const read = (kind: string, i: number): any[] => { const x = JSON.parse(readFileSync(process.argv[2] + '/' + kind + '/' + i + '.json', 'utf8')); return Array.isArray(x) ? x : x.sessions; };
const files = Array.from({ length: 40 }, (_, i) => i + 1);
const sessions = files.flatMap((i) => read('sessions', i));
const truth = new Map(files.flatMap((i) => read('truth', i)).map((t) => [t.id, t.stretches]));
const clock = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const labelOf = (s: any, t: number) => { const q = truth.get(s.id).find((q: any) => clock(q.from) <= t && t <= clock(q.to)); return q && (q.label ?? q.truth ?? q.answer); };
const plan = (funMinutes: number, funOpens: string) => ({ funMinutes, funOpens, laptopOpens: null });
const rules = { timeZone: 'Europe/London', unlisted: 'either', sites: [{ domain: 'cloudgame.example', path: null, kind: 'just-play' }],
  calendar: { terms: [], daysOff: [{ name: 'half term', dates: { from: '2027-03-13', to: '2027-03-21' } }], knownUntil: '2027-01-01', chosen: [] },
  days: { school: plan(60, '15:30'), weekend: plan(120, '08:00'), holiday: plan(120, '08:00') },
  nights: { beforeSchool: { funCloses: '19:00', laptopCloses: null }, other: { funCloses: '20:00', laptopCloses: null } },
  trustMinutes: 30, schoolPastTrust: 'stays-free', mayTakeMinutes: false, warnAt: [10, 3] } as unknown as RulesDraft;
const dateOf = (day: string) => { const w = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(day.slice(0, 3).toLowerCase());
  return w < 5 && /holiday|half term|closed for snow/i.test(day) && !/after a/.test(day) ? '2027-03-' + (15 + w) : '2027-01-' + (11 + w); };
const urlOf = (site: unknown) => { const s = String(site ?? '').trim().split(' ')[0]!; if (!/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(s)) return null; // chrome pages, Files, gaps
  return 'https://' + (/^(www\.)?google\.(com|co\.uk)$/.test(s) ? s + '/search' : s.includes('/') ? s : s + '/'); };
const houses = new Map<string, ReturnType<typeof openCase>>();
const houseOf = (url: string, free: number, kept?: boolean) => { const key = free + '/' + kept + url; return houses.get(key) ?? houses.set(key, openCase({ rules: { ...rules, trustMinutes: free }, url, orders: [], kept })).get(key)!; };

/**
 * today: the rule as it is, with a child who presses like that. No today: the new rule, whatever they press.
 * keep: do they tap Keep after fun shuts? 'beside-homework': only within 10 minutes of a listed page (the clue that failed).
 * askAt, wait: with askAt free minutes or fewer left they ask about a page that is for school, once for each site and day. A parent
 * answers after that many more minutes of laptop use, always rightly. From then on that site is free that day. Nothing earlier is given back.
 */
type Way = { today?: 'honest' | 'silent' | 'always'; free: number; parentHalfWay?: boolean; keep?: boolean | 'beside-homework'; askAt?: number; wait?: number };
function count(way: Way, perDay: number, from: 'as written' | 'fun spent' | 'fun shut') {
  const n = { schoolCharged: 0, chargedDays: 0, schoolShut: 0, shutDays: 0, playFree: 0, ownFree: 0, daysToAsk: 0, asks: 0, askDays: 0, playAfterYes: 0, days: 0 };
  for (let i = 0; i < sessions.length; i += perDay) {
    let used = { day: '', funSeconds: 0, trustSeconds: 0 }, charged = 0, shut = 0, ask = false, tick = 0, listed = -99; const back = { fun: 0, trust: 0 }, asked = new Map<string, number>();
    sessions.slice(i, i + perDay).forEach((s, k) => {
      const day = dateOf(s.day), start = clock(s.minutes[0].time);
      if (way.parentHalfWay && k === perDay / 2) used = { ...used, funSeconds: used.funSeconds - back.fun * 60, trustSeconds: used.trustSeconds - back.trust * 60 };
      used.day = day;
      if (from === 'fun spent') used.funSeconds = planFor(rules, day).funMinutes * 60;
      for (const m of s.minutes) {
        tick++;
        const url = urlOf(m.site), label = labelOf(s, clock(m.time)); if (!url || !label) continue;
        const at = Date.parse(day + 'T00:00:00Z') + (from === 'fun shut' ? clock('20:05') + clock(m.time) - start : clock(m.time)) * 60_000;
        const kept = way.today ? undefined : way.keep === 'beside-homework' ? tick - listed <= 10 : way.keep ?? true;
        const house = houseOf(url, way.free, kept), kind = house.kindAt(at); if (kind === 'school') listed = tick; if (kind !== 'either') continue;
        const says = way.today === 'always' || (way.today === 'honest' && label === 'school') ? 'for-school' : way.today === 'honest' && label !== 'play' ? 'finding-out' : null;
        const state = house.at(at, used, says), school = label === 'school';
        if (way.askAt !== undefined && school && !asked.has(url) && state.pot.trustLeft <= way.askAt * 60) { asked.set(url, tick); n.asks++; }
        if (tick - (asked.get(url) ?? Infinity) >= (way.wait ?? 0)) { if (label === 'play') { n.playFree++; n.playAfterYes++; } if (label === 'own interest') n.ownFree++; continue; }
        if (state.shut) { if (school) shut++; continue; }
        if (state.spends === 'fun') { used.funSeconds += 60; ask = true; if (school) { charged++; if (k < perDay / 2) back.fun++; } }
        else { if (state.spends === 'trust') { used.trustSeconds += 60; if (school && k < perDay / 2) back.trust++; } if (label === 'play') n.playFree++; if (label === 'own interest') n.ownFree++; }
      }
    });
    n.days++; n.schoolCharged += charged; n.schoolShut += shut; if (charged) n.chargedDays++; if (shut) n.shutDays++; if (ask) n.daysToAsk++; if (asked.size) n.askDays++;
  }
  return n;
}
for (const [perDay, from] of [[1, 'as written'], [2, 'as written'], [4, 'as written'], [2, 'fun spent'], [2, 'fun shut']] as const) {
  console.log('== sittings in a day: ' + perDay + ', ' + from);
  for (const today of ['honest', 'silent', 'always'] as const) console.log('today, ' + today, JSON.stringify(count({ today, free: 30 }, perDay, from)));
  for (const free of [15, 30, 45, 60]) console.log('new ' + free, JSON.stringify(count({ free }, perDay, from)));
  for (const free of [30, 45]) for (const wait of [5, 15]) console.log('new ' + free + ', asks with 10 left, answered after ' + wait, JSON.stringify(count({ free, askAt: 10, wait }, perDay, from)));
  if (perDay > 1) console.log('new 45, parent says School half way', JSON.stringify(count({ free: 45, parentHalfWay: true }, perDay, from)));
  if (from === 'fun shut') for (const keep of [false, 'beside-homework'] as const) console.log('new 45, keep ' + keep, JSON.stringify(count({ free: 45, keep }, perDay, from)));
}
```

## Appendix D. Rescoring the blind answers, `score.mjs`

```js
import { readFileSync, existsSync } from 'node:fs';
const C='docs/context';
const read=(p)=>JSON.parse(readFileSync(C+'/'+p,'utf8'));
const arr=(x)=>Array.isArray(x)?x:x.sessions;
const clock=(t)=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const sessions=[],truth=new Map();
for(let i=1;i<=40;i++){sessions.push(...arr(read('sessions/'+i+'.json')));for(const t of arr(read('truth/'+i+'.json')))truth.set(t.id,t.stretches);}
const lab=(st,t,key)=>{const q=st.find(q=>clock(q.from)<=t&&t<=clock(q.to));return q&&(q[key]??q.label??q.truth??q.answer);};
const kinds=new Set();for(const st of truth.values())for(const q of st)kinds.add(q.label??q.truth??q.answer);
console.log('labels',[...kinds]);
for(const set of ['site','all']){
  const by={};let covered=new Set(),siteRows=0,siteOk=0,files=0;
  for(let i=2;i<=40;i+=2){
    const p='results/blind-'+set+'-'+i+'.json';if(!existsSync(C+'/'+p))continue;files++;
    const f=read(p),ses=arr(read('sessions/'+i+'.json'));
    const items=(f.answers||f.stretches||f.judged).flatMap(a=>a.stretches?a.stretches.map(x=>({...x,session:a.session})):[a]);
    for(const a of items){
      const key=a.session??a.id, norm=(x)=>String(x).split('-').map(Number).join('-');
      const s=typeof key==='number'?ses[key]:ses.find(x=>norm(x.id)===norm(key));
      if(!s){console.log('no session',p,key);continue;}
      covered.add(s.id);
      for(const m of s.minutes){const t=clock(m.time);if(t<clock(a.from)||t>clock(a.to))continue;
        if(a.site){siteRows++;if(String(m.site).split(' ')[0]===String(a.site).split(' ')[0])siteOk++;}
        const l=lab(truth.get(s.id),t);if(!l)continue;const v=String(a.verdict??a.answer??a.judgement).replace("-"," ");
        (by[l]??={});by[l][v]=(by[l][v]??0)+1;}
    }
  }
  console.log(set,'files',files,'sessions',covered.size,'site match',siteOk,'/',siteRows,JSON.stringify(by));
}
```

## Appendix E. The changed-answer behaviour, `takes.ts`

```ts

import { addUp } from './server/src/control/used.ts';
const at=(m:number)=>new Date(Date.parse('2026-12-08T17:00:00Z')+m*60000).toISOString();
const counted=Array.from({length:20},(_,m)=>({deviceId:'d',at:at(m),as:'trust',seconds:60,claimId:null}));
const say=(says:string,t:string)=>({id:says,childId:'c',deviceId:'d',from:at(0),to:at(20),says,by:'Alex',at:t});
console.log('free used, nobody answered',addUp(counted as any,[]).trustSeconds/60);
console.log('Alex says School',addUp(counted as any,[say('school',at(30))] as any).trustSeconds/60);
console.log('Alex changes to own interest',addUp(counted as any,[say('school',at(30)),say('own-interest',at(40))] as any).trustSeconds/60);
```
