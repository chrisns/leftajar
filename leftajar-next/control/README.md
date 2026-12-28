# control/

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../leftajar/README.md) has, against requests from other websites and against guessing passphrases. Some tests of these parts fail: see [the README one level up](../README.md).

The server's side of every call 0.2 adds, as additions to 0.1's server. No new dependency.

```ts
const core: ControlCore = { ...coreOf01, stopping, findInDay: null, readPictures: null };
const { handlers, cleanUp } = createControl(core);
```

For a test, `openFamily(...)` is 0.1's whole server with ours joined in: `test/helpers.ts` puts it on a port. It takes `findInDay` and `readPictures`. Without them a day says that nobody has looked.

| File | What |
|---|---|
| `database.ts` | The second migration: only new tables |
| `control.ts` | Every call, in one list |
| `check-in.ts`, `news.ts` | Orders to a laptop, held open until a parent does something |
| `rules.ts`, `orders.ts`, `asks.ts` | What parents decide |
| `counted.ts`, `used.ts`, `claims.ts`, `answers.ts` | Minutes, buttons, answers and corrections |
| `flags.ts`, `notes.ts` | Flags, words from pages, one day for find/ |
| `clean-up.ts` | What goes when |
| `v01.ts`, `family.ts`, `http.ts` | Go on merging. "0.2:" marks each change to a copy of 0.1's |

## Merging

1. `server/src/db.ts`: add `secondStep` to `migrations`. Drop `openDatabase` here. **There is no way back:** 0.1 refuses a changed database. Copy the data directory first, with the server stopped, and delete the copy within `keptDays`.
2. `server/src/family.ts` and `http.ts`: make the lines marked "0.2:". Our clean-up must run before 0.1's.
3. `server/src/core.ts`: add `AlsoDid` to `Did`, and `note` becomes `record`.
4. Point the imports in each file at the neighbours `v01.ts` names, and delete it.
5. `test/migration.test.ts` fills a 0.1 database with 0.1's own server. Before the merge, keep one as a file, made by the released 0.1.

## What it does that the contract does not say

- A press, answer or yes is refused while no rules are in force: it would do nothing.
- Rules must use the household's time zone.
- A yes to a site must open the page asked for. A yes to a time must give minutes.
- "Always" makes new rules for today, and also for tomorrow if some are waiting.
- A correction cannot be taken back. Give minutes instead.
- A parent's own flag counts as seen. A child's is kept until a parent opens it, however old.
- Something a laptop has not confirmed shortens its wait to two seconds, in case our last reply was lost.

## How long things stay

| What | Until |
|---|---|
| Counts, claims, answers, corrections, asks, seen flags, words from pages | `keptDays`, like the pictures |
| Orders | `keptDays` after they end |
| Answers to asks | 7 days, as the contract promises |
| Rules | 90 days, and those in force always |
| Who changed what | 90 days, in 0.1's record. Read it with `admin.mjs record` |

Sealed: rules, orders, claims, asks, answers to asks, flags, page words, the family's words. Plain: times, ids, parents' names, minutes, day of play.
