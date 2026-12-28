# The policy engine

A pure policy engine a parent could follow. It looks at the wall clock, runs down the house rules in the order the contract README gives, and asks to be called again within a minute. It began as `engine-c`.

Only `outlook`, which is for showing and never for deciding, looks ahead. It jumps between the moments when something can change, up to 14 days on. Two tests check that against asking `decide` minute by minute: `minute-walk.test.ts` for the first 30 hours of 400 random households, and `far-walk.test.ts` for the whole 14 days of 60, with locks and grants that begin or end days away.

`src/decide.ts` is the whole of the rules. Read that first.

```ts
import { decide, outlook } from './index.ts';

const verdict = decide({ policy, now, url, leisureUsed, extraGrants, lock });  // allow or block
const view = outlook({ policy, now, url, leisureUsed, extraGrants, lock });    // what to show the child
```

| Export | Gives |
|---|---|
| `decide` | The contract's `Decide` |
| `outlook` | The verdict, the next change and when it opens, seconds until it stops, time that still fits into today's hours, and a sentence for the child |
| `createEngine` | Both in one object. No state |

Counting time, choosing the tab it belongs to and warning the child are the extension's job (`extension/src/counting.ts`). `engine-c` had its own versions. Nothing used them here, so they are gone.

## What the caller must do

- Pass server-corrected time. A pure function cannot tell that a child changed the clock.
- Check `decide` on every navigation and at `recheckAt`. Use `outlook` for the badge or the blocked page, not to decide a navigation: see speed.
- Pass the day's total from every laptop, for the local day that `now` falls on. A total for another day counts as nothing used.
- Pass a policy that went through the contract's `Policy.parse`. `decide` does not check it all. It throws for an unreadable time, a missing plan, and today's sums: minutes that are not whole numbers from 0 to 1440, and hours not written as `09:00`. It does not check the other days, site names, categories or the calendar.
- Decide what happens if `decide` throws.
- Never log a page whose category is `confidential`.

## Choices the contract leaves open

- **Two laptops at once** are added together, so leisure on both for ten minutes costs twenty. Homework on one and leisure on the other costs only the leisure.
- **Laptops that cannot reach the server** cannot see each other's use. Each can spend what was left when they last spoke.
- **Clock changes:** a window between 01:00 and 02:00 does not happen in March and happens twice in October. The minutes allowed stay the same.

## Differences from engine-c

- When the policy and a command both hold a grant with one id, the policy's copy counts.
- Used time that is negative or not a number throws, where it used to give free time.
- The words are engine-b's, and `outlook` no longer walks minute by minute.

## Tests

`npx vitest run app/test/engine`: the shared cases, the tables of worked cases from all three engines, and claims checked over random households. A failure prints its seed. Not measured on a Chromebook.
