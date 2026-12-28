# Two parents who disagree

## The answer in short

Do not decide which parent wins. Decide which way things may move, and when.

1. Today's limits can only get kinder to the child. Anything tighter starts at 04:00.
2. One exception, so a bad page can be dealt with: a named site or document can be shut at once, and opened again at once, by either parent.
3. For tonight, "tighter" is a named order (Stop fun, as now). It ends by itself at 04:00.
4. Tomorrow's limits: the last save of each line wins, and the parent page says what it will be, who chose it, and what the other chose.
5. What one parent gave (minutes, a later "fun until", an opened site), only that parent can take back.
6. No minutes are taken for time the other parent called school work.

No vote, no approval, no "main" parent, no settling screen, no new table, no database migration, no extension release.

## Exact behaviour

"Today" is the day of play, 04:00 to 04:00.

| What happens | Result |
|---|---|
| A parent saves limits "from today" that are kinder, or the same | In force at once |
| Anything in that save is tighter than what is held now | The whole save is refused. The page says "Home would not do this: Tighter limits start tomorrow. For tonight, stop fun, or shut the site" |
| The save shuts a named site or one document | Allowed from today |
| The other parent opens it again | Allowed at once (it is kinder) |
| No limits were in force when the day began (first set-up) | Anything may be saved from today |
| A "from today" save while other limits wait for tomorrow | Both are written. A line the waiting limits had not changed follows today's. A line they had changed stays as they had it |
| "Always", said to a child who asked | As before, but it too cannot tighten today (DOCUMENTED, no test of its own) |
| Saves "from tomorrow" | As before: built on the newest version, or refused as changed meanwhile |
| Give, a later "fun until", opening a site | Only the parent who did it can take it back |
| Stop fun | Either parent can take it back, as now |
| "Fun until" earlier than the other parent's later one | Refused, with their name and time |
| Two answers to "was it homework?" | Both stay, as now |
| Take minutes while another parent's latest answer for that time says school | Refused: "Sam said this was school work, so no minutes are taken for it" |
| Parent page, each child's card | "Changed for today" and "Changed for tomorrow", one sentence a line |

Tests exercise these rows (see Evidence), except "Always" and the take back of a "fun until" or an opened site, which are DOCUMENTED (read in `rules.ts` and `orders.ts`).

What "tighter" means, one line at a time:

- Minutes (fun, free button minutes): fewer.
- Opening times: later. Closing times: earlier. A new closing time where there was none.
- A site: less free, in the order shut, ask first, always fun, fun at times school, could be either, homework or neither. The kind is asked of the same "closest rule wins" function the laptop uses, built-in sites included.
- Sites on no list: the same order.
- "School work after the free minutes": free to uses fun. "Taking minutes": never to allowed.
- The calendar: today's plan is compared part by part (minutes, opens, closes, homework opens, homework closes). More minutes do not pay for an earlier end.
- Warnings are not compared.

A sentence on the card reads like this: "Fun on school days: 45 min, was 1 h (Sam). Alex chose 15 min." If Sam puts it back before the day starts: "Fun on school days: stays 1 h (Sam). Alex chose 15 min." The wish that lost stays readable.

## Other rules I turned down

These are arguments, not measurements (GUESS).

- Last save wins (today's code): the child's limits move with whoever tapped last.
- Stricter wins: either parent can cut the other's evening short for good, and undoing it needs both.
- Both must agree: with one parent at work, nothing can be done, including a snow day.
- A main parent: one parent's wish silently counts for less.

With the rule here, neither parent can cut today's limits from the settings, by accident or in a quarrel. Each keeps a fast brake (Stop fun, shut the site) that carries their name.

## Evidence

Marks: PROVEN means I ran it here on 23 December 2026. DOCUMENTED means I read it in the source. GUESS means judgement. The code is a copy of `leftajar-next/trial` with the patch at the end. Everything ran with one worker.

### What today's code does (leftajar-next/trial, unchanged)

Run of the four scripts in Listing 2. PROVEN:

```text
EVENING fun minutes for today, a minute apart: 60 15 60 15 60 15 60 15 60
TAKEBACK child orders [] names Sam: false | parent sees orders [] takenBack [{... "by":"Sam" ...}]
CROSSED gifts left: 0
CUTOFF held: 3/2026-12-08/60/Alex
```

1. Two parents saving "from today" in turn move the child's limit for today every time, 60 to 15 and back.
2. Either parent can take back the other's gift. The laptop's next order list is empty and names nobody. The parent page does show who took it back until the laptop has heard.
3. If each takes back the other's gift, the child has none.
4. One "from today" save drops the limits the other parent had waiting for tomorrow (60 held, Sam's 45 gone). The page's two-save route avoids this unless the second save fails, which is already known (FIX-QUEUE NP6).

### With the patch

Last run, on exactly the patch below: type checks pass for contract, server and parent; 12 test files, **100 of 100 tests pass** (the new ones, the nearby control tests, the migration test, two parent page tests). PROVEN. An earlier run failed one migration test because `changes` was sent even when empty; it is now left out, and that test passes unchanged.

- Evening of eight taps: today stayed at 60 throughout, tomorrow took the last save, and both names and both numbers were in the reply.
- Gifts: the other parent's take back was refused with the giver's name. Stops could be taken back by either.
- One document shut from today by one parent was `closed` to the laptop's own `decide()`, another document stayed open, a help site could not be named, and the other parent reopened it at once.
- A save "from today" that added a day off with more minutes but a later homework opening was refused.
- Take minutes: refused while the other parent's answer said school, allowed after they changed it.
- The page's own two-step site save (`siteSaves`) still works with a tighter limit waiting, and leaves it waiting.
- The other parent sees "Home would not do this: Alex gave this, so only Alex can take it back. You can stop fun, or shut the site".

Order of taps, 60 pairs of changes to one line, each pair run both ways round from the same morning:

```text
PAIRS {"pairs":60,"withAShut":5,"ofThoseDiffered":4,"refusedAsTighter":109}
```

55 pairs with no shut all ended the same either way. Of the 5 where a change shut a site, 4 ended differently: **order does matter for shut against open** (the last tap wins).

600 random presses by two parents over 12 days:

```text
RANDOM {"shutAtOnce":8,"days":12,"tomorrow":292,"today":94,"tooTight":89,"withOthersWaiting":88,"shownThoughItLost":1009,"gifts":56,"notTheirsToTakeBack":19}
```

After every press: no line of today's was tighter than before, except 8 sites shut at once; limits that waited still waited; the reported tomorrow changes and names matched a separate model of each parent's last word; every gift its giver had left alone was still there. ("shownThoughItLost" counts line reports over all the presses, not separate quarrels.)

Removing a guard makes the tests fail (PROVEN, one line changed each time, run on the version just before two later small edits: the error code of three refusals, and leaving out an empty `changes`):

| Removed | Tests failing |
|---|---|
| The "not tighter today" check | 5 of 12 |
| "Only the giver takes back" | 2 of 12 |

### Not proven

- The "Changed for ..." lines were checked as text out of the card function. Nobody has seen them on a screen, and I added no styling.
- The limits sheet change (a "from today" save now sends only what was changed) type checks but was not exercised.
- The browser scripts (`control-browser.ts`, `mended-browser.ts`), extension tests and the whole suite were not run.
- No timing. The first screen now also opens the kept versions for today and tomorrow (GUESS: unnoticeable for one family).

## What it costs

- Server and parent page only: 165 lines added, 17 removed, in 8 source files. (PROVEN: counted from the patch.)
- No new table, no migration, no extension change. One optional field, `changes`, in what the parent page is sent. It is left out when nothing differs. (DOCUMENTED.)
- Three existing tests change on purpose: two where the other parent took back a gift, and one that expected a "from today" save to drop what waited for tomorrow.
- TEST-PLAN rows U53 and V77 (second parent saves 0 minutes from today) are now refused. Rewrite them as "second parent presses Stop fun".
- Changes known faults NP6 (the server now keeps what waits, so a failed second save loses less) and NR7 (between two parents only, not one parent with an old page).

## What it gives up

- A parent's own slip upwards (240 for 24, "from today") cannot be lowered until 04:00. Stop fun ends fun at once. A late laptop closing time set by mistake has no remedy that night.
- The day limits are first set up, anything may be saved "from today".
- Two parents can still flip Stop and "Do not stop", or shut and open one site, all evening. Each tap has a name.
- Orders are not ratcheted: either parent can still press a site to "Fun" for an hour, or Stop.
- Disagreeing with a gift means Stop fun, which stops all fun and not only the extra.
- One tighter line refuses the whole save, including one that would only bite at the weekend.
- "Open a site, Always" has no Today or Tomorrow choice. If the kind chosen is tighter than now (for example "Fun, at times school" for a site that is "Could be either"), it is refused there, and must be done from the site list with "Tomorrow". The site list starts on "Today", so this message will be met there too.
- The school veto on taking minutes depends on order: minutes taken before the other parent says "school" stay taken. Give them back with Give.
- The check looks at one address for each listed line. A rule shape where that address is not typical could slip through (GUESS: none found).
- Shutting from today is as wide as the domain typed (a whole `co.uk` style suffix passes the domain check), short of built-in homework and help sites, which are still refused (DOCUMENTED).
- A single call "from today" that edits a calendar list the waiting limits also edited does not add to the waiting list. The page's second save does.
- The child's page does not show who wanted what. It shows what it showed before.

## How to prove it

```sh
# from the top of the repository
R=$PWD
W=$(mktemp -d)
cp -R leftajar-next/trial $W/trial
awk '/^```diff$/{f=1;next} /^```$/{f=0} f' docs/contest/17/D.md > $W/two-parents.patch
cd $W/trial && patch -p1 < ../two-parents.patch
npx vitest run server/test/control/disagree.test.ts parent/test/disagree-page.test.ts --maxWorkers=1 --disable-console-intercept
# afterwards: cd $R && rm -rf $W
```

For today's behaviour, save Listing 2 as `server/test/control/today.test.ts` in an unpatched copy and run it the same way.

On real devices (not done): two phones, one child, one evening. Each parent in turn tries to cut today's time from the limits sheet, then presses Stop, then takes back the other's gift. Pass if the child's time only drops on Stop, and both parents can say from the card what starts tomorrow and who chose it.

## Listing 1: the patch

```diff
--- a/contract/src/control-views.ts
+++ b/contract/src/control-views.ts
@@ -32,6 +32,13 @@
 });
 export type DayNotes = z.infer<typeof DayNotes>;
 
+/** One line of the limits that differs from the day before, who chose it, and what the other parent chose if that lost. */
+export const LineChange = z.object({
+  line: z.string(), was: z.string().nullable(), is: z.string().nullable(), by: ShortText, at: Instant,
+  instead: z.object({ is: z.string().nullable(), by: ShortText }).nullable(),
+});
+export type LineChange = z.infer<typeof LineChange>;
+
 /** One child as a parent's first screen shows it. The numbers come from pot(), with these rules, orders and used. */
 export const ChildControl = z.object({
   childId: Id,
@@ -39,6 +46,8 @@
   day: LocalDate,
   /** Today's and perhaps tomorrow's. Empty until a parent saves some, and then nothing is timed or stopped. */
   rules: z.array(Rules).max(2), used: Used,
+  /** Not there if nothing differs, or from an older server. */
+  changes: z.object({ today: z.array(LineChange), tomorrow: z.array(LineChange) }).optional(),
   orders: z.array(z.object({ order: Order, laptops: z.array(z.object({ deviceId: Id, arrival: Arrival })) })),
   /** Taken back while some laptop had it, or may have, and not heard of there yet. Not there if there are none, or from a server before 0.3. */
   takenBack: z.array(z.object({ order: Order, by: ShortText, waiting: z.array(Id).min(1) })).optional(),
--- a/server/src/control/control.ts
+++ b/server/src/control/control.ts
@@ -1,4 +1,4 @@
-import { canObey, type AddedHandlers, type ChildControl, type CreateControl } from '@leftajar/contract';
+import { addDays, canObey, type AddedHandlers, type ChildControl, type CreateControl } from '@leftajar/contract';
 import { saveAnswer, saveCorrection } from './answers.ts';
 import { answerAsk, asksToShow, saveAsk } from './asks.ts';
 import { checkIn, lastCheckIn } from './check-in.ts';
@@ -9,7 +9,7 @@
 import { createNews } from './news.ts';
 import { dayNotes } from './notes.ts';
 import { ordersWithArrivals, press, takeBack, takenBackUnheard } from './orders.ts';
-import { rulesToHold, saveRules } from './rules.ts';
+import { changesFor, rulesToHold, saveRules } from './rules.ts';
 import { search } from './search.ts';
 import { dayNow, type ControlCore } from './shared.ts';
 import { usedOn, usedOnDaysOf } from './used.ts';
@@ -49,8 +49,9 @@
   const day = dayNow(core);
   const laptops = laptopsOf(core, childId).filter((l) => l.removed_at === null);
   const takenBack = takenBackUnheard(core, childId, laptops);
+  const changes = { today: changesFor(core, childId, day), tomorrow: changesFor(core, childId, addDays(day, 1)) };
   return {
-    childId, day, rules: rulesToHold(core, childId), used: usedOn(core, childId, day),
+    childId, day, rules: rulesToHold(core, childId), ...(changes.today.length + changes.tomorrow.length > 0 ? { changes } : {}), used: usedOn(core, childId, day),
     orders: ordersWithArrivals(core, childId, laptops), ...(takenBack.length > 0 ? { takenBack } : {}), asks: asksToShow(core, childId), unseenFlags: unseenFlags(core, childId),
     laptops: laptops.map((l) => ({ deviceId: l.id, canObey: canObey(l.version), ...lastCheckIn(core, l.id) })),
   };
--- a/server/src/control/rules.ts
+++ b/server/src/control/rules.ts
@@ -1,7 +1,7 @@
 import {
-  addDays, ApiError, builtInSites, closest, RulesDraft, whatIsWrongWith, type Input, type Rules, type SiteRule,
+  type LineChange, addDays, ApiError, builtInSites, closest, planFor, RulesDraft, whatIsWrongWith, type Input, type Rules, type SiteRule,
 } from '@leftajar/contract';
-import { close, dayNow, isSame, open, parent, type ControlCore } from './shared.ts';
+import { close, dayNow, endOfDay, isSame, open, parent, type ControlCore } from './shared.ts';
 import { all, get, run, transaction } from '../db.ts';
 import { childNamed } from '../laptops.ts';
 import { iso, record } from '../core.ts';
@@ -40,15 +40,103 @@
     const startsOn = from === 'today' ? dayNow(core) : addDays(dayNow(core), 1);
     const newest = newestRow(core, childId);
     if ((newest?.version ?? 0) !== basedOn) {
-      // The first reply may have been lost on its way to the phone.
-      const again = newest?.saved_by === by && newest.based_on === basedOn && newest.starts_on === startsOn && isSame(draftOf(core, newest), draft);
-      if (again) return readRow(core, newest);
+      // The first reply may have been lost on its way to the phone. One save can write two, so look at all from that base.
+      const same = all<Row>(core.db, 'SELECT * FROM rules WHERE child_id = ? AND based_on = ? AND saved_by = ? ORDER BY version', childId, basedOn, by);
+      // The newest of what that save wrote, so that the page's next step builds on it.
+      if (same.some((row) => row.starts_on === startsOn && isSame(draftOf(core, row), draft))) return readRow(core, same.at(-1)!);
       throw new ApiError('conflict', 'Somebody has changed the rules since you opened them');
     }
-    return add(core, by, childId, basedOn, startsOn, draft, newest && draftOf(core, newest));
+    const now = from === 'today' ? rowOn(core, childId, startsOn) : undefined;
+    if (now) mustNotTighten(core, childId, startsOn, draftOf(core, now), draft);
+    const saved = add(core, by, childId, basedOn, startsOn, draft, newest && draftOf(core, newest));
+    // What waits for tomorrow still waits. A line it had left alone follows today's.
+    if (now && newest && newest.starts_on > startsOn) {
+      const waiting = draftOf(core, newest);
+      // The newest is what the page must build its next step on.
+      return add(core, by, childId, basedOn, newest.starts_on, carried(draftOf(core, now), draft, waiting), waiting);
+    }
+    return saved;
   });
 }
 
+/**
+ * Today can be made kinder and never tighter: that waits for tomorrow, or takes an order, which has a name on it and ends
+ * tonight. One exception: a named site or document can be shut at once. Either parent can open it again at once.
+ */
+function mustNotTighten(core: ControlCore, childId: string, today: string, now: RulesDraft, draft: RulesDraft): void {
+  // With none in force when the day began, it is still being set up.
+  if (!inForceAtStart(core, childId, today)) return;
+  const tighter = differing(linesOf(now), linesOf(draft)).some((line) => isTighter(now, draft, line, today)
+    && !(line.startsWith('site ') && freedom(draft, line, today)[0] === 0));
+  if (tighter) throw new ApiError('bad-request', 'Tighter limits start tomorrow. For tonight, stop fun, or shut the site');
+}
+const inForceAtStart = (core: ControlCore, childId: string, today: string): Row | undefined => get<Row>(core.db,
+  'SELECT * FROM rules WHERE child_id = ? AND starts_on <= ? AND saved_at < ? ORDER BY version DESC LIMIT 1', childId, today, endOfDay(addDays(today, -1), core.household.timeZone));
+
+const kindsByFreedom = ['closed', 'ask', 'just-play', 'play', 'either'] as const;
+const freedomOf = (kind: string): number => { const n = (kindsByFreedom as readonly string[]).indexOf(kind); return n < 0 ? kindsByFreedom.length : n; };
+/** How much one line leaves to the child: larger is more. Only ever compared with the same line of other rules. */
+export function freedom(rules: RulesDraft, line: string, today: string): number[] {
+  const value = linesOf(rules).get(line);
+  const clock = (time: string): number => Number(time.replace(':', ''));
+  const opens = (time: string | null): number => (time === null || time === 'null' ? 0 : -clock(time));
+  const closes = (time: string | null): number => (time === null || time === 'null' ? 9999 : clock(time));
+  if (line.startsWith('site ')) return [freedomOf(closest([...builtInSites, ...rules.sites], 'https://' + line.slice(5))?.kind ?? rules.unlisted)];
+  if (line === 'unlisted') return [freedomOf(rules.unlisted)];
+  // What sort of day it is, by what that gives today. Each part by itself: more minutes do not pay for an earlier end.
+  if (line === 'calendar') { const p = planFor(rules, today); return [p.funMinutes, opens(p.funOpens), closes(p.funCloses), opens(p.laptopOpens), closes(p.laptopCloses)]; }
+  if (line === 'mayTakeMinutes') return [Number(value === 'false')];
+  if (line === 'schoolPastTrust') return [Number(value === 'stays-free')];
+  if (line.endsWith('Minutes')) return [Number(value)];
+  if (line.endsWith('Opens')) return [opens(value!)];
+  if (line.endsWith('Closes')) return [closes(value!)];
+  return [0];
+}
+export function isTighter(now: RulesDraft, draft: RulesDraft, line: string, today: string): boolean {
+  const after = freedom(draft, line, today);
+  return freedom(now, line, today).some((n, i) => after[i]! < n);
+}
+/** One line for each thing two people can disagree about. */
+export function linesOf({ sites, calendar, ...rest }: RulesDraft): Map<string, string> {
+  return new Map([...leaves(rest), ...sites.map((s): [string, string] => ['site ' + s.domain + (s.path ?? ''), s.kind]), ['calendar', JSON.stringify(calendar)]]);
+}
+export const differing = (a: ReadonlyMap<string, string>, b: ReadonlyMap<string, string>): string[] => [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k));
+/** `theirs`, with what changed between `from` and `to` in every place theirs had left alone. */
+function carried<T>(from: T, to: T, theirs: T): T {
+  if (isSame(from, theirs)) return to;
+  if (Array.isArray(from) && Array.isArray(to) && Array.isArray(theirs) && [...from, ...to, ...theirs].every((s) => typeof s === 'object' && s !== null && 'domain' in s)) {
+    const [f, t, w] = [from, to, theirs].map((list) => new Map((list as SiteRule[]).map((s) => [s.domain + (s.path ?? ''), s]))) as [Map<string, SiteRule>, Map<string, SiteRule>, Map<string, SiteRule>];
+    return [...new Set([...w.keys(), ...t.keys()])].flatMap((k) => (isSame(f.get(k), w.get(k)) ? t.get(k) : w.get(k)) ?? []) as T;
+  }
+  const objects = [from, to, theirs].every((x) => typeof x === 'object' && x !== null && !Array.isArray(x));
+  if (!objects) return theirs;
+  return Object.fromEntries(Object.entries(theirs as object).map(([k, v]) => [k, carried((from as Record<string, unknown>)[k], (to as Record<string, unknown>)[k], v as unknown)])) as T;
+}
+
+/** What this day has that the day before did not, line by line, with who chose it. A wish that lost is shown and not dropped. */
+export function changesFor(core: ControlCore, childId: string, day: string): LineChange[] {
+  const dayBefore = rowOn(core, childId, addDays(day, -1));
+  if (!dayBefore) return [];
+  const was = linesOf(draftOf(core, dayBefore));
+  const wishes = new Map<string, { is: string | null; by: string; at: string }[]>();
+  const rows = all<Row>(core.db, 'SELECT * FROM rules WHERE child_id = ? AND starts_on = ? ORDER BY version', childId, day);
+  // What the first of them was built on, which may have changed since. Otherwise a line it never touched would look like its wish.
+  const base = rows[0] && get<Row>(core.db, 'SELECT * FROM rules WHERE child_id = ? AND starts_on < ? AND version < ? ORDER BY version DESC LIMIT 1', childId, day, rows[0].version);
+  let held = base ? linesOf(draftOf(core, base)) : was;
+  for (const row of rows) {
+    const next = linesOf(draftOf(core, row));
+    for (const line of differing(held, next)) wishes.set(line, [...wishes.get(line) ?? [], { is: next.get(line) ?? null, by: row.saved_by, at: iso(row.saved_at) }]);
+    held = next;
+  }
+  return [...wishes].flatMap(([line, said]) => {
+    const last = said.at(-1)!;
+    const other = said.findLast((w) => w.by !== last.by);
+    const instead = other && other.is !== last.is ? { is: other.is, by: other.by } : null;
+    const before = was.get(line) ?? null;
+    return last.is === before && !instead ? [] : [{ line, was: before, is: last.is, by: last.by, at: last.at, instead }];
+  });
+}
+
 /** Call inside a transaction. "Always", said to a child who asked for a site: in the rules for today, and in tomorrow's if they wait. */
 export function addSite(core: ControlCore, by: string, childId: string, site: SiteRule, askedFor: string): void {
   const newest = newestRow(core, childId);
@@ -58,6 +146,7 @@
     const before = draftOf(core, row);
     const draft = { ...before, sites: [...before.sites.filter((s) => s.domain !== site.domain || s.path !== site.path), site] };
     mustBeRight(core, draft);
+    if (row.starts_on <= dayNow(core)) mustNotTighten(core, childId, dayNow(core), before, draft);
     if (closest([...builtInSites, ...draft.sites], askedFor) !== site) throw new ApiError('bad-request', 'Another rule would still shut the page they asked for');
     // From today and not from when they first began: days that are over keep the rules they had.
     add(core, by, childId, newest.version, row.starts_on > dayNow(core) ? row.starts_on : dayNow(core), draft, before);
@@ -115,6 +204,8 @@
 export function cleanRules(core: ControlCore, savedBefore: number): void {
   for (const { child_id: childId } of all<{ child_id: string }>(core.db, 'SELECT DISTINCT child_id FROM rules')) {
     const [today, newest] = [rowOn(core, childId, dayNow(core)), newestRow(core, childId)];
-    run(core.db, 'DELETE FROM rules WHERE child_id = ? AND saved_at <= ? AND version NOT IN (?, ?)', childId, savedBefore, today?.version ?? 0, newest?.version ?? 0);
+    // Without the one the day began with, today could be tightened again.
+    const began = inForceAtStart(core, childId, dayNow(core));
+    run(core.db, 'DELETE FROM rules WHERE child_id = ? AND saved_at <= ? AND version NOT IN (?, ?, ?)', childId, savedBefore, today?.version ?? 0, newest?.version ?? 0, began?.version ?? 0);
   }
 }
--- a/server/src/control/orders.ts
+++ b/server/src/control/orders.ts
@@ -21,14 +21,14 @@
       if (before.child_id === childId && before.by_parent === by && isSame(open<Kept>(core, before.sealed, about(childId, id)).press, pressed)) return;
       throw new ApiError('conflict', 'That id was used for something else');
     }
-    const what = asOrder(core, childId, pressed);
+    const what = asOrder(core, by, childId, pressed);
     add(core, by, childId, id, what, pressed);
     record(core, parent(by), 'pressed', childId, describe(core, what));
   });
 }
 
 /** The phone said it in minutes. This makes moments of it, by our clock. */
-function asOrder(core: ControlCore, childId: string, pressed: PressInput): Order['what'] {
+function asOrder(core: ControlCore, by: string, childId: string, pressed: PressInput): Order['what'] {
   const { now, household: { timeZone } } = core;
   const day = dayNow(core);
   const rules = rulesOn(core, childId, day);
@@ -45,6 +45,10 @@
     }
     case 'fun-until':
       if (Date.parse(pressed.to) > endOfDay(day, timeZone)) throw new ApiError('bad-request', 'Later tonight, and not after 04:00');
+      // The newest one wins on the laptop, so an earlier end would quietly undo the other parent's later one.
+      for (const { by: other, what } of ordersNow(core, childId)) {
+        if (what?.kind === 'fun-until' && other !== by && Date.parse(pressed.to) < Date.parse(what.to)) throw new ApiError('forbidden', `${other} has said fun can stay open until ${clockAt(what.to, timeZone)}. You can stop fun`);
+      }
       return { kind: 'fun-until', from, to: forwards(pressed.to) };
     case 'open-site':
       mustBeOpenable(core, rules, { ...pressed.site, kind: pressed.as });
@@ -69,6 +73,9 @@
     const { what } = open<Kept>(core, row.sealed, about(childId, orderId));
     // It would leave a correction on show that no longer moved anything.
     if (what.kind === 'correct') throw new ApiError('conflict', 'A correction stays. Give minutes instead');
+    // More fun, or a site opened, is one parent's word to a child. The other may stop fun or shut the site under their own name, and not unsay it.
+    const isMore = what.kind === 'give' || what.kind === 'fun-until' || (what.kind === 'open-site' && what.as !== 'just-play');
+    if (isMore && row.by_parent !== by) throw new ApiError('forbidden', `${row.by_parent} gave this, so only ${row.by_parent} can take it back. You can stop fun, or shut the site`);
     run(core.db, 'UPDATE orders SET taken_back_by = ?, taken_back_at = ? WHERE id = ?', by, core.now(), orderId);
     record(core, parent(by), 'took-back', childId, describe(core, what));
   });
--- a/server/src/control/answers.ts
+++ b/server/src/control/answers.ts
@@ -47,6 +47,7 @@
       earlier: all<CorrectionRow>(core.db, 'SELECT * FROM corrections WHERE child_id = ?', input.childId).map(asCorrection),
     });
     if (wrong) throw new ApiError('bad-request', wrong);
+    if (input.way === 'take') mustNotBeSchoolToAnother(core, by, input.childId, input.deviceId, from, to);
     run(core.db, 'INSERT INTO corrections (id, child_id, laptop_id, from_at, to_at, answer_id, way, minutes, day, by_parent, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
       input.id, input.childId, input.deviceId, from, to, input.answerId, input.way, input.minutes, input.day, by, core.now());
     addNew(core, by, input.childId, { kind: 'correct', day: input.day, minutes: input.way === 'give-back' ? input.minutes : -input.minutes, correctionId: input.id });
@@ -55,6 +56,13 @@
   });
 }
 
+/** Parents who differ about the same time: the kinder one stands, and no minutes go while it does. */
+function mustNotBeSchoolToAnother(core: ControlCore, by: string, childId: string, deviceId: string, from: number, to: number): void {
+  const newest = new Map(answersBetween(core, childId, from, to).filter((a) => a.by !== by && a.deviceId === deviceId).map((a) => [a.by, a]));
+  const school = [...newest.values()].find((a) => a.says === 'school');
+  if (school) throw new ApiError('forbidden', `${school.by} said this was school work, so no minutes are taken for it`);
+}
+
 export const answersBetween = (core: ControlCore, childId: string, from: number, to: number): Answer[] => all<AnswerRow>(core.db,
   'SELECT * FROM answers WHERE child_id = ? AND to_at > ? AND from_at < ? ORDER BY at, rowid', childId, Math.max(from, keptSince(core)), to).map(asAnswer);
 export const correctionsBetween = (core: ControlCore, childId: string, from: number, to: number): Correction[] => all<CorrectionRow>(core.db,
--- a/parent/src/say.ts
+++ b/parent/src/say.ts
@@ -1,5 +1,5 @@
 import {
-  addDays, clockAt, neverShut, planFor, playDay, type Arrival, type AskAnswerInput, type Counted, type Order, type RulesDraft, type Site, type SiteKind,
+  addDays, clockAt, neverShut, planFor, playDay, type Arrival, type AskAnswerInput, type Counted, type LineChange, type Order, type RulesDraft, type Site, type SiteKind,
 } from '@leftajar/contract';
 import { longDate } from './times.ts';
 
@@ -90,4 +90,29 @@
 /** What the two buttons cost, for one child. */
 export const trustWords = (rules: RulesDraft): string =>
   `${minutesOf(rules.trustMinutes)} a day are free for the buttons "For school" and "Just finding out". After that, ${rules.schoolPastTrust === 'stays-free' ? '"For school" stays free and "Just finding out" uses fun time' : 'both use fun time, and a grown-up can give school minutes back'}.`;
+const dayKinds: Record<string, string> = { school: 'on school days', weekend: 'at weekends', holiday: 'on holidays' };
+const nightKinds: Record<string, string> = { beforeSchool: 'before school', other: 'on other nights' };
+/** What one line of the limits is called, and how one of its values reads. */
+function lineWords(line: string, value: string | null): [string, string] {
+  if (line.startsWith('site ')) return [line.slice(5), value === null ? 'on no list' : kindWords[value as SiteKind].short.toLowerCase()];
+  const [group, which = '', field = ''] = line.split('.');
+  const time = value === 'null' || value === null ? 'any time' : value;
+  const count = minutesOf(Number(value));
+  if (group === 'days') {
+    return field === 'funMinutes' ? ['Fun ' + dayKinds[which]!, count] : [(field === 'funOpens' ? 'Fun opens ' : 'Homework opens ') + dayKinds[which]!, time];
+  }
+  if (group === 'nights') return [(field === 'funCloses' ? 'Fun shuts ' : 'Homework shuts ') + nightKinds[which]!, time];
+  if (group === 'trustMinutes') return ['Free button minutes', count];
+  if (group === 'schoolPastTrust') return ['School work after the free minutes', value === 'stays-free' ? 'free' : 'uses fun'];
+  if (group === 'mayTakeMinutes') return ['Taking minutes', value === 'true' ? 'allowed' : 'never'];
+  if (group === 'unlisted') return ['Sites on no list', kindWords[value as SiteKind].short.toLowerCase()];
+  return [group === 'warnAt' ? 'Warnings' : group!, value ?? 'none'];
+}
+/** One changed line: what it will be, who chose it, and what the other parent chose if that is not it. */
+export function changeWords({ line, was, is, by, instead }: LineChange): string {
+  if (line === 'calendar') return `The calendar, by ${by}.${instead ? ` ${instead.by} chose otherwise.` : ''}`;
+  const [name, now] = lineWords(line, is);
+  const change = is === was ? `stays ${now}` : `${now}, was ${lineWords(line, was)[1]}`;
+  return `${name}: ${change} (${by}).${instead ? ` ${instead.by} chose ${lineWords(line, instead.is)[1]}.` : ''}`;
+}
 export const tomorrowOf = (day: string): string => addDays(day, 1);
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -2,7 +2,7 @@
 import { funNow, heldBy, ofKind, type Fun, type Held } from './fun.ts';
 import { html, type Html } from './html.ts';
 import { waitingRules, type ShownChild } from './host.ts';
-import { arrivalWords, askWhat, dayWords, homeworkWords, minutes, minutesOf, orderWords, siteWords, tomorrowOf, trustWords, unlistedWords } from './say.ts';
+import { arrivalWords, askWhat, changeWords, dayWords, homeworkWords, minutes, minutesOf, orderWords, siteWords, tomorrowOf, trustWords, unlistedWords } from './say.ts';
 import type { Sender } from './sender.ts';
 import { sayWhen } from './times.ts';
 
@@ -42,7 +42,7 @@
   return html`<div class="time"><p class="big">${big}</p><p class="small">${small}</p>
     ${lines.map((l) => html`<p>${l}</p>`)}<p>${homeworkWords(fun.plan)}</p>
     ${stale && html`<p>Counted up to ${Date.parse(at) - Date.parse(heard) < 12 * 3_600_000 ? clockAt(heard, timeZone) : sayWhen(heard, Date.parse(at), timeZone)}</p>`}
-    ${tooOld(child)}${control.laptops.filter((l) => l.rulesRefused).map((l) => html`<p class="alarm">${nameOf(child, l.deviceId)} did not take the new limits: ${l.rulesRefused}. It keeps the old ones.</p>`)}
+    ${limitsChanged(control)}${tooOld(child)}${control.laptops.filter((l) => l.rulesRefused).map((l) => html`<p class="alarm">${nameOf(child, l.deviceId)} did not take the new limits: ${l.rulesRefused}. It keeps the old ones.</p>`)}
     ${sender?.why && html`<p class="alarm" role="alert">${sender.why} ${sender.state === 'lost' && html`<button data-do="press-again" data-owner="${childId}">Try again</button>`}</p>`}
     ${unheard && html`<p class="unheard">Not on the laptop yet</p>`}
     <div class="buttons">${giveButton(childId, name, control, at, sender)}
@@ -65,6 +65,11 @@
 const tooOld = (child: ShownChild): Html[] => child.control.laptops.filter((l) => !l.canObey)
   .map((l) => html`<p class="alarm">${nameOf(child, l.deviceId)} is too old to count or stop anything. It takes pictures, and must update first.</p>`);
 const rulesComing = (control: ChildControl): Html | false => { const waiting = waitingRules(control); return waiting !== null && html`<p>${waiting.savedBy} set some. They start tomorrow.</p>`; };
+/** What differs from the day before, and who chose it, so that one parent's wish is never quietly replaced by the other's. */
+const limitsChanged = ({ changes }: ChildControl): Html[] => (['today', 'tomorrow'] as const).flatMap((day) => {
+  const list = changes?.[day] ?? [];
+  return list.length === 0 ? [] : [html`<div class="limits-changed" data-key="changed-${day}"><p><b>Changed for ${day}</b></p>${list.map((c) => html`<p>${changeWords(c)}</p>`)}</div>`];
+});
 export const nameOf = (child: ShownChild, deviceId: string): string => child.laptops.find((l) => l.deviceId === deviceId)?.name ?? 'A laptop';
 
 /** What has been pressed, and whether each laptop has heard. Nothing is called done before the laptop says so. */
--- a/parent/src/sheets/limits.ts
+++ b/parent/src/sheets/limits.ts
@@ -2,7 +2,7 @@
 import { html, type Html } from '../html.ts';
 import { newestRules, senderFor, waitingRules, type Host } from '../host.ts';
 import { problemWith } from '../judge.ts';
-import { edited, firstRules, type Edit } from '../saving.ts';
+import { edited, firstRules, siteSaves, type Edit } from '../saving.ts';
 import { dayWords, minutesOf, tomorrowOf, trustWords, unlistedWords } from '../say.ts';
 import { longDate } from '../times.ts';
 import { chips, field, stepper, well, type Sheet } from '../sheet.ts';
@@ -85,7 +85,7 @@
       if (wrong) return html`<p class="heads-up" role="alert">${wrong}</p>`;
       if (kept.size === 0 && newestRules(control()) !== null) return html``;
       const [day, today] = [tomorrowOf(control().day), from === 'today'];
-      return well(dayWords(draft(), today ? control().day : day).join(' '), today && waitingRules(control()) !== null && 'This starts everything set for tomorrow today.');
+      return well(dayWords(draft(), today ? control().day : day).join(' '), today && waitingRules(control()) !== null && 'Only what you change here starts today. What waits for tomorrow still waits.');
     },
     main: () => ({ words: kept.size === 0 && newestRules(control()) !== null ? 'Nothing changed yet' : `Save, from ${from}`, off: problem() !== null || (kept.size === 0 && newestRules(control()) !== null) }),
     typed: (name, value) => {
@@ -123,6 +123,8 @@
     press() {
       const rules = draft();
       const [basedOn, when] = [newestRules(control())?.version ?? 0, from];
+      // For today, only what was changed here goes on today's limits: what waits for tomorrow may be tighter, and stays put.
+      if (when === 'today' && newestRules(control()) !== null) return sender.start(siteSaves(host.call, control(), [...kept.values()], 'today'));
       return sender.start([() => host.call('saveRules', { childId, basedOn, from: when, draft: rules })]);
     },
     after: async (done) => { if (done) kept.clear(); await host.refresh(); },
--- a/server/test/control/orders.test.ts
+++ b/server/test/control/orders.test.ts
@@ -50,8 +50,9 @@
   await expect(alex.call('press', { ...tap, press: give(30) })).rejects.toEqual(failsAs('conflict'));
   await expect(sam.call('press', tap)).rejects.toEqual(failsAs('conflict'));
   await expect(alex.call('press', { ...tap, childId: 'rowan' })).rejects.toEqual(failsAs('conflict'));
-  await sam.call('takeBack', { childId: 'juniper', orderId: 'order-1' });
-  await sam.call('takeBack', { childId: 'juniper', orderId: 'order-1' });
+  await expect(sam.call('takeBack', { childId: 'juniper', orderId: 'order-1' })).rejects.toEqual(failsAs('forbidden', 'Alex gave this'));
+  await alex.call('takeBack', { childId: 'juniper', orderId: 'order-1' });
+  await alex.call('takeBack', { childId: 'juniper', orderId: 'order-1' });
   await alex.call('press', tap); // A try again that was slow on the way.
   expect((await blue.call('checkIn', checking())).orders).toEqual([]);
   await expect(sam.call('takeBack', { childId: 'rowan', orderId: 'order-1' })).rejects.toEqual(failsAs('not-found'));
@@ -204,7 +205,7 @@
 test('who changed what is written down, with no site and nobody\'s words', async () => {
   const { alex, sam, dataDir } = await ready();
   await alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
-  await sam.call('takeBack', { childId: 'juniper', orderId: 'gift' });
+  await alex.call('takeBack', { childId: 'juniper', orderId: 'gift' });
   await sam.call('press', { childId: 'juniper', id: 'site', press: { kind: 'open-site', site: { domain: 'secret.example', path: null }, as: 'play', to: at('20:00') } });
   await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: {
     ...drafts.juniper, trustMinutes: 20, sites: [...drafts.juniper.sites.slice(1), { domain: 'secret.example', path: null, kind: 'closed' }], days: { ...drafts.juniper.days, school: { ...drafts.juniper.days.school, funMinutes: 45 } },
@@ -215,7 +216,7 @@
   expect(record).toEqual([
     ['Alex', 'saved-rules', 'version 1 from 2026-12-08: the first'],
     ['Alex', 'pressed', 'give 15 minutes for 2026-12-08'],
-    ['Sam', 'took-back', 'give 15 minutes for 2026-12-08'],
+    ['Alex', 'took-back', 'give 15 minutes for 2026-12-08'],
     ['Sam', 'pressed', 'open-site as play until 2026-12-08T20:00:00.000Z'],
     ['Alex', 'saved-rules', 'version 2 from 2026-12-09: days.school.funMinutes 60 > 45, trustMinutes 30 > 20, 1 site added, 1 site removed'],
   ]);
--- a/server/test/control/rules.test.ts
+++ b/server/test/control/rules.test.ts
@@ -18,9 +18,10 @@
   await alex.call('saveRules', save({ basedOn: 2, draft: trusting(6) }));
   expect(await held()).toEqual([[1, '2026-12-08', 30], [3, '2026-12-09', 6]]);
   await alex.call('saveRules', save({ basedOn: 3, from: 'today', draft: trusting(7) }));
-  expect(await held()).toEqual([[4, '2026-12-08', 7]]);
+  // What waits for tomorrow still waits.
+  expect(await held()).toEqual([[4, '2026-12-08', 7], [5, '2026-12-09', 6]]);
   clock.now = Date.parse(at('04:00', '2026-12-09'));
-  expect((await control()).rules.map((r) => r.version)).toEqual([4]);
+  expect((await control()).rules.map((r) => r.version)).toEqual([5]);
 });
 
 test('at two in the morning, today is still the day before', async () => {
--- /dev/null
+++ b/server/test/control/disagree.test.ts
@@ -0,0 +1,242 @@
+
+import { playDay, readable, type RulesDraft } from '@leftajar/contract';
+import { decide } from '@leftajar/rules';
+import { expect, test } from 'vitest';
+import { freedom, isTighter, linesOf } from '../../src/control/rules.ts';
+import { at, checking, claim, counts, day, drafts, failsAs, give, minute, ready, start } from './helpers.ts';
+
+const fun = (n: number, d: RulesDraft = drafts.juniper): RulesDraft => ({ ...d, days: { ...d.days, school: { ...d.days.school, funMinutes: n } } });
+const plain = (r: RulesDraft & Record<string, unknown>): RulesDraft => { const { childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...d } = r; return d; };
+/** Limits saved yesterday, so that today began with them. Wednesday 9 December, 17:00. */
+const nextDay = async () => {
+  const r = await ready();
+  r.clock.now = start + day;
+  const held = async (which: 0 | 1 = 0) => (await r.blue.call('myRules', {})).rules[which];
+  const newest = async () => (await r.control()).rules.at(-1)!;
+  const save = async (who: typeof r.alex, draft: RulesDraft, from: 'today' | 'tomorrow' = 'tomorrow') => who.call('saveRules', { childId: 'juniper', basedOn: (await who.call('control', {})).children[0]!.rules.at(-1)!.version, from, draft });
+  return { ...r, held, newest, save };
+};
+
+
+const night = (closes: string, d: RulesDraft = drafts.juniper): RulesDraft => ({ ...d, nights: { ...d.nights, beforeSchool: { ...d.nights.beforeSchool, funCloses: closes } } });
+
+test('an evening of taps: today never gets tighter, tomorrow is the last word, and both are named', async () => {
+  const { alex, sam, held, save, control } = await nextDay();
+  for (let i = 0; i < 8; i++) {
+    const [who, n] = i % 2 ? [sam, 45] as const : [alex, 15] as const;
+    await expect(save(who, fun(n), 'today')).rejects.toEqual(failsAs('bad-request', 'start tomorrow'));
+    await save(who, fun(n));
+    expect((await held())!.days.school.funMinutes).toBe(60);
+  }
+  expect((await held(1))!.days.school.funMinutes).toBe(45);
+  expect((await control()).changes!.tomorrow).toEqual([{ line: 'days.school.funMinutes', was: '60', is: '45', by: 'Sam', at: at('17:00', '2026-12-09'), instead: { is: '15', by: 'Alex' } }]);
+});
+
+test('putting tomorrow back leaves the wish on show', async () => {
+  const { alex, sam, save, control } = await nextDay();
+  await save(alex, fun(15));
+  await save(sam, fun(60));
+  expect((await control()).changes!.tomorrow).toEqual([{ line: 'days.school.funMinutes', was: '60', is: '60', by: 'Sam', at: at('17:00', '2026-12-09'), instead: { is: '15', by: 'Alex' } }]);
+});
+
+test('a slip that shuts the evening is mended at once by either, and what waits for tomorrow still waits', async () => {
+  const { alex, sam, held, save, clock, control } = await nextDay();
+  const was = drafts.juniper.nights.beforeSchool.funCloses;
+  await save(alex, night('16:00'));
+  clock.now += day; // Thursday.
+  expect((await held())!.nights.beforeSchool.funCloses).toBe('16:00');
+  await save(alex, { ...night('16:00'), trustMinutes: 5 }); // Something else, for tomorrow.
+  const again = { childId: 'juniper', basedOn: 3, from: 'today' as const, draft: drafts.juniper };
+  const saved = await sam.call('saveRules', again);
+  expect((await sam.call('saveRules', again)).version).toBe(saved.version); // The reply was lost.
+  expect((await held())!.nights.beforeSchool.funCloses).toBe(was);
+  expect(await held(1)).toMatchObject({ trustMinutes: 5, nights: { beforeSchool: { funCloses: was } } });
+  expect((await control()).changes).toEqual({
+    today: [{ line: 'nights.beforeSchool.funCloses', was, is: was, by: 'Sam', at: at('17:00', '2026-12-10'), instead: { is: '16:00', by: 'Alex' } }],
+    tomorrow: [{ line: 'trustMinutes', was: '30', is: '5', by: 'Alex', at: at('17:00', '2026-12-10'), instead: null }],
+  });
+});
+
+test('a snow day counts today, and is not taken away again today', async () => {
+  const { alex, sam, held, save } = await nextDay();
+  const snow = { ...drafts.juniper, calendar: { ...drafts.juniper.calendar, chosen: [{ date: '2026-12-09', type: 'holiday' as const }] } };
+  await save(alex, snow, 'today');
+  expect((await held())!.calendar.chosen).toHaveLength(1);
+  await expect(save(sam, drafts.juniper, 'today')).rejects.toEqual(failsAs('bad-request', 'start tomorrow'));
+});
+
+test('a homework site is on the list tonight, with the other parent\'s limits still waiting', async () => {
+  const { alex, sam, held, save } = await nextDay();
+  await save(sam, fun(45));
+  const site = { domain: 'maths.example', path: null, kind: 'school' as const };
+  await save(alex, { ...drafts.juniper, sites: [...drafts.juniper.sites, site] }, 'today'); // One save, where there were two.
+  expect((await held())!.sites).toContainEqual(site);
+  expect(await held(1)).toMatchObject({ days: { school: { funMinutes: 45 } } });
+  expect((await held(1))!.sites).toContainEqual(site);
+});
+
+test('one bad document is shut tonight by either, and a help site cannot be', async () => {
+  const { alex, sam, held, save } = await nextDay();
+  const doc = { domain: 'docs.google.com', path: '/document/d/nasty-words', kind: 'closed' as const };
+  const shut = { ...drafts.juniper, sites: [...drafts.juniper.sites, doc] };
+  await save(alex, shut, 'today');
+  const open = async (path: string) => decide({ rules: (await held())!, now: at('17:01', '2026-12-09'), url: 'https://docs.google.com' + path, orders: [], used: null, claim: null }).shut;
+  expect(await open('/document/d/nasty-words/edit')).toBe('closed');
+  expect(await open('/document/d/volcanoes/edit')).toBeNull();
+  await expect(save(alex, { ...shut, sites: [...shut.sites, { domain: 'childline.org.uk', path: null, kind: 'closed' }] }, 'today')).rejects.toEqual(failsAs('bad-request', 'help site'));
+  await save(sam, drafts.juniper, 'today'); // A slip is mended at once, by either.
+  expect(await open('/document/d/nasty-words/edit')).toBeNull();
+});
+
+test('a day off chosen today cannot buy an earlier end with more minutes', async () => {
+  const { alex, save } = await nextDay();
+  const days = { ...drafts.juniper.days, holiday: { ...drafts.juniper.days.holiday, funMinutes: 200, laptopOpens: '12:00' } };
+  await save(alex, { ...drafts.juniper, days }, 'tomorrow');
+  const snow: RulesDraft = { ...drafts.juniper, days, calendar: { ...drafts.juniper.calendar, chosen: [{ date: '2026-12-09', type: 'holiday' }] } };
+  await expect(save(alex, snow, 'today')).rejects.toEqual(failsAs('bad-request', 'start tomorrow'));
+});
+
+test('no minutes are taken while the other parent says it was school work', async () => {
+  const { alex, sam, blue, clock, save } = await nextDay();
+  await save(alex, { ...drafts.juniper, mayTakeMinutes: true });
+  clock.now += day; // Taking was allowed from tomorrow, which is now.
+  const [from, to] = [at('16:00', '2026-12-10'), at('16:30', '2026-12-10')];
+  await blue.call('sendClaims', { claims: [claim({ from, to, pressedAt: from })] });
+  await blue.call('sendCounted', { minutes: counts(from, 30, 'trust', { claimId: 'claim-1' }) });
+  const span = { childId: 'juniper', deviceId: blue.deviceId, from, to };
+  await alex.call('answer', { id: 'no', ...span, says: 'own-interest' });
+  await sam.call('answer', { id: 'yes', ...span, says: 'school' });
+  const take = { id: 'take', ...span, answerId: 'no', way: 'take' as const, minutes: 20, day: '2026-12-10' };
+  await expect(alex.call('correct', take)).rejects.toEqual(failsAs('forbidden', 'Sam said this was school work'));
+  await sam.call('answer', { id: 'round', ...span, says: 'own-interest' }); // Sam comes round.
+  await alex.call('correct', take);
+});
+
+test('more is its giver\'s to take back, a stop is anybody\'s, and the later "fun until" stands', async () => {
+  const { alex, sam, blue } = await nextDay();
+  const press = (who: typeof alex, id: string, p: Parameters<typeof alex.call<'press'>>[1]['press']) => who.call('press', { childId: 'juniper', id, press: p });
+  await press(alex, 'a', give(15));
+  await press(sam, 's', give(15));
+  await expect(alex.call('takeBack', { childId: 'juniper', orderId: 's' })).rejects.toEqual(failsAs('forbidden', 'Sam gave this'));
+  await alex.call('takeBack', { childId: 'juniper', orderId: 'a' });
+  await press(alex, 'late', { kind: 'fun-until', to: at('21:00', '2026-12-09') });
+  await expect(press(sam, 'early', { kind: 'fun-until', to: at('20:00', '2026-12-09') })).rejects.toEqual(failsAs('forbidden', 'Alex has said'));
+  await press(sam, 'stop', { kind: 'stop-fun', inMinutes: 0, forMinutes: null });
+  await alex.call('takeBack', { childId: 'juniper', orderId: 'stop' });
+  expect((await blue.call('checkIn', checking())).orders.map((o) => o.id)).toEqual(['s', 'late']);
+});
+
+test('"was it homework?": both answers stay, the kinder counts, in either order, and nothing is taken', async () => {
+  for (const kindFirst of [true, false]) {
+    const { alex, sam, blue, control } = await nextDay();
+    const [from, to] = [at('16:00', '2026-12-09'), at('16:20', '2026-12-09')];
+    await blue.call('sendCounted', { minutes: counts(from, 20, 'fun') });
+    const span = { childId: 'juniper', deviceId: blue.deviceId, from, to };
+    const say = [() => alex.call('answer', { id: 'yes', ...span, says: 'school' }), () => sam.call('answer', { id: 'no', ...span, says: 'own-interest' })];
+    for (const s of kindFirst ? say : say.reverse()) await s();
+    await alex.call('correct', { id: 'back', ...span, answerId: 'yes', way: 'give-back', minutes: 20, day: '2026-12-09' });
+    await expect(sam.call('correct', { id: 'off', ...span, answerId: 'no', way: 'take', minutes: 5, day: '2026-12-10' })).rejects.toEqual(failsAs('bad-request'));
+    const notes = await blue.call('myNotes', { localDate: '2026-12-09' });
+    expect(notes.answers.map((a) => [a.by, a.says]).sort()).toEqual([['Alex', 'school'], ['Sam', 'own-interest']]);
+    expect((await control()).orders.map((o) => o.order.what)).toEqual([{ kind: 'correct', day: '2026-12-09', minutes: 20, correctionId: 'back' }]);
+  }
+});
+
+
+test('whoever is first, today comes out the same unless one of them shuts a site: 60 pairs, both ways round', async () => {
+  let seed = 7;
+  const random = (n: number): number => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
+  const { alex: a1, sam: s1, held, save, clock, parent } = await nextDay();
+  let [alex, sam] = [a1, s1];
+  const pick: (() => (d: RulesDraft) => RulesDraft)[] = [
+    () => { const n = random(17) * 15; return (d) => fun(n, d); },
+    () => { const n = random(25) * 5; return (d) => ({ ...d, trustMinutes: n }); },
+    () => { const c = ['17:00', '18:00', '19:30', '20:00', '21:15'][random(5)]!; return (d) => night(c, d); },
+    () => { const u = (['ask', 'just-play', 'either'] as const)[random(3)]!; return (d) => ({ ...d, unlisted: u }); },
+    () => { const kind = (['closed', 'ask', 'just-play', 'play', 'either', 'school'] as const)[random(6)]!; return (d) => ({ ...d, sites: [...d.sites.filter((s) => s.domain !== 'one.example'), { domain: 'one.example', path: null, kind }] }); },
+  ];
+  let [refused, shutting, differed] = [0, 0, 0];
+  const shuts = (change: (d: RulesDraft) => RulesDraft): boolean => change(drafts.juniper).sites.some((s) => s.domain === 'one.example' && s.kind === 'closed');
+  for (let i = 0; i < 60; i++) {
+    if (i % 5 === 4) [alex, sam] = [await parent('Alex'), await parent('Sam')]; // A sign-in lasts 30 days.
+    const make = pick[i % pick.length]!;
+    const changes = [make(), make()] as const;
+    const ends: string[] = [];
+    for (const order of [[0, 1], [1, 0]] as const) {
+      clock.now += day;
+      await save(alex, drafts.juniper); // Tomorrow starts from the same place.
+      clock.now += day;
+      const morning = plain((await held())!);
+      expect(morning).toEqual(drafts.juniper);
+      for (const n of order) try { await save(n ? sam : alex, changes[n](plain((await held())!)), 'today'); } catch (e) { expect(e).toEqual(failsAs('bad-request', 'start tomorrow')); refused += 1; }
+      ends.push(JSON.stringify([...linesOf(plain((await held())!))].sort()));
+    }
+    if (changes.some(shuts)) { shutting += 1; if (ends[0] !== ends[1]) differed += 1; } else expect(ends[0], String(i)).toBe(ends[1]);
+  }
+  console.log('PAIRS', JSON.stringify({ pairs: 60, withAShut: shutting, ofThoseDiffered: differed, refusedAsTighter: refused }));
+}, 120_000);
+
+test('600 random presses by two parents', async () => {
+  const { alex, sam, blue, clock, control, newest } = await nextDay();
+  let seed = 20261223;
+  const random = (n: number): number => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
+  const tally = { shutAtOnce: 0, days: 0, tomorrow: 0, today: 0, tooTight: 0, withOthersWaiting: 0, shownThoughItLost: 0, gifts: 0, notTheirsToTakeBack: 0 };
+  const wishes = new Map<string, Map<string, string | null>>();
+  const gifts = new Map<string, string>();
+  let last = '';
+  const change = (d: RulesDraft): RulesDraft => {
+    const site = ['one', 'two'][random(2)] + '.example';
+    switch (random(5)) {
+      case 0: return fun([30, 45, 60, 75][random(4)]!, d);
+      case 1: return { ...d, trustMinutes: [10, 20, 30][random(3)]! };
+      case 2: return { ...d, unlisted: (['either', 'just-play', 'ask'] as const)[random(3)]! };
+      case 3: return night(['18:00', '19:00', '20:00'][random(3)]!, d);
+      default: return { ...d, sites: [...d.sites.filter((s) => s.domain !== site), ...(random(3) ? [{ domain: site, path: null, kind: (['school', 'play', 'closed'] as const)[random(3)]! }] : [])] };
+    }
+  };
+  for (let i = 0; i < 600; i++) {
+    clock.now += (5 + random(45)) * minute;
+    const [name, who] = random(2) ? ['Alex', alex] as const : ['Sam', sam] as const;
+    const now = await control();
+    const today = plain(now.rules[0]!);
+    if (now.day !== last) { last = now.day; tally.days += 1; wishes.clear(); gifts.clear(); }
+    const top = await newest();
+    const what = random(10);
+    if (what < 5) { await who.call('saveRules', { childId: 'juniper', basedOn: top.version, from: 'tomorrow', draft: change(plain(top)) }); tally.tomorrow += 1; }
+    else if (what < 8) {
+      try { await who.call('saveRules', { childId: 'juniper', basedOn: top.version, from: 'today', draft: change(today) }); tally.today += 1; if (now.rules.length === 2) tally.withOthersWaiting += 1; } catch (e) { expect(e).toEqual(failsAs('bad-request', 'start tomorrow')); tally.tooTight += 1; }
+    } else if (what === 8) { await who.call('press', { childId: 'juniper', id: 'g' + i, press: give(5) }); gifts.set('g' + i, name); tally.gifts += 1; }
+    else { const [id, giver] = [...gifts][random(gifts.size || 1)] ?? []; if (id) { const taken = who.call('takeBack', { childId: 'juniper', orderId: id }); if (giver === name) { await taken; gifts.delete(id); } else { await expect(taken).rejects.toEqual(failsAs('forbidden')); tally.notTheirsToTakeBack += 1; } } }
+
+    const after = await control();
+    const held = (await blue.call('myRules', {})).rules;
+    // 1. No line of today's is ever tighter than it was a moment ago.
+    const lines = linesOf(plain(held[0]!));
+    const [a, b] = [linesOf(today), lines];
+    for (const line of new Set([...a.keys(), ...b.keys()])) if (a.get(line) !== b.get(line)) {
+      const shut = line.startsWith('site ') && freedom(plain(held[0]!), line, last)[0] === 0;
+      expect(shut || !isTighter(today, plain(held[0]!), line, last), line).toBe(true);
+      if (shut) tally.shutAtOnce += 1;
+    }
+    // 2. What waited still waits.
+    if (now.rules.length === 2) expect(after.rules).toHaveLength(2);
+    // 3. Each parent's last word on each line for tomorrow is on the page, under the right name.
+    const waiting = after.rules.length === 2 ? linesOf(plain(after.rules[1]!)) : null;
+    const before = linesOf(plain(now.rules.at(-1)!));
+    if (waiting) for (const line of new Set([...waiting.keys(), ...before.keys()])) if (waiting.get(line) !== before.get(line)) wishes.set(line, new Map([...[...wishes.get(line) ?? []].filter(([n]) => n !== name), [name, waiting.get(line) ?? null]]));
+    const expected = [...wishes].flatMap(([line, said]) => {
+      const [by, is] = [...said].at(-1)!;
+      const other = [...said].find(([n]) => n !== by);
+      const instead = other && other[1] !== is ? { by: other[0], is: other[1] } : null;
+      const wasToday = lines.get(line) ?? null;
+      return is === wasToday && !instead ? [] : [{ line, was: wasToday, is, by, instead }];
+    });
+    tally.shownThoughItLost += expected.filter((e) => e.instead).length;
+    const by = (x: { line: string }, y: { line: string }) => (x.line < y.line ? -1 : 1);
+    expect((after.changes?.tomorrow ?? []).map(({ at: _at, ...c }) => c).sort(by)).toEqual(expected.sort(by));
+    // 4. Every gift its giver left alone is still there.
+    expect(after.orders.map((o) => o.order.id).filter((id) => gifts.has(id)).sort()).toEqual([...gifts.keys()].sort());
+  }
+  console.log('RANDOM', JSON.stringify(tally));
+  expect(tally.days).toBeGreaterThan(8);
+}, 120_000);
--- /dev/null
+++ b/parent/test/disagree-page.test.ts
@@ -0,0 +1,46 @@
+import type { LineChange, RulesDraft } from '@leftajar/contract';
+import { expect, test } from 'vitest';
+import { drawTime } from '../src/cards.ts';
+import { changeWords } from '../src/say.ts';
+import { setSite, siteSaves } from '../src/saving.ts';
+import { createSender } from '../src/sender.ts';
+import { drafts, ready } from '../../server/test/control/helpers.ts';
+
+const fun = (n: number, d: RulesDraft = drafts.juniper): RulesDraft => ({ ...d, days: { ...d.days, school: { ...d.days.school, funMinutes: n } } });
+
+test('the page\'s own two saves still both get through, with a tighter limit waiting', async () => {
+  const { alex, sam, blue, clock, control } = await ready();
+  clock.now += 86_400_000;
+  await sam.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: fun(45) });
+  const site = { domain: 'maths.example', path: null };
+  for (const step of siteSaves(alex.call, await control(), [setSite(site, 'school')], 'today')) await step();
+  const held = (await blue.call('myRules', {})).rules;
+  expect(held.map((r) => [r.startsOn, r.days.school.funMinutes, r.sites.some((s) => s.domain === site.domain)])).toEqual([['2026-12-09', 60, true], ['2026-12-10', 45, true]]);
+});
+
+test('a changed line reads as a sentence with both names', () => {
+  const one = (more: Partial<LineChange>): string => changeWords({ line: 'days.school.funMinutes', was: '60', is: '45', by: 'Sam', at: '2026-12-09T17:00:00.000Z', instead: { is: '15', by: 'Alex' }, ...more });
+  expect(one({})).toBe('Fun on school days: 45 min, was 1 h (Sam). Alex chose 15 min.');
+  expect(one({ is: '60' })).toBe('Fun on school days: stays 1 h (Sam). Alex chose 15 min.');
+  expect(one({ line: 'nights.other.laptopCloses', was: 'null', is: '21:00', instead: null })).toBe('Homework shuts on other nights: 21:00, was any time (Sam).');
+  expect(one({ line: 'site youtube.com/shorts', was: null, is: 'closed', instead: null })).toBe('youtube.com/shorts: shut, was on no list (Sam).');
+});
+
+test('the card says what is coming, and who wanted what', async () => {
+  const { alex, sam, clock, control } = await ready();
+  clock.now += 86_400_000;
+  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: fun(15) });
+  await sam.call('saveRules', { childId: 'juniper', basedOn: 2, from: 'tomorrow', draft: fun(45) });
+  const card = drawTime({ childId: 'juniper', name: 'Juniper', control: await control(), laptops: [] }, new Date(clock.now).toISOString(), 'Europe/London', undefined).text;
+  expect(card).toContain('Changed for tomorrow');
+  expect(card).toContain('Fun on school days: 45 min, was 1 h (Sam). Alex chose 15 min.');
+});
+
+test('the other parent is told whose gift it is, not that it was answered already', async () => {
+  const { alex, sam } = await ready();
+  await alex.call('press', { childId: 'juniper', id: 'g', press: { kind: 'give', minutes: 15 } });
+  // Worded as the card words its refusals.
+  const sender = createSender(() => undefined, () => undefined, (e) => (e.code === 'conflict' ? 'This has been answered already. Nothing was changed.' : null));
+  expect(await sender.start([() => sam.call('takeBack', { childId: 'juniper', orderId: 'g' })])).toBe(false);
+  expect(sender.why).toBe('Home would not do this: Alex gave this, so only Alex can take it back. You can stop fun, or shut the site');
+});
```

## Listing 2: what today's code does

```ts
import type { RulesDraft } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { checking, drafts, give, minute, ready } from './helpers.ts';
const fun = (n: number, d: RulesDraft = drafts.juniper): RulesDraft => ({ ...d, days: { ...d.days, school: { ...d.days.school, funMinutes: n } } });
test('one evening, two parents, as it is now', async () => {
  const { alex, sam, blue, clock, control } = await ready();
  const seen: number[] = [];
  const look = async () => { seen.push((await blue.call('myRules', {})).rules[0]!.days.school.funMinutes); };
  await look();
  for (let i = 0; i < 8; i++) {
    clock.now += minute;
    await (i % 2 ? sam : alex).call('saveRules', { childId: 'juniper', basedOn: i + 1, from: 'today', draft: fun(i % 2 ? 60 : 15) });
    await look();
  }
  console.log('EVENING fun minutes for today, a minute apart:', seen.join(' '));
  expect(new Set(seen).size).toBe(2);
});
test('a take back of the other parent\'s gift, as it is now', async () => {
  const { alex, sam, blue, control } = await ready();
  await alex.call('press', { childId: 'juniper', id: 'g', press: give(15) });
  await blue.call('checkIn', checking({ done: [{ id: 'g', at: new Date().toISOString(), result: 'done' }] }));
  await sam.call('takeBack', { childId: 'juniper', orderId: 'g' });
  const reply = await blue.call('checkIn', checking());
  const c = await control();
  console.log('TAKEBACK child orders', JSON.stringify(reply.orders), 'names Sam:', JSON.stringify(reply).includes('Sam'), '| parent sees orders', JSON.stringify(c.orders), 'takenBack', JSON.stringify(c.takenBack ?? null));
});
test('two parents notice two gifts and each takes back the other\'s, as it is now', async () => {
  const { alex, sam, blue } = await ready();
  await alex.call('press', { childId: 'juniper', id: 'a', press: give(15) });
  await sam.call('press', { childId: 'juniper', id: 's', press: give(15) });
  await alex.call('takeBack', { childId: 'juniper', orderId: 's' });
  await sam.call('takeBack', { childId: 'juniper', orderId: 'a' });
  console.log('CROSSED gifts left:', (await blue.call('checkIn', checking())).orders.length);
});
test('first save of two is cut off, as it is now', async () => {
  const { alex, sam, control } = await ready();
  await sam.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: fun(45) });
  await alex.call('saveRules', { childId: 'juniper', basedOn: 2, from: 'today', draft: { ...drafts.juniper, sites: [...drafts.juniper.sites, { domain: 'new.example', path: null, kind: 'school' }] } });
  console.log('CUTOFF held:', (await control()).rules.map((r) => [r.version, r.startsOn, r.days.school.funMinutes, r.savedBy].join('/')).join(' '));
});
```
