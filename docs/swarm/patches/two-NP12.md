# NP12: a refused move of closing time no longer gives twice

Patch: two-NP12.patch (against factory/two/base). Changes parent/src/sheets/give.ts, adds parent/test/give.test.ts.
The base did not have this fix.

## What was wrong
The sheet sends two steps: the gift, then the move of closing time. If step 2 was refused, the sheet unlocked as if nothing
had happened, and the next press made a new id and gave again.

## The cure
Once the gift is through, the sheet remembers it. It then says "15 min given. It will not be given again.", hides the amounts,
and its button reads "Move fun to HH:MM" or "Done". The time is worked out afresh, without counting the gift a second time.
This covers the yes to an ask as well.

One change from the queue's wording: it does not resend the first id, it leaves step 1 out altogether. That also covers asks,
where the server makes the order's id.

## Proof
Checked again by a second agent, on a fresh clone. PROVEN by test:

    Test Files  5 passed (5)   Tests  49 passed (49)      parent/ (3 of them in give.test.ts)
    parent/tsconfig.json: ok   parent/tsconfig.tools.json: ok
    control-browser.ts "closing time", "lost reply", "give 15": ok   mended-browser.ts "N the later": ok

With the old sheet all three new tests fail: a gift and a yes to an ask each go twice (expected 2 to be 1), and the button
says "Give 30 min" where "Done" was expected. With the gift counted twice in the time, two fail (20:00, not 19:30).

Seen once in a real browser at phone size, with home made to refuse the first move ("That time has passed"): the words are
clear, contrast and button sizes pass, the next press moves the time, one gift in all. That check was thrown away.

The final patch file was then put on another fresh clone: identical files, 3 of 3.

## What the second check changed
- The yes to an ask was claimed but not tested. It is now.
- The test pressed "30 min", a button the sheet has hidden by then. Gone.
- The test's times would have broken once T15.1 joined, which caps the move at the minutes given. They now hold with or without it.
- The button's words are worked out in one place, with no helper.

## Clash: NP4
two-NP4.patch rewrites the same steps in give.ts, so whichever goes second fails one hunk there. By hand, keep NP4's first step
(with host.gave) and its "after", and change only the last two lines:

    if (later && now.mayMove) steps.push(() => { through = true; return host.call('press', { childId, id: second, press: { kind: 'fun-until', to: now.needed } }); });
    return sender.start(through ? steps.slice(1) : steps);

Tried with NP4, then T15.1, then this: 49 of 49 parent tests, types ok, "closing time" and all "second tap" browser checks ok.
T15.1 adds no clash with this patch. It does clash with NP4, in control.ts at 'give-15': give() needs NP4's order id too,
which is `question ?? id`.
T14.2 and T21.1 change lines just beside these. This patch goes on after them with plain "patch", but a strict "git apply" would
refuse it. No tests were run on that join. (T21.1 itself fails one hunk in give.ts after T14.2.)

## Risks
- If home cannot be read again after the refusal, the page may not yet count the gift, so the minutes shown are low and the move
  may be too early or not offered. It never gives more. With NP4 the page counts a gift at once.
- Closing the sheet forgets. A new one warns "gave 15 min ... This would be on top" for ten minutes, as before.
