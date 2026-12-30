# Rules

> **Part of 0.2, which is not released.** Nobody has run it on a real Chromebook.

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
| `usedNow` | The `used` to ask `decide` with: the server's total and what is not yet sent, by the contract's `addUp` |
| `whereItLands`, `orderFrom` | The fair day for a correction, and its order |

## One look, for enforce/

1. `clock = look(clock, reading)`, or `heard(reading, serverNow)` when the server has just said the time. After `heard`, put unsent notes and minutes through `notAfter`.
2. `notes = note(notes, timeBefore, timeNow, what was in use BEFORE)`. Save clock, notes and what is in use now in one write.
3. `used = usedNow(...)`, then `decide` for each page and `warn` for the one in front.

## Choices made here

- **A stop beats every gift**, also a later one. The other parent takes the stop back.
- **An order for a site is laid over the list.** The closest fit wins, so opening youtube.com leaves /shorts shut. It never turns homework into play.
- **fun-until also keeps the laptop open**, so homework is never more shut than fun. Of several, the newest replaces the others, even if it is shorter. It moves only the closing time: pressed in the morning, fun and the laptop still open at their usual times.
- **Stops and later closings end at 04:00**, whatever they say.
- **With `unlistedAfter` set, there is one clock for sites on no list**: the free minutes, then fun time or nothing. The buttons are then one, "I still need this page", which matters only once fun is over. Unset, the two buttons work as below.
- **Just finding out keeps fun's hours and stops.** For school does not, while it is free.
- **With `uses-fun`, a For school page has a deadline from the start:** its trust time, then fun.
- **Laptop hours that never open are ignored**, or they would shut homework all day.
- **A shut page's deadline is now**, except homework's, which is null.
- **funLeft and trustLeft are seconds**, and 0 means nothing where `askAgainAt` is null.
- **A wrong clock while offline** can give a child extra time until the server answers. The minutes then go back to the real day.
