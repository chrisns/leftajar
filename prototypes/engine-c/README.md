# Engine C: ask again every minute

A pure policy engine a parent could follow. It looks at the wall clock, runs down the house rules in the order the contract README gives, and asks to be called again within a minute. It never works out in advance when a window opens, when midnight falls or when the clocks change, so none of those needs special code.

`src/decide.ts` is the whole of the rules. Read that first.

```ts
import { decide, outlook, warningDue, addLaptops, chargeTick } from '@prototype/engine-c';

const leisureUsed = addLaptops([here, elsewhere], now, policy.timeZone);
const verdict = decide({ policy, now, url, leisureUsed, extraGrants, lock });  // allow or block
const view = outlook({ policy, now, url, leisureUsed, extraGrants, lock });    // what to show the child
const warning = warningDue(policy.warnAtMinutes, secondsBefore, view.stopsInSeconds); // 10, 5, 1 or null
```

| Export | Gives |
|---|---|
| `decide` | The contract's `Decide` |
| `outlook` | The verdict, the next moment the page stops or opens, seconds until it stops, a sentence for the child, and when to look again so warnings are on time |
| `warningDue` | Which warning to show now, if any |
| `addLaptops`, `leisureFromHistory` | Today's leisure from several laptops, or from activity spans |
| `chargeTick` | The day's total after one more tick of leisure |
| `tabToCount` | The one tab a second belongs to |
| `createEngine` | All of these in one object. No state |

## What the caller must do

- Pass server-corrected time. A pure function cannot tell that a child changed the clock.
- Check `decide` on every navigation and at `recheckAt`. Use `outlook` for the badge or the blocked page, not to decide a navigation: see speed.
- Call `chargeTick` at least once a minute. Longer gaps are charged as one minute, on the view that the laptop slept.
- End activity spans at local midnight. A span names only one day.
- Keep yesterday's total for a while. If a clock correction steps back over midnight, `chargeTick` starts that day from nothing.
- Decide what happens if `decide` throws. It does so for an unreadable time or an unvalidated policy.
- Never log a page whose category is `confidential`.

## Choices the contract leaves open

- **Two laptops at once** are added together, so leisure on both for ten minutes costs twenty. Homework on one and leisure on the other costs only the leisure.
- **Laptops that cannot reach the server** cannot see each other's use. Each can spend what was left when they last spoke.
- **Idle child:** a tab counts only if it is playing. An idle game in front of a playing lesson is free.
- **Warnings** cover any stop that can be foreseen: minutes, hours or the end of a grant. After a gap only the nearest is shown, and extra time makes later ones due again. A parent's lock gives no warning.
- **Clock changes:** a window between 01:00 and 02:00 does not happen in March and happens twice in October. The minutes allowed stay the same.

## Speed

On a desktop computer, `decide` took 0.05 ms and `outlook` up to 124 ms when nothing changes for two days. A Chromebook will be slower and has not been measured. Nearly all of it is the contract's `localNow` building a new date formatter each call: 0.038 ms against 0.004 ms with one kept. Keeping one per time zone in the contract would make `outlook` several times faster.

## Tests

`npx vitest run engine-c`, about 20 seconds. The 40 shared cases, a table of worked cases, and claims checked over random households. A failure prints its seed. Nothing here has run in an extension or on a Chromebook.
