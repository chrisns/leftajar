# Asking for more time or a site: say yes beforehand, and otherwise go and ask

23 December 2026. About the 0.2 base, `leftajar-next/trial`. None of it reaches a child yet. Labels: **PROVEN** run here or read in our code (I say which), **DOCUMENTED** a vendor page, **GUESS** my view.

## The idea

Today a tap sends a question home and waits. The wait is the whole problem: home can be unreachable, nobody may look, and no sound is made (`tune/15.md`).

So **the laptop sends no questions.**

1. **A go.** A parent sets, once, how many goes each child has a week (0 to 7, none until they choose). A go is 15 minutes. At most one a day. The child taps and has it at once, with no network.
2. **A new site** can be part of a go, only if a parent turns on a second switch for that child. The site opens as play for 15 minutes.
3. **Everything else is said out loud.** No go to use means no button: "Go and ask a grown-up." The grown-up uses the Give or Open button the parent page already has.

A tap therefore ends at once, every time. There is no "nobody answers", because nobody is asked.

This is the same shape as something already in the design: the free minutes behind "For school" and "Just finding out" are a number a parent set, which a child takes with a tap (PROVEN, `contract/src/rules.ts`, `trustMinutes`).

## Exact behaviour

| The child is at | What they see | What a tap does |
|---|---|---|
| Fun used up, in fun hours, a go left | "Use a go: 15 more minutes (2 left this week)" | Page opens at once |
| Unlisted site, "Ask first", new sites on, a go left | "Open this site for 15 minutes (uses a go)" | Opens at once, shuts after 15 minutes of the clock |
| The same, new sites off or no go left | The site's name, large. "This site needs a yes first. Show a grown-up." | No button |
| Fun used up, no go left or today's used | "No go left today. Go and ask. A grown-up can give time from their phone." | No button |
| Fun closed for the night, or under 5 minutes of it left | "Fun is closed now. Homework still works." | No button. A go never moves bedtime |
| A parent pressed "Stop fun" | As today | No button. A go never beats a stop |
| A site a parent marked closed, or put on the list as "Ask first" | "Go and ask." | No button |
| Laptop closed for the night, or our own fault | As today | No button |
| Help site | Never shut | Nothing to tap, nothing recorded |

| What happens | Result |
|---|---|
| Home off, child away, router down | A go works the same. The parent sees it when the laptop next reaches home, if that is the same day. After that it shows only in the minutes counted and the pictures. If a parent turned goes off meanwhile, the laptop cannot know: the go works until it reaches home, then stops (PROVEN, test below) |
| Lid shut straight after | The go is saved on the laptop first. Sent later |
| Nobody at home, or nobody looks | Nothing is waiting. Nothing blocks the next tap |
| Grown-up with no sign-in | A go still works. Anything more waits for a parent |
| Yes, out loud | Parent presses Give or Open. It reaches a laptop in use in about a second, an untouched one at its next tick (30 s), a shut one on waking, one away from home not until it is back (PROVEN by reading; `tune/15.md` section 2; never timed on a Chromebook) |
| No, out loud | Nothing is recorded. Nothing pops up later |
| Parent sees a go they dislike | It is two ordinary orders under the child's name. "Take back" shuts the page (PROVEN, test below) |
| Parent likes the new site | They add it to the list in the usual place |

The warning strip gets no go button: `TUNE-QUEUE.md` already turned down asking from the strip, as it works against "find a place to stop".

## How it works

A go is **the two orders a parent's yes would have made** (`give` and `open-site`), made on the laptop. The rules engine does not change. When home hears of it, it checks the parent's number, one a day, the new-site switch and that the site is on no list, then stores the same two orders. It refuses anything a parent did not grant, and a refused go stops at the laptop's next check-in. So the parent page, take back and the other laptop need no new kind of thing. Both copies carry the same ids, and the engine already counts an id once. One short function, `goOffer`, decides whether a button shows. It asks the engine whether the page would really open, so a go is never spent on nothing. The setting for unlisted sites is left exactly as it is.

## Proof

**What I built**, in a throwaway clone of the base: the laptop's half, one server route with its checks, and one test file. Changes to existing files: 47 lines added and 12 taken out (not counting one line in a test helper), plus `goes.ts` (38) and the server's (31).

**Not built:** the button on the cover, the "goes left" words, the two settings on the parent page, removing the old asking code, and telling one laptop about goes taken on the other (home refuses the extra one, but the second laptop will still offer it). The test sends the worker the message the button would send.

Command, from the clone: `npx vitest run extension/test/enforce/goes.test.ts --maxWorkers=1`

Result, 23 December, on a desktop computer (PROVEN):

```
 Test Files  1 passed (1)
      Tests  9 passed (9)
```

The first test taps the base's "Ask for this site" with home out of reach: ten minutes pass and the page is still shut. It ran in the changed copy, with the asking code untouched, not on an untouched base. The next two: one tap opens the game, and the new site, with no home at all. The last three use the real family server: what home refuses, a go taken on old rules, and take back.

The result above and the type check (`npm run typecheck`, every part ok) come from a fresh clone rebuilt from this file alone.

The tests use the real rules engine, the real worker, a pretend Chrome and, where home is needed, the real family server. **Nothing was run on a Chromebook.**

## To prove next

| # | Test | Pass |
|---|---|---|
| 1 | ChromeOS VM: Wi-Fi off, fun used up, tap the real button | Page open within 2 seconds, 20 times of 20 |
| 2 | The same with a new site, then wait 16 minutes | Shut again, with nothing typed lost (the two minute notice) |
| 3 | VM clock put forward and back | No extra go |
| 4 | Parent page: a go under "Changed today" | A parent can say what happened and take it back. Read the "already gave" warning, which a go will set off |
| 5 | Two weeks with a child | Count goes used and times a parent was asked out loud. Ask a child what happens when the goes run out |

## What it costs

- **Parents:** one number for each child, one switch, and one talk. No phone notices, ever.
- **Code:** about 115 lines added here, plus the unbuilt parts above. In exchange the asking code can go: the server's `asks.ts` (91 lines), the contract's (31), its test (92), two database tables, `keepAsk`, the question cards and sheets, and the child's two ask sheets. **GUESS:** several hundred lines net. Not tried.
- **Waiting patches that would stop being needed, if the asking code is removed (not done):** `two-NE5`, the ask half of `two-NE15`, `two-NC2`, `two-NC4`, `two-NP2`, the ask part of `two-NP19`, and the question half of `two-T15_1`. Its sheet for minutes after closing time is **still needed**.

## What it gives up

1. **A child cannot send a message to a parent who is not in the room.** The written "why" goes too. At home they walk to a parent. Today a question about a site also waits up to a week for a parent who comes home later; that goes. Out of the house no parent could answer anyway, as home has no tunnel (PROVEN, `tune/15.md`: "answering works on the home Wi-Fi only").
2. **With new sites on, "Ask first" stops being that, up to seven times a week.** The guard would be Google's adult filter, and `ACCEPTED-GAPS.md` lists it as still to be set before a real child. Until then nothing we set checks a new site. Google describes it only as sorting pornographic from not (DOCUMENTED, [1]), so I infer it does nothing about chat with strangers, gambling or violence. Pictures show those afterwards. That is why the switch is separate and off. I would leave it off for a young child (GUESS).
3. **A parent types the address** for a site asked about out loud. Today's question carries it.
4. **New homework after fun hours** needs a parent, as a go only works in fun hours.
5. **A go used on a help site that is not on our list shows the parents its name**, as a question would today. Help sites on the list are never offered or named.
6. **Two laptops offline can each let a child take a go**, and a laptop set up again forgets the week. Home refuses the extra one when it hears, so what is left of it stops then, with no word beyond the usual cover. The same silence follows "Take back". Minutes already used stay counted.
7. **The list of things never to build** (`ACCEPTED-GAPS.md`) has "software that ... loosens" time by itself. I read a go as a parent's yes, given early and taken by the child. A parent decides. If the answer is no, set goes to 0 and what remains is "go and ask", with no queue.
8. **A new site opens as play.** That is a choice about what an unlisted site is, made in new code. It is one line in `goOrders`, for the context design to replace.
9. A weekly count may mean little to a young child (GUESS). Test 5 checks.

**Not worth doing:** phone notices, an offline parent code, or typing a parent's password on a child's laptop (Family Link's "Ask in person" does that, DOCUMENTED [2]).

## Questions for a parent

1. How many goes a week for each child? I suggest 3, and 0 is a fair answer.
2. May a go open a new site? I suggest no to start with.

## Sources, opened 23 December 2026, neither shows a date

1. Chromium, SafeSitesFilterBehavior: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SafeSitesFilterBehavior.yaml
2. Google, Chromebook and a child's account: https://support.google.com/families/answer/7680868

## The code and the test

To rebuild: copy `leftajar-next/trial`, add the three new files, run `patch -p1` on the diff.

`contract/src/goes.ts`:

```ts
import type { Order } from './orders.ts';
import type { Decide, Question } from './seams.ts';
import { builtInSites, closest, Site } from './sites.ts';
import { addDays, playDay } from './times.ts';

/** A "go": minutes a parent has said yes to beforehand, which a child takes with one tap. */
export const goMinutes = 15;
export type Go = { id: string; at: string; /** null: time only. */ site: string | null };

/** A go is nothing new: the two orders a parent's yes would have made. */
export function goOrders({ id, at, site }: Go, timeZone: string, by = 'You'): Order[] {
  const give: Order = { id: `go-${id}-m`, by, at, what: { kind: 'give', day: playDay(at, timeZone), minutes: goMinutes } };
  if (site === null) return [give];
  const to = new Date(Date.parse(at) + goMinutes * 60_000).toISOString();
  return [give, { id: `go-${id}-s`, by, at, what: { kind: 'open-site', site: { domain: site, path: null }, as: 'play', from: at, to } }];
}

/** May a go be offered on this page now? The one place that says. null: show no button. */
export function goOffer(question: Question, taken: readonly Go[], decide: Decide): { site: string | null } | null {
  const { rules, now, url } = question;
  const allow = rules?.goes;
  if (!rules || !allow || allow.perWeek === 0) return null;
  const today = playDay(now, rules.timeZone);
  const monday = addDays(today, -((new Date(today).getUTCDay() + 6) % 7));
  const days = taken.map((g) => playDay(g.at, rules.timeZone)).filter((day) => day >= monday);
  if (days.length >= allow.perWeek || days.includes(today)) return null;
  const { shut } = decide(question);
  let site: string | null = null;
  // Only a site nobody has listed: one a parent put on the list, as anything, is for that parent to open.
  if (shut === 'ask' && allow.newSites && !closest([...builtInSites, ...rules.sites], url)) site = new URL(url).hostname.replace(/^www\./, '');
  else if (shut !== 'no-time-left') return null;
  // An address the list could not hold, such as a bare name, is never put in an order.
  if (site !== null && !Site.safeParse({ domain: site, path: null }).success) return null;
  // Ask the engine itself: never spend a go that opens nothing, or under five minutes.
  const after = decide({ ...question, orders: [...question.orders, ...goOrders({ id: 'try', at: now, site }, rules.timeZone)] });
  if (after.shut !== null || (after.deadline !== null && Date.parse(after.deadline) - Date.parse(now) < 5 * 60_000)) return null;
  return { site };
}
```

`server/src/control/goes.ts`:

```ts
import { addDays, ApiError, builtInSites, closest, goOrders, isHelpSite, playDay, Site, type Go, type Laptop } from '@leftajar/contract';
import { add } from './orders.ts';
import { mustBeOpenable, rulesOn } from './rules.ts';
import { endOfDay, type ControlCore } from './shared.ts';
import { all, get, transaction } from '../db.ts';
import { childNamed } from '../laptops.ts';

/** A go already taken on the laptop. Home gives no more than a parent said, and writes it down as orders. */
export function saveGo(core: ControlCore, laptop: Laptop, go: Go): void {
  const zone = core.household.timeZone;
  const at = new Date(Math.min(Date.parse(go.at), core.now())).toISOString();
  const by = childNamed(core, laptop.childId);
  transaction(core.db, () => {
    if (get(core.db, 'SELECT 1 FROM orders WHERE id = ?', `go-${go.id}-m`)) return; // sent twice
    const day = playDay(at, zone);
    const monday = addDays(day, -((new Date(day).getUTCDay() + 6) % 7));
    const rules = rulesOn(core, laptop.childId, day);
    // The day a go was for is when its minutes end. One taken back still counts.
    const ends = all<{ ends_at: number }>(core.db, "SELECT ends_at FROM orders WHERE child_id = ? AND id LIKE 'go-%-m'", laptop.childId).map((r) => r.ends_at);
    const thisWeek = ends.filter((e) => e > endOfDay(addDays(monday, -1), zone) && e <= endOfDay(addDays(monday, 6), zone));
    const allow = rules?.goes;
    if (!rules || !allow || thisWeek.length >= allow.perWeek || thisWeek.includes(endOfDay(day, zone))) throw new ApiError('conflict', 'No go to give');
    if (go.site !== null) {
      const site = Site.safeParse({ domain: go.site, path: null });
      const address = `https://${go.site}/`;
      if (!allow.newSites || rules.unlisted !== 'ask' || !site.success || isHelpSite(address) || closest([...builtInSites, ...rules.sites], address)) throw new ApiError('conflict', 'That site is not for a go');
      mustBeOpenable(core, rules, { ...site.data, kind: 'play' });
    }
    for (const { id, what } of goOrders({ ...go, at }, zone, by)) add(core, by, laptop.childId, id, what!, null);
  });
}
```

Changes to existing files:

```diff
--- a/contract/src/index.ts
+++ b/contract/src/index.ts
@@ -12,2 +12,3 @@
 export * from './asks.ts';
+export * from './goes.ts';
 export * from './words.ts';
--- a/contract/src/rules.ts
+++ b/contract/src/rules.ts
@@ -63,2 +63,4 @@
   mayTakeMinutes: z.boolean(),
+  /** Yeses given beforehand. Not there, or 0: none. */
+  goes: z.object({ perWeek: z.number().int().min(0).max(7), newSites: z.boolean() }).optional(),
   /** Say how long is left at these many minutes. */
--- a/contract/src/routes.ts
+++ b/contract/src/routes.ts
@@ -65,2 +65,3 @@
   ask: route('laptop', Ask, Nothing),
+  go: route('laptop', z.object({ id: Id, at: Instant, site: z.string().max(253).nullable() }), Nothing),
   sendPageWords: route('laptop', z.object({ pages: z.array(PageWords).min(1).max(8) }), Nothing),
--- a/server/src/control/control.ts
+++ b/server/src/control/control.ts
@@ -5,2 +5,3 @@
 import { saveClaims } from './claims.ts';
+import { saveGo } from './goes.ts';
 import { cleanUpControl } from './clean-up.ts';
@@ -27,2 +28,3 @@
     async ask(ask, { caller }) { saveAsk(core, caller, ask); return {}; },
+    async go(go, { caller }) { saveGo(core, caller, go); return {}; },
     async sendPageWords({ pages }, { caller }) { savePageWords(core, caller, pages); return {}; },
--- a/extension/src/enforce/state.ts
+++ b/extension/src/enforce/state.ts
@@ -1,2 +1,3 @@
-import { Ask, AskAnswer, Claim, Counted, Id, Instant, Order, OrderAnswer, readable, Rules, SiteRule, Used } from '@leftajar/contract';
+import {
+  goOrders, Ask, AskAnswer, Claim, Counted, Id, Instant, Order, OrderAnswer, readable, Rules, SiteRule, Used } from '@leftajar/contract';
 import type { Clock, Note, Told } from '@leftajar/rules';
@@ -18,2 +19,6 @@
 
+/** What home has sent, and our own goes that home has not yet answered for. */
+export const ordersHere = (data: { orders: Data['orders']; goes: Data['goes']; rules: Data['rules'] }): Data['orders'] =>
+  [...data.orders, ...data.goes.filter((g) => !g.confirmed).flatMap((g) => goOrders(g, data.rules[0]?.timeZone ?? 'Europe/London'))];
+
 /** One bad item costs itself and not the list. */
@@ -37,2 +42,4 @@
   claims: list(Claimed), asks: list(Asked), news: list(News),
+  /** confirmed: home has sent its list since it heard of this one, so home's orders speak for it (and may have taken it back). */
+  goes: list(z.object({ id: Id, at: Instant, site: z.string().nullable(), sent: z.boolean(), confirmed: z.boolean() })),
   /** Tabs we made silent, so that we give their sound back and nobody else's. */
--- a/extension/src/enforce/judge.ts
+++ b/extension/src/enforce/judge.ts
@@ -3,3 +3,3 @@
 import { isAlone, isAtHome, onePage, straightened } from './address.ts';
-import type { Claimed, State } from './state.ts';
+import { ordersHere, type Claimed, type State } from './state.ts';
 import type { Why } from './cover-words.ts';
@@ -41,3 +41,3 @@
     const claim = claimOn(url);
-    const question: Question = { rules, now: at, url, orders: data.orders, used, claim: claim?.claim ?? null };
+    const question: Question = { rules, now: at, url, orders: ordersHere(data), used, claim: claim?.claim ?? null };
     const verdict = decide(question);
@@ -61,3 +61,3 @@
         // What a parent opened as homework is on no list, and must not be shut by a fault of ours.
-        const opened = data.orders.flatMap(({ what }) => (what.kind === 'open-site' && within(what, at) ? [{ ...what.site, kind: what.as }] : []));
+        const opened = ordersHere(data).flatMap(({ what }) => (what.kind === 'open-site' && within(what, at) ? [{ ...what.site, kind: what.as }] : []));
         return isAtHome([...sites, ...opened], url) ? without('neutral', null) : without('ask', 'fault');
--- a/extension/src/enforce/network.ts
+++ b/extension/src/enforce/network.ts
@@ -2,3 +2,3 @@
 import type { Judge } from './judge.ts';
-import type { Data } from './state.ts';
+import { ordersHere, type Data } from './state.ts';
 
@@ -38,3 +38,3 @@
   const at = new Date(now).toISOString();
-  const opened = data.orders.flatMap(({ what }) => (what.kind === 'open-site' && within(what, at) ? [{ ...what.site, kind: what.as }] : []));
+  const opened = ordersHere(data).flatMap(({ what }) => (what.kind === 'open-site' && within(what, at) ? [{ ...what.site, kind: what.as }] : []));
   // Of two the same, the later.
--- a/extension/src/enforce/my-time.ts
+++ b/extension/src/enforce/my-time.ts
@@ -3,3 +3,3 @@
 import type { MyTime } from './messages.ts';
-import type { Asked, Data } from './state.ts';
+import { ordersHere, type Asked, type Data } from './state.ts';
 
@@ -17,3 +17,3 @@
   return {
-    at, day, rules: data.rules, orders: data.orders, used: zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null,
+    at, day, rules: data.rules, orders: ordersHere(data), used: zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null,
     asks: data.asks.filter((a) => (a.answer ? playDay(a.answer.at, zone ?? 'Europe/London') === day : isWaiting(a, now, zone ?? 'Europe/London'))).slice(-5).map(({ ask, unsent, answer }) => ({ ask, sent: !unsent, answer })),
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -1,2 +1,2 @@
-import { Ask, Claim, destination, isHelpSite, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
+import { Ask, Claim, destination, goOffer, isHelpSite, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
 import { finished, look as readClock, note, timeOf, warn, type Reading } from '@leftajar/rules';
@@ -13,3 +13,3 @@
 import { plain, within } from './small.ts';
-import { State } from './state.ts';
+import { ordersHere, State } from './state.ts';
 import { warning } from './words.ts';
@@ -265,2 +265,9 @@
       case 'words': if (j.claim) sayWhatFor(j.claim, what.words); said = 'Thank you.'; break;
+      case 'go': {
+        const offer = j.question && goOffer(j.question, data.goes, deps.decide);
+        if (!offer) throw new Error('There is no go to use here. Go and ask a grown-up.');
+        data.goes = [...data.goes.filter((g) => now - Date.parse(g.at) < 8 * 24 * 60 * minute), { id: crypto.randomUUID(), at: new Date(now).toISOString(), site: offer.site, sent: false, confirmed: false }];
+        said = '15 more minutes.';
+        break;
+      }
       case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).catch(() => undefined)); said = 'Asked. The answer will pop up here.'; break;
--- a/extension/src/enforce/link.ts
+++ b/extension/src/enforce/link.ts
@@ -37,2 +37,3 @@
     await sendAsks(tools, line);
+    await sendGoes(tools, line);
     await checkIn(tools, line, waitSeconds);
@@ -99,2 +100,14 @@
 
+async function sendGoes(tools: Tools, line: Line): Promise<void> {
+  for (const { id, at, site } of await tools.change((s) => still(s, line) ? s.data.goes.filter((g) => !g.sent) : [])) {
+    try { await line.call('go', { id, at, site }, AbortSignal.timeout(20_000)); } catch (error) {
+      // A server without goes: keep it, and let the rest of the talk go on.
+      if (error instanceof ApiError && error.code === 'not-found') return;
+      // Refused. Home's list will not have it, so it stops at the next check-in.
+      if (!(error instanceof ApiError && (error.code === 'bad-request' || error.code === 'conflict'))) throw error;
+    }
+    await tools.change((s) => { const mine = still(s, line) && s.data.goes.find((g) => g.id === id); if (mine) mine.sent = true; });
+  }
+}
+
 export async function sendAsks(tools: Tools, given?: Line): Promise<void> {
@@ -167,5 +180,6 @@
     data.toAnswer.push({ id: order.id, at, result: order.what ? 'done' : 'cannot' });
-    if (order.what) addNews(data, 'order-' + order.id, Date.parse(at), news(order as Order, at, zone));
+    if (order.what && !order.id.startsWith('go-')) addNews(data, 'order-' + order.id, Date.parse(at), news(order as Order, at, zone));
   }
   data.orders = orders.filter((o) => o.what) as Order[];
+  for (const go of data.goes) if (go.sent) go.confirmed = true;
   const now = new Set(orders.map((o) => o.id));
--- a/extension/src/enforce/messages.ts
+++ b/extension/src/enforce/messages.ts
@@ -25,3 +25,4 @@
   | { what: 'finish' }
-  | { what: 'ask'; for: 'time' | 'site'; words: string | null };
+  | { what: 'ask'; for: 'time' | 'site'; words: string | null }
+  | { what: 'go' };
 export type FromPage = { kind: 'leftajar-page'; do: { what: 'hello' } | { what: 'here' } | Act };
--- a/parent/test/control-household.ts
+++ b/parent/test/control-household.ts
@@ -85,3 +85,3 @@
   const handlers: AddedHandlers = {
-    checkIn: notMade, myRules: notMade, sendCounted: notMade, sendPageWords: notMade, raiseFlag: notMade, saveWords: async (next) => { words = next; return {}; },
+    go: async () => ({}), checkIn: notMade, myRules: notMade, sendCounted: notMade, sendPageWords: notMade, raiseFlag: notMade, saveWords: async (next) => { words = next; return {}; },
     search: async ({ childId, words: asked }, { caller }) => { const { found } = find(childId); found.searches = [...found.searches ?? [], { by: caller.name, at: now, words: asked }]; return { found: [{ pictureId: 'p1', localDate: today, foundIn: 'message', line: 'Linden Example: ' + asked }], more: false, notRead: 3 }; },
```

`extension/test/enforce/goes.test.ts`:

```ts
import { goOffer, goOrders, Order, type Go, type Question, type Rules } from '@leftajar/contract';
import { decide } from '@leftajar/rules';
import { expect, onTestFinished, test } from 'vitest';
import { draftOf, openHome } from './home.ts';
import { hamsters, juniper, Laptop, leaving, cloudgame } from './laptop.ts';

const on: Rules = { ...juniper, goes: { perWeek: 3, newSites: true } };
const askFirst: Rules = { ...on, unlisted: 'ask' };
const tap = async (laptop: Laptop, url: string, what: object = { what: 'go' }): Promise<unknown> => {
  const reply = await laptop.chrome.send({ kind: 'leftajar-ours', url, do: what });
  await laptop.enforcer.settled();
  return reply;
};
/** A new tab on the address: does it stay, or is our page put in its place? */
const opens = async (laptop: Laptop, url: string): Promise<boolean> => {
  const tab = laptop.chrome.open(url);
  await laptop.look();
  const yes = tab.url === url && !tab.page.heard.at(-1)?.cover;
  laptop.chrome.tabs.splice(laptop.chrome.tabs.indexOf(tab), 1);
  return yes;
};

test('AS THE BASE IS: a tap with home out of reach leaves the page shut, however long', async () => {
  const laptop = await new Laptop({ rules: [askFirst] }).boot(); // line() always fails: no home
  expect(await opens(laptop, hamsters)).toBe(false);
  await tap(laptop, hamsters, { what: 'ask', for: 'site', words: null });
  await laptop.pass(10 * 60);
  expect(await opens(laptop, hamsters)).toBe(false);
});

test('time: home out of reach, one tap, the game is open; one a day', async () => {
  const laptop = await new Laptop({ rules: [on], used: leaving(0) }).boot();
  expect(await opens(laptop, cloudgame)).toBe(false);
  expect(await tap(laptop, cloudgame)).toMatchObject({ ok: true, value: '15 more minutes.' });
  expect(await opens(laptop, cloudgame)).toBe(true);
  expect(await tap(laptop, cloudgame)).toMatchObject({ ok: false });
  expect(laptop.saved.goes).toHaveLength(1);
});

test('new site: home out of reach, one tap, open for 15 minutes and then shut again', async () => {
  const laptop = await new Laptop({ rules: [askFirst] }).boot();
  expect(await opens(laptop, hamsters)).toBe(false);
  expect(await tap(laptop, hamsters)).toMatchObject({ ok: true });
  expect(await opens(laptop, hamsters)).toBe(true);
  await laptop.pass(16 * 60);
  expect(await opens(laptop, hamsters)).toBe(false);
});

// ---------- The one function that says whether a button may show ----------
const at = (time: string, day = '2026-12-08'): string => `${day}T${time}:00Z`; // a Tuesday in term
const q = (url: string, over: Partial<Question> = {}, rules: Rules = askFirst): Question =>
  ({ rules, now: at('17:00'), url, orders: [], used: null, claim: null, ...over });
const spent = { day: '2026-12-08', funSeconds: 3600, trustSeconds: 0 };
const took = (day: string): Go => ({ id: day, at: at('17:00', day), site: null });
const stop = Order.parse({ id: 's', by: 'Alex', at: at('16:00'), what: { kind: 'stop-fun', from: at('16:00'), to: at('19:00') } }) as Order;

test('when no button shows', () => {
  const none = (question: Question, taken: Go[] = []): void => expect(goOffer(question, taken, decide)).toBeNull();
  expect(goOffer(q(cloudgame, { used: spent }, on), [], decide)).toEqual({ site: null });
  expect(goOffer(q(hamsters), [], decide)).toEqual({ site: 'hamsters.example' });
  none(q(cloudgame, { used: spent }, juniper)); // no parent has turned it on
  none(q(hamsters, {}, { ...askFirst, goes: { perWeek: 3, newSites: false } })); // new sites are a second switch
  none(q(cloudgame, { used: spent, now: at('19:30') }, on)); // fun has shut for the night
  none(q(hamsters, { now: at('19:30') }));
  none(q(hamsters, { now: at('18:58') })); // under five minutes left: keep it
  none(q(cloudgame, { used: spent, orders: [stop] }, on)); // stopped by a parent
  none(q(hamsters, { orders: [stop] }));
  none(q('https://www.childline.org.uk/'));
  none(q(cloudgame, { used: spent }, on), [took('2026-12-08')]); // today's is used
  const thursday = q(cloudgame, { now: at('17:00', '2026-12-10'), used: { ...spent, day: '2026-12-10' } }, on);
  none(thursday, [took('2026-12-07'), took('2026-12-08'), took('2026-12-09')]); // three this week
  expect(goOffer(thursday, [took('2026-12-04'), took('2026-12-05'), took('2026-12-06')], decide)).not.toBeNull(); // last week's
});

test('a closed site is never offered, and must not be: the two orders alone would open it', () => {
  const shut: Rules = { ...askFirst, sites: [...askFirst.sites, { domain: 'hamsters.example', path: null, kind: 'closed' }] };
  expect(goOffer(q(hamsters, {}, shut), [], decide)).toBeNull();
  const orders = goOrders({ id: 'x', at: at('17:00'), site: 'hamsters.example' }, shut.timeZone);
  expect(decide(q(hamsters, { orders }, shut)).shut).toBeNull();
});

test('the same go from the laptop and from home counts once', () => {
  const go: Go = { id: 'x', at: at('17:00'), site: null };
  const both = [...goOrders(go, on.timeZone), ...goOrders(go, on.timeZone, 'Juniper')];
  expect(decide(q(cloudgame, { used: spent, orders: both }, on)).funLeft).toBe(900);
});

async function atHome(draft: Rules) {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  const control = async () => (await alex('control', {})).children[0]!;
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(draft) } });
  return { laptop, home, place, alex, control };
}

test('home gives no more than a parent said', async () => {
  const { laptop, place, control } = await atHome(askFirst);
  const send = (id: string, site: string | null = null) => place.call('go', { id, at: new Date(laptop.time).toISOString(), site });
  for (const site of ['childline.org.uk', 'docs.google.com', 'localhost']) await expect(send('bad', site)).rejects.toThrow();
  await send('one', 'hamsters.example');
  await send('one', 'hamsters.example'); // the same again: taken, and nothing more
  await expect(send('two')).rejects.toThrow('No go to give');
  expect((await control()).orders).toHaveLength(2);
});

test('home refuses with goes off, and a laptop that took one on old rules is shut again', async () => {
  const { laptop, home, alex, control } = await atHome(askFirst);
  await laptop.boot();
  await laptop.pass(60);
  home.net.online = false;
  await laptop.pass(60);
  await alex('saveRules', { childId: 'child-1', basedOn: 1, from: 'today', draft: { ...draftOf(askFirst), goes: { perWeek: 0, newSites: false } } });
  await tap(laptop, hamsters);
  expect(await opens(laptop, hamsters)).toBe(true);
  home.net.online = true;
  await laptop.pass(90);
  expect((await control()).orders).toEqual([]);
  expect(await opens(laptop, hamsters)).toBe(false);
  expect(laptop.saved.goes[0]).toMatchObject({ sent: true, confirmed: true });
});

test('back home: the parent sees it under the child\'s name, can take it back, and the page shuts', async () => {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  const control = async () => (await alex('control', {})).children[0]!;
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(askFirst) } });
  await laptop.boot();
  await laptop.pass(60);
  home.net.online = false;
  await laptop.pass(60);
  await tap(laptop, hamsters);
  expect(await opens(laptop, hamsters)).toBe(true);
  home.net.online = true;
  await laptop.pass(90);
  const { orders } = await control();
  expect(orders.map((o) => [o.order.by, o.order.what?.kind])).toEqual([['Juniper', 'give'], ['Juniper', 'open-site']]);
  expect(laptop.saved.goes[0]).toMatchObject({ sent: true, confirmed: true });
  expect(await opens(laptop, hamsters)).toBe(true);
  for (const { order } of orders) await alex('takeBack', { childId: 'child-1', orderId: order.id });
  await laptop.pass(60);
  expect(await opens(laptop, hamsters)).toBe(false);
});
```
