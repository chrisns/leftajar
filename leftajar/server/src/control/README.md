# Control

> **Part of 0.2, which is not released.** Nobody has run it on a real Chromebook.

The server's side of rules, orders, asks, minutes, claims and notes. `openFamily` in `../family.ts` puts it beside the pictures. Given no `findInDay` or `reader`, a day says that nobody has looked.

| File | What |
|---|---|
| `tables.ts` | The second and third migrations: only new tables |
| `reading.ts` | Reads the words in the pictures, one at a time |
| `search.ts` | Searching, and the list of searches the child sees |
| `control.ts` | Every call, in one list |
| `check-in.ts`, `news.ts` | Orders to a laptop, held open until a parent does something |
| `rules.ts`, `orders.ts`, `asks.ts` | What parents decide |
| `counted.ts`, `used.ts`, `claims.ts`, `answers.ts` | Minutes, buttons, answers and corrections |
| `plane-codes.ts` | The secret for one-time codes, and which were used. The laptop checks them by itself |
| `flags.ts`, `notes.ts` | Flags, words from pages, one day for find/ |
| `clean-up.ts` | What goes when |

## The first start of 0.2, and of 0.3

**There is no way back.** 0.1 refuses a database that 0.2 has opened. Stop the server, copy the data directory, then start 0.2. Delete the copy within `keptDays`.

`test/control/migration.test.ts` fills a database with a real 0.1 server, and with a real 0.2, both kept in `test/stored/`, and changes over. 0.2 refuses a database that 0.3 has opened, in the same way.

## What it does that the contract does not say

- A press that was taken back before the laptop heard of it goes with the child's row as `takenBack`, so a phone can say so.
- Saving the family's words over somebody else's change is a `conflict`, if the page says what it began from.
- Searching is refused until a laptop of the child's has a version that shows it to them.
- What becomes of sites on no list (`unlistedAfter`) cannot be set or changed while a laptop of the child's is too old to know it. The refusal names the laptop.
- A minute dated in the future is kept at the time it came. A laptop's clock may be wrong and its picture is not.
- A press, answer or yes is refused while no rules are in force: it would do nothing.
- Rules with a limit that came after a laptop's version are held back from it, and its parents are told that it must update first. It keeps the last ones it knows. `newLimits` in the contract is the list.
- Rules must use the household's time zone.
- A yes to a site must open the page asked for. A yes to a time must give minutes.
- "Always" makes new rules for today, and also for tomorrow if some are waiting.
- A correction cannot be taken back. Give minutes instead.
- A parent's own flag counts as seen. A child's is kept until a parent opens it, however old.
- Something a laptop has not confirmed shortens its wait to two seconds, in case our last reply was lost.

## How long things stay

| What | Until |
|---|---|
| Counts, claims, answers, corrections, asks, seen flags, words from pages and pictures, searches | `keptDays`, like the pictures |
| Orders | `keptDays` after they end |
| Answers to asks | 7 days, as the contract promises |
| Codes used | `keptDays` |
| The secret for codes | Until it is replaced or stopped |
| Rules | 90 days, and those in force always |
| Who changed what | 90 days, in the record. Read it with `admin.mjs record` |

Sealed: rules, orders, claims, asks, answers to asks, flags, page and picture words, searches, the family's words, the secret for codes. Plain: times, ids, parents' names, minutes, day of play.
