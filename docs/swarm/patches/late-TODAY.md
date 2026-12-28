# TODAY: the child's page says "Today" over yesterday's pictures

**Built.** Patch: `late-TODAY.patch` (`patch -p1`). Three files: `parent/src/child-page.ts`, `parent/test/browser.ts`, and one line in `extension/scripts/browser.ts`. No server, contract or database change. It reaches the child with the next extension release (the extension bundles this page).

## What was wrong

The base still had it. The page keeps the last day it read, and that day carries which date is "today". A laptop that woke after midnight with home out of reach kept yesterday's pictures under "Today", also on a picture left open.

## The change

The page notes when it read the day (`readAt`). At each redraw it counts the dates passed at home since then, on the laptop's clock, and moves `today` on by that many. It also redraws at once on waking, before home answers. This is P5's cure without the server's time, which the child's page is not given. Whatever home answers always wins.

## Checked by a second agent

- The old notes and comment said a wrong clock does no harm. That was false, see Risks. Both are corrected; the code did not need to change.
- Each part was taken out in turn, and a check failed each time: the redraw on waking, the open picture's title, `readAt` after home answers, `readAt` in the "still waiting" view. The last is caught only by one new line: the extension's offline check now also looks for the heading "Today".

## Proof (PROVEN, headless Chromium on a desktop computer)

New check in `parent/test/browser.ts`: load, leave a picture open, stop home, move `Date.now()` on 24 hours, wake.

Before:

```
FAIL  the child's page: the laptop woke after midnight and home is out of reach
      + [
      +   'Today',
      +   '16:41 Today'
      + ]
      - null
1 FAILED
```

After:

```
ok    the child's page: the laptop woke after midnight and home is out of reach
All passed
```

- `parent/test/browser.ts` all passed, old checks unchanged. `with-server.ts` all passed.
- `npm run typecheck`: all ok. `vitest run parent`: 39 passed.
- The patch applies to a fresh clone of the base. The parent and extension browser files and the typecheck were run there.
- The extension browser file passed in full once and failed once on that same clone: "The worker never started" after the move to a new version, then three later checks, which probably follow from it. The computer was busy. The cause was not found, and the base was not run beside it. Look again if it comes back.

**Not proven:** no Chromebook was put to sleep.

## Risks and limits

- Midnight is the laptop's. A clock that is out turns the day that much early or late. If home last answered between the real midnight and the laptop's, a slow clock then calls today's pictures "Yesterday", and a fast one leaves "Today" up a day too long, until home answers. Found by reading, not run. Labels only.
- With home in reach and a clock that is out, the label can be wrong for a moment after waking, until the answer lands.
- A day with no pictures, read before midnight, then says "No pictures on this day.", though later ones were never read. The parent's day view does the same.
- The "pictures still waiting" view works out its date with the corrected clock, the count of days passed uses the plain one. A badly wrong clock could differ near midnight.

## Clashes

Other patches also touch `parent/test/browser.ts`: keep every check (`late-T12_2` has one hunk there that needs placing by hand on top of this). `late-KEEP`, `late-T10_1` and `late-T12_2` also edit `child-page.ts`: dry runs on top of this apply there without a reject. `late-TS3` and `late-TS4` edit `extension/scripts/browser.ts` and dry-run clean too. None was joined and run with this. Any other change to `child-page.ts` needs `readAt` set wherever `day` is set, and `turnTheDay()` kept in `draw()`.
