# Two parents who disagree: rules, changes, corrections

23 December 2026. Alex and Sam are invented parents, Juniper an invented child. **PROVEN** = run on a desktop computer against our real server code with made-up data, or "(read)" where I only read our code. **DOCUMENTED** = a page says so. **GUESS** = my judgement. Nothing has been tried on a Chromebook, a real phone or two real people. Paths are under `leftajar-next/trial/`.

## 1. The answer

Both parents have the same power. There is no main parent, no approval and no vote. **What decides is which day it is about.**

| About | Rule | How the one who disagrees gets their way |
|---|---|---|
| **Today** | First answer wins. Time one parent gave stands: only the giver can take it back or cut it short | "Stop fun". It works at once and carries their name |
| **From tomorrow** | Last save wins. Fun and homework limits never get tighter today | Change them again before 04:00 |
| **A day that has been** ("was that homework?") | The kinder answer stands. A correction can only give minutes back | They talk. The software does not judge it |
| **How much is watched** | House rule, not software: more needs both, and either may turn the pictures off alone | Section 6 |

In one line: **kinder counts now, tighter waits for morning, and a stop has a name on it.**

**To build:**

1. Take `two-RT13.patch`, already built and saved. It says who changed limits (to both parents and the child) and removes the "take minutes" choice.
2. Add the change in section 5: **three checks on the server and one line on the ask card. 27 lines added, 3 removed, in three files.** No new table, call, message or screen.
3. Take `two-NP6.patch`, also built. Without it a dropped connection can lose the other parent's limits.

## 2. Why anything must change

The design says first answer wins. Today the loser has quiet ways round it. **The frozen copy, with or without RT13, fails the same nine of the twelve tests in section 11.** Some of the nine only expect the new rule. These five show the harm:

| What I did | What happens now (with RT13 as well) | Mark |
|---|---|---|
| Sam says yes to 20 minutes. Alex is refused a no, then takes the gift back | Fun goes from 80 to 60. Juniper's laptop is still told "Sam said yes" | PROVEN, W1 |
| All 24 orders of: Sam yes, Alex no, Alex takes back, Alex sets 0 from today | **24 of 24 end below what the first answer promised** | PROVEN, W4 |
| Both give 15, both notice, each tries to undo the other's | Juniper has neither gift | PROVEN, W2 |
| Alex sets fun to 0 "from today" | Saved | PROVEN, W3 |
| Sam lets fun go on until 21:00. Alex sends "until 17:05" | Saved. At 20:30 the game is shut | PROVEN, W9 |

The last one needs a hand-made call, or two taps at the same moment: the page re-reads first and only offers a later time (read, `parent/src/sheets/give.ts`).

"Was it homework?" already works: all 6 orders give one result, unless "take minutes" is on. Then it depends on who tapped first (PROVEN, W5). RT13 removes the choice from the page. The server would still accept it from a hand-made call.

## 3. Exact behaviour

"Mine" is section 5. "RT13" is the saved patch.

### Today

| What happens | Result | From |
|---|---|---|
| Juniper asks. Sam says yes, Alex says no | Sam's yes. Alex is told it was already answered | Already there |
| Alex taps "Take back" on Sam's minutes, or on Sam's "fun until" | **Refused:** "Sam gave this, so only Sam can take it back. You can use Stop fun" | Mine |
| Alex sets "fun until" earlier than Sam's | **Refused:** "Sam already let fun go on later than that. To stop it sooner, use Stop fun". Later is allowed | Mine |
| Sam takes back their own gift | Works | Already there |
| Alex stops fun | Works at once. Sam's minutes are not taken | Already there |
| Sam lifts Alex's stop | Works. Lifting is the kind direction | Already there |
| Sam opened a site and Alex thinks it is a bad one | Alex can take it back, or shut it from today. A bad site is about safety, not fairness | Already there |
| Alex said no at 17:00. Juniper asks again | The new card says **"Alex said no at 17:00. “After tea”"**. For a site, any page of that host counts. Sam may still say yes | Mine |

### From tomorrow

| What happens | Result | From |
|---|---|---|
| Alex cuts fun "from today" | **Refused:** "This can start tomorrow, not today. For less fun today, use Stop fun". The edits stay on the sheet | Mine |
| What counts as tighter today | Fewer fun or free minutes, a later start or earlier end for fun or homework, and calling off a snow day the other parent gave. Any change to "For school" after the free minutes, or to "a site on no list", waits too, so this check never has to know which is stricter | Mine |
| Kinder limits, a snow day, any change to sites | May start today | Already there |
| Alex types 240 for 45, from today | Alex can put it back today, down to what the day began with | Mine |
| Sam opens the front page that day | "Alex changed limits or sites at 17:00. They start tomorrow." | RT13 |
| Sam looks later | Under the limits: "Last changed by Alex", with date and time. "That may have been a site." | RT13 |
| Juniper | "Alex changed your limits, from Thursday 10 December." | RT13 |
| Both save at once | The second is told, and sees their own changes on top of the first's | Already there |
| They keep changing it back | The last one before 04:00 counts. The software stays out of it | By choice |

### A day that has been

| What happens | Result | From |
|---|---|---|
| Alex says own interest, Sam says school | School, in either order | Already there |
| Both give the time back | Once, never more than was used | Already there |
| Alex takes minutes off a later day | Not offered | RT13 |
| It should be different next time | That is a limit, so tomorrow, or a site, which either may list | Already there |

### What the child meets

- The other parent cannot take away time you were given. They can pause it with Stop, and your own page names them.
- A change of limits never cuts today's fun short.
- A site can still be shut during the day.

## 4. Evidence

All runs on 23 December, one worker, on the frozen copy plus RT13 plus section 5.

| Run | Result | Mark |
|---|---|---|
| The twelve tests of section 11 | 12 pass. On the frozen copy, and with RT13 alone, 9 fail | PROVEN |
| Contract, server and parent tests | 216 of 216, before the last comment-only edit | PROVEN |
| Extension tests and section 11 again, after it | 158 of 158 | PROVEN |
| Type check | All pass | PROVEN |
| Built parent page in desktop Chromium: a script for this job (4 checks), `mended-browser.ts` (26), `control-browser.ts` | All pass | PROVEN |
| With NP6 as well: server control tests and the page's judge test | 91 of 91, types pass | PROVEN |
| 400 made-up saves of fun minutes and sites by two parents over 20 days (W8) | Today never fell below what the other parent last left, and no site change was refused | PROVEN |
| Break each of 13 conditions on purpose and rerun | All 13 caught by at least one test | PROVEN |

Outside our code:

- Apple sends a child's request to the organiser and every parent, and says "only one adult needs to manage the purchases and requests" ([Apple, 15 September 2026](https://support.apple.com/en-gb/105055), opened 23 December). DOCUMENTED. So "first answer wins" is ordinary. The page does not say what the second parent sees.
- In the part I could read, Google's page on time limits says nothing about two parents who set different ones ([no date shown](https://support.google.com/families/answer/7103340), opened 23 December). So I claim nothing about Family Link.

## 5. The change

Apply `two-RT13.patch`, then this (`patch -p1`), then `two-NP6.patch`. All three go on cleanly in that order (PROVEN). This one also goes on the frozen copy alone (dry run; not tested that way).

```diff
--- a/server/src/control/orders.ts
+++ b/server/src/control/orders.ts
@@ -22,6 +22,10 @@
       throw new ApiError('conflict', 'That id was used for something else');
     }
     const what = asOrder(core, childId, pressed);
+    // A laptop obeys the newest "fun until", so an earlier one from the other parent would undo a yes.
+    const longer = what.kind === 'fun-until' && all<Row>(core.db, 'SELECT * FROM orders WHERE child_id = ? AND by_parent <> ? AND taken_back_at IS NULL AND ends_at > ?', childId, by, Date.parse(what.to))
+      .find((row) => open<Kept>(core, row.sealed, about(childId, row.id)).what.kind === 'fun-until');
+    if (longer) throw new ApiError('bad-request', `${longer.by_parent} already let fun go on later than that. To stop it sooner, use Stop fun`);
     add(core, by, childId, id, what, pressed);
     record(core, parent(by), 'pressed', childId, describe(core, what));
   });
@@ -69,6 +73,8 @@
     const { what } = open<Kept>(core, row.sealed, about(childId, orderId));
     // It would leave a correction on show that no longer moved anything.
     if (what.kind === 'correct') throw new ApiError('conflict', 'A correction stays. Give minutes instead');
+    // Or "first answer wins" would mean nothing: the other parent could undo a yes, and the child would still read it. A site is different: it may be a bad one.
+    if ((what.kind === 'give' || what.kind === 'fun-until') && row.by_parent !== by) throw new ApiError('bad-request', `${row.by_parent} gave this, so only ${row.by_parent} can take it back. You can use Stop fun`);
     run(core.db, 'UPDATE orders SET taken_back_by = ?, taken_back_at = ? WHERE id = ?', by, core.now(), orderId);
     record(core, parent(by), 'took-back', childId, describe(core, what));
   });
--- a/server/src/control/rules.ts
+++ b/server/src/control/rules.ts
@@ -1,7 +1,7 @@
 import {
-  addDays, ApiError, builtInSites, closest, RulesDraft, whatIsWrongWith, type Input, type Rules, type SiteRule,
+  addDays, ApiError, builtInSites, closest, planFor, RulesDraft, whatIsWrongWith, type Input, type Rules, type SiteRule,
 } from '@leftajar/contract';
-import { close, dayNow, isSame, open, parent, type ControlCore } from './shared.ts';
+import { close, dayNow, endOfDay, isSame, open, parent, type ControlCore } from './shared.ts';
 import { all, get, run, transaction } from '../db.ts';
 import { childNamed } from '../laptops.ts';
 import { iso, record } from '../core.ts';
@@ -78,7 +78,22 @@
   if (wrong) throw new ApiError('bad-request', wrong);
 }
 
+/**
+ * Today may be made kinder, never tighter: a parent who wants less today presses "Stop fun", which has a name on it. Tighter limits
+ * wait for the next 04:00. A parent's own save of today is left out, so that they can put a slip right.
+ */
+function mustNotTighten(core: ControlCore, by: string, childId: string, today: string, draft: RulesDraft): void {
+  const row = get<Row>(core.db, 'SELECT * FROM rules WHERE child_id = ? AND starts_on <= ? AND (saved_at < ? OR saved_by <> ?) ORDER BY version DESC LIMIT 1',
+    childId, today, endOfDay(addDays(today, -1), core.household.timeZone), by);
+  if (!row) return; // The first limits of all.
+  const began = draftOf(core, row);
+  const [was, is] = [planFor(began, today), planFor(draft, today)];
+  const never = '99:99';
+  if (is.funMinutes < was.funMinutes || is.funOpens > was.funOpens || (is.laptopOpens ?? '') > (was.laptopOpens ?? '') || is.funCloses < was.funCloses || (is.laptopCloses ?? never) < (was.laptopCloses ?? never)
+    || draft.trustMinutes < began.trustMinutes || draft.schoolPastTrust !== began.schoolPastTrust || draft.unlisted !== began.unlisted) throw new ApiError('bad-request', 'This can start tomorrow, not today. For less fun today, use Stop fun');
+}
 function add(core: ControlCore, by: string, childId: string, basedOn: number, startsOn: string, draft: RulesDraft, before: RulesDraft | undefined): Rules {
+  if (startsOn === dayNow(core)) mustNotTighten(core, by, childId, startsOn, draft);
   // After a restored backup a laptop may hold newer rules than we do. Ours must still be the higher, or it would never take them.
   const { held } = get<{ held: number | null }>(core.db,
     'SELECT MAX(rules_version) AS held FROM check_ins JOIN laptops ON laptops.id = laptop_id WHERE child_id = ? AND rules_version < ?', childId, highestBelieved)!;
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -100,10 +100,13 @@
     const sender = senders.get(ask.id);
     const busy = sender?.state === 'busy' && 'disabled';
     const what = ask.kind === 'time' ? askWhat(ask.minutes) : siteWords({ domain: new URL(ask.url).hostname.replace(/^www\./, ''), path: null });
+    // To the same thing, today. A child may ask again: this is for the parent.
+    const topic = (a: Ask): string => (a.kind === 'time' ? '' : new URL(a.url).hostname.replace(/^www\./, ''));
+    const no = child.control.asks.findLast((a) => a.answer?.says === 'no' && topic(a.ask) === topic(ask))?.answer;
     const yes = ask.kind === 'time' ? html`<button class="main" data-do="yes" data-ask="${ask.id}" ${busy}>${busy ? 'Sending' : 'Give ' + minutesOf(ask.minutes)}</button><button data-do="yes-but" data-ask="${ask.id}" aria-label="Another amount for ${child.name}" ${busy}>Other</button>`
       : html`<button class="main" data-do="yes-but" data-ask="${ask.id}">Look and answer</button>`;
     return html`<div class="asking" data-key="${ask.id}"><p><b>${child.name}</b> asks for <b>${what}</b> <small>${sayWhen(ask.at, Date.parse(at), timeZone)}</small></p>
-      ${ask.words && html`<p class="quote">“${ask.words}”</p>`}<div class="buttons">${yes}<button class="quiet" data-do="no" data-ask="${ask.id}" aria-label="Say no to ${child.name}" ${busy}>No</button></div>
+      ${ask.words && html`<p class="quote">“${ask.words}”</p>`}${no && html`<p><b>${no.by} said no</b> at ${clockAt(no.at, timeZone)}.${no.note && ` “${no.note}”`}</p>`}<div class="buttons">${yes}<button class="quiet" data-do="no" data-ask="${ask.id}" aria-label="Say no to ${child.name}" ${busy}>No</button></div>
       ${sender?.why && html`<p class="alarm" role="alert">${sender.why} ${sender.state === 'lost' && html`<button data-do="ask-again" data-ask="${ask.id}">Try again</button>`}</p>`}</div>`;
   })}</section>`;
 }
--- a/server/test/control/orders.test.ts
+++ b/server/test/control/orders.test.ts
@@ -50,8 +50,9 @@
   await expect(alex.call('press', { ...tap, press: give(30) })).rejects.toEqual(failsAs('conflict'));
   await expect(sam.call('press', tap)).rejects.toEqual(failsAs('conflict'));
   await expect(alex.call('press', { ...tap, childId: 'rowan' })).rejects.toEqual(failsAs('conflict'));
-  await sam.call('takeBack', { childId: 'juniper', orderId: 'order-1' });
-  await sam.call('takeBack', { childId: 'juniper', orderId: 'order-1' });
+  await expect(sam.call('takeBack', { childId: 'juniper', orderId: 'order-1' })).rejects.toEqual(failsAs('bad-request', 'only Alex can take it back'));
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
--- a/parent/test/mended-browser.ts
+++ b/parent/test/mended-browser.ts
@@ -154,7 +154,7 @@
   assert.match(await p.locator('main').innerText(), /Not on the laptop yet|waiting for the laptop/, 'nothing says the laptop does not have it');
 });
 await check('I taken back, laptop has not heard', () => home(eve, (d) => { d.days.holiday.funMinutes = 60; }), async (h) => {
-  await h.plays('2026-12-22T15:00:00Z', 60); await h.sam('press', { childId: 'juniper', id: randomUUID(), press: { kind: 'give', minutes: 60 } }); await h.hear();
+  await h.plays('2026-12-22T15:00:00Z', 60); await h.alex('press', { childId: 'juniper', id: randomUUID(), press: { kind: 'give', minutes: 60 } }); await h.hear();
   const p = await h.open('Alex'); say('before:', await time(p));
   await btn(p, 'Take back: 1 h more fun').click(); await p.waitForTimeout(800);
   say('after:', await time(p), '| Changed today shown:', await p.getByRole('region', { name: 'Changed today' }).count(), '| the laptop has not checked in since');
```

**Joining it.**

- Of the 60 other saved `two-*.patch` files, 52 go on both with and without this change. `two-NC5` then needs one import line joined by hand. The other 7 do not go on over RT13 in the first place. Each was tried alone, dry run. PROVEN.
- `TUNE-QUEUE.md` T15.1 has its own "said no" line for the ask card. Keep one. Its line matches the whole address (read, `tune/15.md`), so another page of the same site shows nothing. This one matches the host.
- `TEST-PLAN.md`: U53 and V77 save 0 minutes from today and must now expect a refusal. U67 needs the giver to take back.
- It does the other-parent half of `redteam/24.md` Fix 7 by refusing instead. Telling the child when a giver takes back their own is still unbuilt.

## 6. What the parents must do

1. Each signs in under their own name. With a shared name every rule here means nothing.
2. Each has their own administrator account, so either can take the pictures off alone (the steps are in RT13's `INSTALL.md`; not tried). That also lets either change the other's account.
3. Say to each other: "If one of us said no, the other has a word first." The card shows the no. It does not stop anybody.
4. If you take back your own gift, tell the child.

If one parent is afraid of the other, this is the wrong tool: see `redteam/13.md`, step 13 and Fix 7.

**Two open questions.** My suggestion first.

- May limits get tighter the same day? **No, use Stop fun.** If yes, leave out `mustNotTighten`. RT13 still tells everybody who did it.
- May one take back minutes the other gave? **No.** If yes, leave out the two checks in `orders.ts`.

## 7. What it costs

- 27 lines, 3 removed. Nothing to run or pay for. One more small read when limits are saved from today, or "fun until" is pressed.
- Privacy: nothing new is collected or sent.
- Undo: take the lines out. No stored data changes shape.
- One existing server test file and one browser check had a parent taking back the other's gift. They now have the giver do it.

## 8. How to prove it

1. Save section 11 as `server/test/control/disagree.test.ts`. Run `npx vitest run server/test/control/disagree.test.ts --silent=false --maxWorkers=1` before and after.
2. Two real phones, made-up child, ten minutes: each parent says a different thing about one ask, one limit and one session. Pass: both can say what the child has now and who decided, without asking each other. **Not done.**
3. After four weeks of 0.2, ask each parent alone "Did anything the other did here surprise you?", and the child "Did your time ever go down and you did not know why?" A yes is the only good reason to build more.

## 9. What it gives up

- **A parent cannot quietly tighten today.** They must press Stop fun and be named.
- **Homework hours cannot be brought forward tonight at all.** Stop fun does not touch homework, so the refusal's advice does not fit that case. It waits for tomorrow.
- **"Tomorrow" is the next 04:00, not a day's notice.** A cut saved at night is in force by morning, perhaps before the other parent looks.
- **A mistaken gift by the other parent cannot be removed.** If Sam gives 60 for 15 and is out of reach, Alex can only stop fun, which also stops the time the child had anyway.
- **A slip can get stuck.** If Alex types 240 and Sam then saves anything for today, even a site, neither Sam's save nor the slip lets Alex lower it until tomorrow. Stop fun works.
- **"Take back" is still drawn beside the other parent's gift,** then refuses. Hide it only if somebody trips on it.
- **Sites are not covered.** Either parent can turn a homework site into fun, shut one, or take back the other's yes to a site. The child's answer then still reads "said yes".
- **The front page names only the last to save, on that day only.** If Alex cuts limits and Sam then adds a site, it says Sam. Nothing rings.
- A gift can still be given twice (T15.1, and W2 leaves both). Each can take back their own.
- The checks live on the server. Whoever runs it can go round them.

## 10. Left out on purpose

| Idea | Why not |
|---|---|
| Both must approve | It blocks kind changes too, and doing nothing becomes a veto |
| Whoever is on duty decides, or a rota | Out of date the first time plans change |
| A main parent | There are two of them |
| Notes or chat between parents | They have phones |
| A pop-up when the other changes something | It trains them to police each other |
| Before and after, with Undo | One more way to undo the other |
| Counts of who gave more or said no | A score sheet for the next row |
| Averaging the two answers | Nobody chose the result, so nobody can explain it to the child |

## 11. The test, whole

W6 only prints: it shows the loss that NP6 mends, which needs NP6's one-call save to avoid.

```ts
import { decide } from '@leftajar/rules';
import { planFor, pot, readable, rulesFor, type RulesDraft } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { at, checking, claim, counts, drafts, failsAs, give, ready } from './helpers.ts';

const morning = Date.parse(at('17:00', '2026-12-09')); // The day after the limits began: the first day has nothing to be tighter than.
const ask = { kind: 'time' as const, id: 'ask-1', at: at('16:59', '2026-12-09'), words: null, minutes: 20 };
const yes = { askId: 'ask-1', says: 'yes' as const, note: null, minutes: 20, open: null };
const no = { askId: 'ask-1', says: 'no' as const, note: null, minutes: null, open: null };
const school = (more: Partial<RulesDraft['days']['school']>): RulesDraft => ({ ...drafts.juniper, days: { ...drafts.juniper.days, school: { ...drafts.juniper.days.school, ...more } } });
type Ready = Awaited<ReturnType<typeof ready>>;
async function nextDay() {
  const r = await ready();
  r.clock.now = morning;
  return r;
}
const funLeft = async ({ control }: Ready): Promise<number> => { const c = await control(); return pot(rulesFor(c.rules, c.day)!, c.day, readable(c.orders.map((o) => o.order)), c.used).funLeft / 60; };
const orders = <T>(all: readonly T[]): T[][] => (all.length < 2 ? [[...all]] : all.flatMap((x, i) => orders([...all.slice(0, i), ...all.slice(i + 1)]).map((rest) => [x, ...rest])));

test('W1 a yes from one parent cannot be undone by the other with Take back', async () => {
  const r = await nextDay();
  await r.blue.call('ask', ask);
  await r.sam.call('answerAsk', yes);
  await expect(r.alex.call('answerAsk', no)).rejects.toEqual(failsAs('conflict', 'Sam has already said yes'));
  const gift = (await r.control()).orders[0]!.order.id;
  const tookBack = await r.alex.call('takeBack', { childId: 'juniper', orderId: gift }).then(() => 'done', (e: Error) => e.message);
  await r.blue.call('checkIn', checking());
  const heard = await r.blue.call('checkIn', checking());
  const seen = await r.control();
  console.log('W1', JSON.stringify({ tookBack, funLeft: await funLeft(r), childStillReads: heard.askAnswers.map((a) => a.by + ' said ' + a.says), ordersOnBothPages: seen.orders.length, takenBackShown: seen.takenBack ?? 'nothing' }));
  expect(await funLeft(r)).toBe(80);
  await r.sam.call('takeBack', { childId: 'juniper', orderId: gift }); // The giver may.
  expect(await funLeft(r)).toBe(60);
});

test('W2 both give, both notice, both undo: nobody ends with less than one gift', async () => {
  const r = await nextDay();
  await r.alex.call('press', { childId: 'juniper', id: 'a', press: give(15) });
  await r.sam.call('press', { childId: 'juniper', id: 's', press: give(15) });
  await Promise.allSettled([r.alex.call('takeBack', { childId: 'juniper', orderId: 's' }), r.sam.call('takeBack', { childId: 'juniper', orderId: 'a' })]);
  console.log('W2 fun left', await funLeft(r), 'of 60');
  expect(await funLeft(r)).toBeGreaterThanOrEqual(75);
});

test('W3 limits cannot get tighter today, by any of the settings, but may tomorrow, and may get kinder at once', async () => {
  const r = await nextDay();
  const save = (draft: RulesDraft, from: 'today' | 'tomorrow', basedOn = 1) => r.alex.call('saveRules', { childId: 'juniper', basedOn, from, draft });
  const early = { ...drafts.juniper, nights: { beforeSchool: { funCloses: '17:30', laptopCloses: null }, other: drafts.juniper.nights.other } };
  const night = { ...drafts.juniper, nights: { beforeSchool: { ...drafts.juniper.nights.beforeSchool, laptopCloses: '19:30' }, other: drafts.juniper.nights.other } };
  const tries: [string, RulesDraft][] = [['0 minutes', school({ funMinutes: 0 })], ['opens later', school({ funOpens: '18:00' })], ['shuts earlier', early], ['homework shuts', night], ['trust', { ...drafts.juniper, trustMinutes: 5 }], ['ask first', { ...drafts.juniper, unlisted: 'ask' }],
    ['uses fun', { ...drafts.juniper, schoolPastTrust: 'uses-fun' }], ['homework opens later', school({ laptopOpens: '17:30' })]];
  const before = decide({ rules: (await r.control()).rules[0]!, now: at('17:00', '2026-12-09'), url: 'https://game.example/', orders: [], used: null, claim: null });
  const got = await Promise.all(tries.map(async ([name, draft]) => [name, await save(draft, 'today').then(() => 'SAVED', (e: Error) => e.message)]));
  console.log('W3', JSON.stringify({ gameBefore: before.shut, got }));
  expect(got.map(([, said]) => said)).toEqual(tries.map(() => 'This can start tomorrow, not today. For less fun today, use Stop fun'));
  expect((await r.control()).rules.map((x) => x.version)).toEqual([1]);
  expect(await save(school({ funMinutes: 0 }), 'tomorrow')).toMatchObject({ version: 2, startsOn: '2026-12-10' });
  expect(await funLeft(r)).toBe(60);
  // Kinder starts at once: more free minutes, a snow day (120 minutes, not 60). Calling the snow day off again is tighter for the other parent.
  await save({ ...drafts.juniper, trustMinutes: 45 }, 'today', 2);
  const snow = { ...drafts.juniper, trustMinutes: 45, calendar: { ...drafts.juniper.calendar, chosen: [{ date: '2026-12-09', type: 'holiday' as const }] } };
  await save(snow, 'today', 3);
  expect(await funLeft(r)).toBe(120);
  await expect(r.sam.call('saveRules', { childId: 'juniper', basedOn: 4, from: 'today', draft: { ...drafts.juniper, trustMinutes: 45 } })).rejects.toEqual(failsAs('bad-request', 'not today'));
});

test('W3b a slip made today can be put right today, down to what the day began with and no lower', async () => {
  const r = await nextDay();
  const save = (minutes: number, basedOn: number) => r.alex.call('saveRules', { childId: 'juniper', basedOn, from: 'today', draft: school({ funMinutes: minutes }) });
  await save(240, 1);
  await save(60, 2);
  expect(await funLeft(r)).toBe(60);
  await expect(save(45, 3)).rejects.toEqual(failsAs('bad-request', 'not today'));
  // A site may still be shut or opened from today.
  await r.sam.call('saveRules', { childId: 'juniper', basedOn: 3, from: 'today', draft: { ...school({ funMinutes: 60 }), sites: [...drafts.juniper.sites, { domain: 'nasty.example', path: null, kind: 'closed' }] } });
});

test('W4 in all 24 orders of yes, no, take back and tighten, what one parent gave today is never less because of the other', async () => {
  const table = new Map<string, number>();
  for (const order of orders(['sam yes', 'alex no', 'alex takes back', 'alex 0 today'] as const)) {
    const r = await nextDay();
    await r.blue.call('ask', ask);
    let samWon = false;
    for (const event of order) {
      const c = await r.control();
      if (event === 'sam yes') samWon = await r.sam.call('answerAsk', yes).then(() => true, () => false);
      if (event === 'alex no') await r.alex.call('answerAsk', no).catch(() => undefined);
      if (event === 'alex takes back') for (const o of c.orders) await r.alex.call('takeBack', { childId: 'juniper', orderId: o.order.id }).catch(() => undefined);
      if (event === 'alex 0 today') await r.alex.call('saveRules', { childId: 'juniper', basedOn: Math.max(...c.rules.map((x) => x.version)), from: 'today', draft: school({ funMinutes: 0 }) }).catch(() => undefined);
    }
    const key = `${samWon ? 'Sam answered first, promised 80' : 'Alex answered first, promised 60'}: left ${await funLeft(r)}`;
    table.set(key, (table.get(key) ?? 0) + 1);
  }
  console.log('W4', JSON.stringify([...table]));
  expect([...table.keys()].sort()).toEqual(['Alex answered first, promised 60: left 60', 'Sam answered first, promised 80: left 80']);
}, 120_000);

for (const taking of [true, false]) test(`W5 was it homework? every order gives the same minutes, with taking ${taking ? 'on' : 'off'}`, async () => {
  const results = new Set<string>();
  const all = orders(['alex own', 'alex take', 'sam school', 'sam give'] as const).filter((o) => o.indexOf('alex own') < o.indexOf('alex take') && o.indexOf('sam school') < o.indexOf('sam give'));
  for (const order of all) {
    const r = await ready();
    if (taking) await r.alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'today', draft: { ...drafts.juniper, mayTakeMinutes: true } });
    await r.blue.call('sendClaims', { claims: [claim()] });
    await r.blue.call('sendCounted', { minutes: [...counts(at('16:00'), 10, 'trust', { claimId: 'claim-1' }), ...counts(at('16:10'), 10, 'fun', { claimId: 'claim-1' })] });
    const span = { childId: 'juniper', deviceId: r.blue.deviceId, from: at('16:00'), to: at('16:20') };
    for (const event of order) {
      if (event === 'alex own') await r.alex.call('answer', { id: 'a', ...span, says: 'own-interest' });
      // The page asks for this only if nobody has said school yet. The server does not check.
      if (event === 'alex take' && !order.slice(0, order.indexOf(event)).includes('sam school')) await r.alex.call('correct', { id: 'ac', ...span, answerId: 'a', way: 'take', minutes: 10, day: '2026-12-09' }).catch(() => undefined);
      if (event === 'sam school') await r.sam.call('answer', { id: 's', ...span, says: 'school' });
      if (event === 'sam give') await r.sam.call('correct', { id: 'sc', ...span, answerId: 's', way: 'give-back', minutes: 10, day: '2026-12-08' });
    }
    const c = await r.control();
    const moved = readable(c.orders.map((o) => o.order)).flatMap((o) => (o.what.kind === 'correct' ? [`${o.what.minutes} on ${o.what.day.slice(8)}th`] : [])).sort();
    results.add(JSON.stringify({ trustUsed: c.used.trustSeconds / 60, moved }));
  }
  console.log('W5 taking', taking, all.length, 'orders:', [...results].join('  |  '));
  expect(results.size).toBe(taking ? 2 : 1);
}, 60_000);

test('W6 NP6 today: a site from today, cut off after the first save, loses the other parent\'s limits', async () => {
  const r = await nextDay();
  await r.sam.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: school({ funMinutes: 45 }) });
  await r.alex.call('saveRules', { childId: 'juniper', basedOn: 2, from: 'today', draft: { ...drafts.juniper, sites: [...drafts.juniper.sites, { domain: 'maths.example', path: null, kind: 'school' }] } });
  r.clock.now += 86_400_000;
  const c = await r.control();
  console.log('W6 Sam set 45. The next day it is', rulesFor(c.rules, c.day)!.days.school.funMinutes);
});

test('W3c limits saved yesterday for today are what today began with, and the other parent\'s kindness of today stands', async () => {
  const r = await ready();
  const save = (who: Ready['alex'], minutes: number, basedOn: number, from: 'today' | 'tomorrow') => who.call('saveRules', { childId: 'juniper', basedOn, from, draft: school({ funMinutes: minutes }) });
  await save(r.alex, 45, 1, 'tomorrow');
  r.clock.now = morning;
  await save(r.alex, 45, 2, 'today'); // As when a site is added today.
  await save(r.sam, 90, 3, 'today');
  await expect(save(r.alex, 45, 4, 'today')).rejects.toEqual(failsAs('bad-request', 'not today'));
  expect(await save(r.alex, 45, 4, 'tomorrow')).toMatchObject({ startsOn: '2026-12-10' });
  expect(await funLeft(r)).toBe(90);
  await save(r.sam, 45, 5, 'today'); // Sam may think again.
  expect(await funLeft(r)).toBe(45);
});

test('W7 the other parent may still lift a stop, close an opened site and hear who did what', async () => {
  const r = await nextDay();
  await r.alex.call('press', { childId: 'juniper', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  await r.sam.call('press', { childId: 'juniper', id: 'site', press: { kind: 'open-site', site: { domain: 'new.example', path: null }, as: 'play', to: at('20:00', '2026-12-09') } });
  await r.sam.call('takeBack', { childId: 'juniper', orderId: 'stop' });
  await r.alex.call('takeBack', { childId: 'juniper', orderId: 'site' });
  expect((await r.control()).orders).toEqual([]);
  await r.sam.call('press', { childId: 'juniper', id: 'later', press: { kind: 'fun-until', to: at('20:30', '2026-12-09') } });
  await expect(r.alex.call('takeBack', { childId: 'juniper', orderId: 'later' })).rejects.toEqual(failsAs('bad-request', 'Sam gave this'));
});

test('W8 400 made-up saves by two parents: today never drops below what the other parent last left, and a site for today is never refused', async () => {
  const r = await nextDay();
  const signIn = async () => ({ alex: await r.parent('Alex'), sam: await r.parent('Sam') });
  let who = await signIn();
  let seed = 17;
  const roll = (n: number): number => { seed = (seed * 48_271) % 2_147_483_647; return seed % n; };
  const count = { saved: 0, refused: 0, sites: 0, days: 0 };
  const today = async () => { const c = (await who.alex.call('control', {})).children[0]!; return { c, now: planFor(rulesFor(c.rules, c.day)!, c.day).funMinutes }; };
  const floor = { alex: (await today()).now, sam: (await today()).now };
  for (let i = 0; i < 400; i += 1) {
    const me = roll(2) === 0 ? 'alex' as const : 'sam' as const;
    const other = me === 'alex' ? 'sam' : 'alex';
    const { c } = await today();
    const [held, newest] = [rulesFor(c.rules, c.day)!, [...c.rules].sort((a, b) => a.version - b.version).at(-1)!];
    const draft = ({ childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...rest }: typeof held): RulesDraft => rest;
    const what = roll(10);
    if (what === 0 && count.days < 20) { r.clock.now += 86_400_000; // A sign-in lasts 30 days.
      who = await signIn(); const { now } = await today(); floor.alex = floor.sam = now; count.days += 1; continue; }
    if (what <= 3) { // A site from today, saved as the page does it: today's, then tomorrow's again if they wait.
      const sites = [...drafts.juniper.sites, { domain: `site${i}.example`, path: null, kind: 'school' as const }];
      const first = await who[me].call('saveRules', { childId: 'juniper', basedOn: newest.version, from: 'today', draft: { ...draft(held), sites } });
      if (newest !== held) await who[me].call('saveRules', { childId: 'juniper', basedOn: first.version, from: 'tomorrow', draft: { ...draft(newest), sites } });
      count.sites += 1;
    } else {
      const minutes = 15 * roll(17);
      const all = Object.fromEntries(Object.entries(draft(newest).days).map(([k, d]) => [k, { ...d, funMinutes: minutes }])) as RulesDraft['days'];
      const said = await who[me].call('saveRules', { childId: 'juniper', basedOn: newest.version, from: what <= 7 ? 'today' : 'tomorrow', draft: { ...draft(newest), days: all } }).then(() => 'saved', (e: Error) => e.message);
      count[said === 'saved' ? 'saved' : 'refused'] += 1;
      if (said !== 'saved') { expect(said).toContain('not today'); expect(minutes).toBeLessThan(floor[other]); continue; }
      if (what > 7) continue;
    }
    const { now } = await today();
    expect(now, `step ${i}, ${me}`).toBeGreaterThanOrEqual(floor[other]);
    floor[me] = now;
  }
  console.log('W8', JSON.stringify(count));
}, 120_000);

test('W9 one parent cannot cut short the other\'s "fun until" by pressing an earlier one', async () => {
  const r = await nextDay();
  const until = (who: 'alex' | 'sam', id: string, clock: string) => r[who].call('press', { childId: 'juniper', id, press: { kind: 'fun-until', to: at(clock, '2026-12-09') } });
  const gameAt = async (clock: string) => { const c = await r.control(); return decide({ rules: c.rules[0]!, now: at(clock, '2026-12-09'), url: 'https://game.example/', orders: readable(c.orders.map((o) => o.order)), used: null, claim: null }).shut; };
  await until('sam', 'sam-late', '21:00');
  const said = await until('alex', 'alex-early', '17:05').then(() => 'SAVED', (e: Error) => e.message);
  console.log('W9', JSON.stringify({ said, gameAt2030: await gameAt('20:30') }));
  expect(said).toBe('Sam already let fun go on later than that. To stop it sooner, use Stop fun');
  expect(await gameAt('20:30')).toBeNull();
  await until('alex', 'alex-later', '21:30'); // Later is kinder, and may be Alex's own to take back.
  await r.alex.call('takeBack', { childId: 'juniper', orderId: 'alex-later' });
  expect(await gameAt('20:30')).toBeNull();
  await until('sam', 'sam-again', '20:15'); // Sam may think again.
  expect(await gameAt('20:30')).toBe('fun-closed');
});
```
