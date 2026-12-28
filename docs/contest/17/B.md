# Two parents who disagree: rules, changes, corrections

Written 23 December 2026. Built and tested in a throwaway copy of `leftajar-next/trial`. Nothing real was touched. Nothing here has run on a real phone or Chromebook.

Labels: PROVEN means run here. DOCUMENTED means the vendor's own page says so. GUESS means neither.

## The answer in short

Neither parent outranks the other, and nobody has to approve anybody. The latest word stands, with four guards:

1. A change made from an old view never silently wipes the other parent's word. It is refused, says who and when, and changes nothing.
2. Changes to different things both stand.
3. A change to the list or the limits is whole or not at all, and trying again is safe, even if the server dies or the reply is lost.
4. Going against the other parent's "no" or "stop" shows their name first.

The server does the refusing, because a parent's page may be hours old, asleep or cached. The page's part is to say honestly what the parent was looking at: it reads home every minute, so what it holds at the tap may be news to them. A sheet therefore sends what it first showed, not what has arrived since.

Do not build: two-key approval (one parent at work would freeze the household), a "lead parent" (an argument built into the software), a merge screen, or push messages to the other parent (a third-party push service and keys, for something a page can show).

## What is wrong now (PROVEN, probes run 22 December on unchanged `leftajar-next/trial`)

Household as in `server/test/control/helpers.ts`: parents Alex and Sam, child Juniper, rules version 1, Tuesday 8 December, about 17:00.

| | Steps | What happens now |
|---|---|---|
| 1 | Alex presses "open game.example as fun until 20:00". Five minutes later Sam `saveRules` from today with game.example `closed` | Saved. The laptop's own `decide()` still returns `shut: null`. The game stays open till 20:00 |
| 2 | Child asks for game.example. Sam saves it `closed` from tomorrow. Alex, whose page predates that, answers "yes, fun, always" | Accepted. Today's and tomorrow's rules both hold it as fun. Sam's shut is gone and nobody is told |
| 3 | Sam saves new limits from tomorrow. Alex adds one homework site from today. That is two calls, and the second never arrives | The first call is now the newest version, so it governs tomorrow too: Sam's waiting limits are gone. Already listed as NP6 in FIX-QUEUE.md |
| 4 | Alex saves limits at 03:59, the reply is lost, the page tries again at 04:01 with nobody else about | "Somebody has changed the rules since you opened them". It was Alex's own save |
| 5 | With "taking minutes" on: Alex takes 15 from tomorrow, then Sam answers "school" | The take stays. It can be neither taken back nor given back that evening. **Not fixed here, see "What it gives up"** |
| 6 | Alex changes a time in the limits sheet. Sam saves the same time. Alex's page does its once-a-minute read. Alex taps Save | No refusal: the save is built on whatever version the page holds at the tap (`parent/src/sheets/limits.ts`, `press()`), so Alex's value replaces Sam's unseen. The sheet shows Alex's value, so nothing looks different |

Also, by reading the page code: a refusal says "Somebody" or "This has been answered already", never who. There is no list of who changed the limits.

Rows 1 to 5 came from a throwaway probe test run in `server/test/control/` of a copy of the base (it prints what happens and always passes). Row 6: the page test named below, which failed with `basedOn: 2` instead of 1 on code whose `press()` line is the base's.

## Exact behaviour

"Refused" always means nothing at all changed.

| Situation | Behaviour | Where proved |
|---|---|---|
| Both change different sites from old pages | Both kept, today and tomorrow | server `two parents, two sites` |
| Both change the same site | Second is refused: "Alex changed game.example at 17:00". After a look they may press again, and then it stands | same test |
| One parent shut a whole site, the other (old page) opens one page inside it "always" | Refused by name. Once they have seen it, they may still do it | server `a whole site shut by one parent` |
| Shutting a whole site while a page inside it is listed otherwise | The sheet says which lines stay, and for which child. It does not delete them: one may be homework | page `shutting a whole site says` |
| One change for two children, a clash on one | Neither child changes | server `for two children` |
| Server dies or disk fills between today's and tomorrow's rows | Neither row is written | server `a server that dies` (a trigger aborts the second insert) |
| Reply lost, same tap again | Counts once | server `one site for today`, browser checks J, R, T |
| Own save tried again after 04:00 | Same save, starts on the day first meant | server `a save tried again after 04:00` |
| A sheet is open, the other saves, the page hears of it, then the tap | Still refused: the sheet sends the version or line it first showed | page `the other parent saves while my changes wait`, `changes this very site while my sheet is open` |
| Both save limits | Second is refused with the name and time. Their edits stay in the sheet, laid over the first parent's. They look, then save | browser `change limits, keep them` |
| "Shut" or "Ask first" from today, after the other opened it for a while | The opening is ended in the same step, and the sheet says so before the tap. From tomorrow leaves tonight alone | server `a later Shut really shuts` (the sheet's wording has no test) |
| "Always" answered from a page that had not seen the other's list change | Refused by name | server `Always, said from a page` |
| Refused, then the same tap again | Goes through: the sheet lets go of what it first showed once it has read home again | page `refused once, the next tap goes through` |
| Ask answered twice | First answer wins. The second is told "Sam has already said no" | browser D, Z |
| Sam said no to time, Alex goes to give some | One-tap give becomes a sheet: "Sam said no at 17:10: 'After tea'. Have a word first?" Alex may still give | page `Sam said no two minutes ago` |
| Sam said no to a site, the child asks Alex, or Alex goes to open it | The same line in the sheet | page `Sam said no to a site` |
| Sam gave 15 a moment ago, Alex taps "Give 15" | The page looks at home first, then asks before adding | browser E |
| Alex ends Sam's stop | The button reads "End Sam's stop" | page `ending the other parent's stop` |
| New closing time today, the other had let fun go on later | The later time stands. The sheet says who, until when, and where to take it back | page `new limits from today` |
| Who changed what | A seven-day list on the parent page: name, time, settings old to new, how many sites, days off, start day | page `who changed what`, server `a week of changes` |
| The right name | Found by following which version each save was made from, so a later save that merely carried a setting along is not blamed | server `the right name` |
| Records older than 90 days | The version a kept change was made from is kept too. If it is gone, no name is given rather than a wrong one | server `limits that stood for a hundred days` |

Server tests are in `server/test/control/two-parents.test.ts`, page tests in `parent/test/two-parents.test.ts`.

## Assume everything fails

| Fails | What holds |
|---|---|
| Parent's page is stale, or has quietly caught up under an open sheet | `setSite` carries what the sheet first showed. `saveRules` carries the version it was built on. An ask takes one answer |
| Reply lost, button pressed again | Orders by id, `setSite` by state (asking for what is so does nothing), `saveRules` by "my own identical last save" |
| Server or power fails mid-change | One SQLite transaction, `journal_mode = WAL`, `synchronous = FULL`. SQLite says transactions appear atomic across a crash or power failure (DOCUMENTED, https://www.sqlite.org/atomiccommit.html, page dated 21 April 2026, read 23 December 2026). Power failure itself not tested |
| Laptop offline | It goes by what it holds. The parent page says "Not on the laptop yet" (browser H, I) |
| Both use one phone | Each has their own passphrase in the household file, but a phone left signed in acts under that name. No fix worth building |
| Old cached page after an update | Old `saveRules` still works, but does not end a timed opening when it shuts a site. An old "Always" sends no `was`, so guard 1 is off for that tap |

## The change

The patch is against `leftajar-next/trial` as of 23 December. Product code +256 -69 lines, tests +244 -19.

- One new call, `setSite`: site, kind, today or tomorrow, and for each child what the page showed. It replaces the page's two `saveRules` calls per child.
- One optional field `was` on an "Always" answer. One optional `changes` list in the parent's view.
- `saveRules`: names who and when, and recognises its own retry after 04:00.
- No database migration. The list of changes is worked out from the `based_on` column that is already there. No laptop-facing shape changes, so no extension release.

The heart of it (`server/src/control/sites.ts`):

```ts
const kindIn = ({ sites }: RulesDraft, site: Site): SiteKind | null => sites.find((s) => s.domain === site.domain && s.path === site.path)?.kind ?? null;
/** What a parent was looking at: the closest line that covers it, so a shut on the whole site counts for a page inside it. */
const seenIn = ({ sites }: RulesDraft, site: Site): SiteKind | null => closest(sites, 'https://' + site.domain + (site.path ?? '/'))?.kind ?? null;

/** Every row says which one it was made from. Following that, and not the numbers, never puts one parent's change under the other's name. */
function madeFrom(core: ControlCore, row: Row): Row | undefined { return row.based_on === 0 ? undefined : rowNumbered(core, row.child_id, row.based_on); }

/** 'conflict', by name, if this site is no longer what this parent was looking at. */
export function mustStillBe(core: ControlCore, newest: Row, site: Site, was: SiteKind | null): void {
  const is = seenIn(draftOf(core, newest), site);
  if (is === was) return;
  let row = newest;
  for (let before = madeFrom(core, row); before && seenIn(draftOf(core, before), site) === is; before = madeFrom(core, row)) row = before;
  const what = site.domain + (site.path ?? '');
  // The row before is past its 90 days, so this one may only have carried it along. No name is better than the wrong one.
  const sure = row.based_on === 0 || madeFrom(core, row) !== undefined;
  throw new ApiError('conflict', sure ? `${row.saved_by} changed ${what} at ${clockAt(iso(row.saved_at), core.household.timeZone)}` : `${what} is no longer what this page showed`);
}

/** One site, for one child or more, today and tomorrow together. All of it or none. Asking for what is so already does nothing, so a try again is safe. */
export function setSite(core: ControlCore, by: string, { site, kind, from, whose }: Input<'setSite'>): void {
  transaction(core.db, () => {
    const day = dayNow(core);
    for (const { childId, was } of whose) {
      childNamed(core, childId);
      const newest = newestRow(core, childId);
      if (!newest) throw noRules();
      const today = rowOn(core, childId, day);
      const rows = from === 'today' && today && today.version !== newest.version ? [today, newest] : [newest];
      if (!rows.every((row) => kindIn(draftOf(core, row), site) === kind)) {
        if (kindIn(draftOf(core, newest), site) !== kind) mustStillBe(core, newest, site, was);
        for (const row of rows) {
          const before = draftOf(core, row);
          const draft = { ...before, sites: [...before.sites.filter((s) => s.domain !== site.domain || s.path !== site.path), ...(kind ? [{ ...site, kind }] : [])] };
          mustBeRight(core, draft);
          addDraft(core, by, childId, newest.version, from === 'tomorrow' ? addDays(day, 1) : row.starts_on > day ? row.starts_on : day, draft, before);
        }
      }
      // The later word on the very same site stands. Shut also ends what was opened inside it, or "Shut" would be saved and the game stay open.
      if (from === 'today' && kind) for (const { id, what } of ordersNow(core, childId)) {
        if (what.kind !== 'open-site' || what.as === kind) continue;
        const same = what.site.domain === site.domain && what.site.path === site.path;
        if (same || ((kind === 'closed' || kind === 'ask') && covers(site, `https://${what.site.domain}${what.site.path ?? '/'}`))) takeBackHere(core, by, childId, id);
      }
    }
  });
}
```

## Evidence

All run on 23 December in the copy (PROVEN):

- Type check of contract, server and parent: ok.
- `contract/test`, `server/test/control`, `parent/test`: 19 files, 178 tests passed.
- `parent/test/mended-browser.ts`: 26 checks passed. `parent/test/control-browser.ts`: 38 checks passed. Both use a stand-in household, not the real server.
- Controls (the new test fails without its fix): the two open-sheet tests and the "refused once" test each failed on a copy without the guard. A page inside a shut site was accepted by the server, and the laptop left it open, before `seenIn` was added.
- The patch applied to a clean copy of the base gives the tested tree exactly.

Not run: the whole suite (extension, find, release), the real server with a real browser, a phone, a Chromebook.

Changed in existing tests, so a referee can judge: the old two-step `siteSaves` test is replaced by one for `saveSite`; three expected refusal messages now name the parent or differ in wording; the stand-in household gained `setSite`; the migration test now allows the added `changes` list.

## What it costs

- A new call in the contract: add it before the shapes are frozen.
- One extra tap, sometimes: after a clash the parent looks and presses again. That includes a parent who is trying to shut something.
- Each look at the parent page now also opens the rule rows saved in the last seven days, and the one each was made from. GUESS that nobody will notice. Not measured.
- Recommended order: the server part, `setSite` and the two open-sheet guards first (faults 1 to 4 and 6), the warnings after.

## What it gives up

- **A take is one-sided.** With "taking minutes" on, one parent can take and the other cannot undo it until the next day, when "Give" makes it up. Leave the setting off (it is off in the first limits). Allowing a take to be undone needs the day view to strike the correction out as well, and I have not built that.
- **Two gifts in the same instant both count.** The "did the other just give?" and "did they say no?" looks are in the page. Two phones tapping within the look both succeed, giving 30. Both show with names and a "Take back". A server rule would also block the gifts that are meant.
- **No clash check on timed presses.** Stop, give, open for an hour and take back are not refused. The row names who did it.
- **The warning covers "no", not every disagreement.** Taking back the other's gift is one tap, on a row that shows their name.
- **The list counts sites and does not name them.** "1 site on the list", not which. The current list shows the result, not the history.
- **Nobody is told unprompted.** The other parent sees it when they open the page.
- **The child is not shown the list of changes.** They see the current rules and who answered their asks.
- It cannot settle a disagreement. It makes sure each parent knows there is one. Two people who keep undoing each other can carry on, with both names on every line.

## How to prove it at home

1. In a copy with the patch: `node scripts/typecheck.mjs contract server parent`, then `npx vitest run contract/test server/test/control parent/test --maxWorkers=1`, then `node parent/test/mended-browser.ts` and `node parent/test/control-browser.ts`.
2. Two real phones at one table, both signed in, 30 minutes (RG4 in TEST-PLAN.md). Open a sheet on one phone and leave it, change the same thing on the other, then save on the first: expect the other's name. Give and give, yes and no, stop and end stop. Pass if both can say what the child has now and who decided, without asking each other.
3. Not worth doing: pulling the server's power to catch a save half way. It cannot be timed by hand, and the trigger test covers the half write.
