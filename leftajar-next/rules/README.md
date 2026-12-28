# Rules

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../leftajar/README.md) has, against requests from other websites and against guessing passphrases. Some tests of these parts fail: see [the README one level up](../README.md).

Is this page open, what does a second cost, when must it stop. Pure: no clock, storage, network or browser. The house rules are `at()` in `src/case.ts`. Read that first.

`decide` is the seam. The rest are helpers the contract does not name:

| Ask | Gives |
|---|---|
| `stopsAt` | When an open page will shut and why, homework too (`decide` gives homework no deadline) |
| `warn` | What to tell the child now: this page will shut, or trust time is about to become fun time. Save `told` |
| `opensAt` | When a shut page opens by itself. For showing only |
| `roomForFun` | Seconds of fun hours left today. 15 minutes given at 18:50 is ten |
| `look`, `heard`, `timeOf` | The time at home, on a clock a child can change |
| `note`, `finished`, `notAfter` | This laptop's minutes: count, send, and mend after a wrong clock |
| `addUp`, `usedNow` | The server's total, and the `used` to ask `decide` with |
| `whereItLands`, `orderFrom` | The fair day for a correction, and its order |

## One look, for enforce/

1. `clock = look(clock, reading)`, or `heard(reading, serverNow)` when the server has just said the time. After `heard`, put unsent notes and minutes through `notAfter`.
2. `notes = note(notes, timeBefore, timeNow, what was in use BEFORE)`. Save clock, notes and what is in use now in one write.
3. `used = usedNow(...)`, then `decide` for each page and `warn` for the one in front.

## Choices made here

- **A stop beats every gift**, also a later one. The other parent takes the stop back.
- **An order for a site is laid over the list.** The closest fit wins, so opening youtube.com leaves /shorts shut. It never turns homework into play.
- **fun-until also keeps the laptop open**, so homework is never more shut than fun. Of several, the newest replaces the others, even if it is shorter. Pressed in the morning, it opens fun before its usual time too.
- **Stops and later closings end at 04:00**, whatever they say.
- **Just finding out keeps fun's hours and stops.** For school does not, while it is free.
- **With `uses-fun`, a For school page has a deadline from the start:** its trust time, then fun.
- **Laptop hours that never open are ignored**, or they would shut homework all day.
- **A shut page's deadline is now**, except homework's, which is null.
- **funLeft and trustLeft are seconds**, and 0 means nothing where `askAgainAt` is null.
- **A wrong clock while offline** can give a child extra time until the server answers. The minutes then go back to the real day.
