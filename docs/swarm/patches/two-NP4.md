# NP4. A second tap just after a gift gave the minutes twice

Patch: two-NP4.patch, against factory/two/base. The base did not have the fix. Checked and corrected by a second agent on 23 December.

## What was wrong
- Card button ("Give 15"): after home said yes, the page only knew of the gift once it had read home again. If that read failed, the next tap saw no recent gift and gave again, with no question. The same after a one-tap "yes" to an ask.
- Give sheet: it stayed open, with a live button, while home was read again. If the notes were slow, a second tap gave the same minutes again.
- Narrower than the item says: a tap while the *control* read is merely slow was already safe, because the second tap asks home first and waits.

## Cure
Not the list's "stay busy until read again, or 5 s". Instead:
- host.gave(): once home says yes, the page counts and draws the gift at once. The next tap sees it and asks "this would be on top", even if home cannot be read.
- The Give sheet shuts as soon as the gift is through, and home is read behind it.
No timer, and the buttons never stay locked when a read fails (the item's risk).

## What the check changed
- **Wrong in the first patch: Take back after a yes.** The page kept the gift under the ask's id, but the server makes a new id (server/src/control/asks.ts, sayYes calls addNew). "Take back" on that line would have been refused as "No such order", with words about an old server. The button is now left off that line until home has been read (cards.ts).
- **Wrong in the first patch: a yes could show twice for a moment**, if the page's own minute read came back before the reply to the yes. Now an ask that is already answered is not counted again. By reading, no test of its own.
- The sheet shut but the card kept the old number until home was read. It is now drawn at once.
- Taken out: a wait in the sheet's after() that nothing used.

## Proof (PROVEN, run 23 December, pretend household in a real browser)
New tests on a fresh base with only the test file changed: 4 of 5 fail.

    ok    a second tap while the page is read again after a gift is not a second gift
    FAIL  a second tap when the page could not be read again after a gift asks first          2 presses, not 1
    FAIL  a second gift, after a yes, when the page could not be read again asks first        the gift is not on the page (before this check was added: 1 press, not 0)
    FAIL  a second tap in the sheet while control is read again is not a second gift          the card had the old number (the gift itself was single)
    FAIL  a second tap in the sheet while notes is read again is not a second gift           [30, 30] not [30]

The first passes on the base: it is a guard, not proof. With the patch but without its cards.ts part, the Take back check fails by itself (1 button, not 0).

On a second fresh base with the patch applied:

    all five: ok
    parent/tsconfig.json: ok, parent/tsconfig.tools.json: ok
    vitest parent/test: 4 files, 46 tests passed
    control-browser.ts: "Every job done."
    mended-browser.ts: "All passed"

## Risks
- Until home is read, the card shows the gift as the page wrote it: by "You" if the page does not know the name, and "waiting for the laptop". The next read replaces it.
- If that read fails, the gift sheet has already shut. The page's own "could not be read" line is what says so.
- After a yes that was not read back, the next gift from the sheet may ask once more than it needs to, because the id changes when home is read. It never gives twice.

## Seen, not mended (GUESS, by reading only)
- A one-tap gift "asks home first". If another read starts meanwhile (the other child's gift, or the minute's refresh), refreshControl() returns early and the check runs on the older state. This was so before.
- A parent who shuts the sheet while its gift is still on its way, then taps the card's button, can give both. The sheet and the card do not share a sender. This was so before.

## Clashes
Each patch below was applied alone to the base, and this one dry-run on top. Not tested together.
- **Mend by hand:** T14_2, T15_1, T9_3 and TS3 (one hunk of control.ts each). NP12 (the only hunk of give.ts). In control.ts keep both changes to give(): this patch's orderId and gave() call, and theirs (T14_2 passes true to start(), T15_1 and TS3 pass askId to settle()). T9_3 only touches the line next to give-15: keep both. In T15_1 and TS3 give-15 may answer an ask, so there the new orderId is `question ?? id`.
- **Type check at the join:** the hand-made Host in the tests of RT6 and RT13 will need `gave: () => undefined`. NP12's has it already.
- NP12 counts on the page having the gift once it is through, and gave() makes that so sooner.
- **No rejects:** NE5, NP2, NP3, NP6, NP8, NP9, NP11, NP17 to NP23, RT4, RT10, RT13, RT16, RT18, RT21, RT24, T11_3, T13_2, T16_1, T21_1, T9_2.
