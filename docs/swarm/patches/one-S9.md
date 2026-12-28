# S9. A laptop lent to another child shows false "no word" when it comes back

**Status:** not worth doing. No code was changed, so there is no `one-S9.patch`. The fault is real and still in the base. FIX-QUEUE.md says "Not worth fixing. List it as a known gap", and having run it I agree. No row in the tuning queue covers it.

**One thing is left to do:** ACCEPTED-GAPS.md does not list it yet. This job may not edit that file. A row is suggested below.

## What is wrong (PROVEN by running)

`join` in `server/src/laptops.ts` clears `removed_at` when a laptop comes back to its first child, and keeps the first `paired_at`. `silences` in `server/src/day-view.ts` then has no way to know about the time between, and calls it silence.

A throwaway test joined one laptop to juniper, then to rowan a minute later, then to juniper again an hour later. While it was away, juniper's day was right. After it came back:

    AssertionError: after it comes back: expected [ Array(1) ] to deeply equal [ [] ]
    -   [],
    +     [ "17:01:00", "18:00:00", "no-word" ],
    Tests  1 failed (1)

## Why it is not worth fixing

- **Ordinary lending does not cause it (READ).** The laptop's number (`installId`) is kept in `chrome.storage.local`, which belongs to one signed-in Chrome profile. A child who signs in to another child's laptop with their own account is a separate laptop to us, and never touches this code. It needs a parent to type another child's code inside the first child's account, then type the first child's code again. That is mostly a mistake being put right.
- **The same thing happens** if a parent removes a laptop with `admin.mjs remove-laptop` and joins it again from the same account (READ, same two lines).
- **The harm is small.** The words are "off, away from the internet, or not running Leftajar". Nothing is limited or taken away, and it is gone after 7 days.
- **The easy cure is worse.** Moving `paired_at` to the new joining time would hide real silence before the loan, and would drop those days from the list.
- **The right cure costs too much.** Each break would have to be stored: a new table, a database step, a clean-up rule, and a change to both `silences` and `daysHeld`. Working it out from the `record` table instead would miss removals made by `admin.mjs`, which are not recorded there.

## Suggested row for ACCEPTED-GAPS.md

Under "Whose pictures are they?", with the next free number (G59 when this was written; the count of 58 at the top then becomes 59):

    | **G59** | A laptop moved to another child's code and back shows "No word" for the time between | It takes a wrong code or a removal to cause it, and hiding it could hide real silence | "If you joined a laptop to the wrong child and then put it right, 'No word' for that time means nothing." | FIX-QUEUE S9 |

## When to look again

If two children ever share one Chrome account. They should not: one account per child is a decision already made.

## The test, if anybody does fix it

```ts
import { expect, test } from 'vitest';
import { day, minute, minuteAt, setUp, start } from './helpers.ts';
const plain = (gaps: { from: string; to: string; reason: string }[]) => gaps.map((g) => [g.from.slice(11, 19), g.to.slice(11, 19), g.reason]);

test('S9: joined to juniper, then rowan, then juniper again', async () => {
  const { laptop, clock, parent } = await setUp();
  const first = await laptop('juniper', 'install-9');
  await first.call('sendMinute', minuteAt(start));
  clock.now = start + minute;
  const other = await laptop('rowan', 'install-9');
  await other.call('sendMinute', minuteAt(clock.now));
  const view = async (childId: string) => (await (await parent()).call('day', { childId, localDate: null })).laptops.map((l) => plain(l.gaps));
  clock.now = start + 60 * minute;
  expect(await view('juniper'), 'while away').toEqual([[]]);
  const again = await laptop('juniper', 'install-9');
  await again.call('sendMinute', minuteAt(clock.now));
  clock.now += minute;
  expect(await view('juniper'), 'after it comes back').toEqual([[]]);
});
```

It fails on its last line today. It was taken out of the clone, because a test that must fail would block everybody else.

## Risks and clashes

None: nothing was changed. The type check and the existing tests were not run, for the same reason.
