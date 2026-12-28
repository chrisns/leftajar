# S17. The hour of grace for uploads under way is now tested

Status: built, one test, no product code changed. Patch: `one-S17.patch`.
The base had no such test. No row in the tuning queue closes this item. T7.2 is a neighbour, not the same thing: it is about the clean-up at start, this is about the hourly one.

## What was wrong

A picture is written to the disk first and noted in the database last. Until then it looks like a leftover. The hourly clean-up spares unknown files for an hour (`strayAgeMs`, `server/src/family.ts` 15), and nothing checked that. PROVEN: with it set to 0, the eight older tests in `days.test.ts` still pass.

## The change

`server/test/days.test.ts`, one test. It calls the same clean-up that runs every hour, on:

| File | Age | Must |
|---|---|---|
| Unknown | new, and 59 minutes | stay |
| Unknown | 61 minutes, and a two-hour-old `.part` | go |
| Two real pictures with a row | two hours | stay |

The last row goes slightly beyond the queue. Test files are always seconds old, so the grace itself was hiding whether noted pictures are spared. Without that check every picture would be deleted after an hour, and no test in this file noticed.

## Proof (run here)

The product code is right today, so the code was broken on purpose, four ways, one at a time. Each time only the new test failed (`1 failed | 8 passed`):

| Broken | What the test said |
|---|---|
| Grace 0 | `- "just-now"`, `- "nearly-an-hour"` missing |
| Grace two minutes | `- "nearly-an-hour"` missing |
| Grace a day | `+ "over-an-hour"`, `+ "two-hours.part"` still there |
| Noted files not spared (`picture-files.ts`, the `known.has` line) | both real pictures missing |

Code put back: `Tests 9 passed (9)` in this file, `5 files, 41 tests passed` for the server, and both server type checks ok. `server/src` is identical to the base. The patch applies to a fresh clone and gives the same files as this one.

## Risks and limits

- It sets file dates by the real clock, because the code compares them with the real clock. A minute of room each side makes a slow machine harmless.
- It does not race a real upload against the clean-up. It proves the rule that protects one.
- The clean-up at start still has no grace at all. T7.2 is the cure.

## May clash with

- **T7.2** changes the same import line in the same way (`utimesSync, writeFileSync`). Keep one copy. The two tests do not disagree: hourly stays an hour, start becomes two minutes.
- **S4** and **S16** add tests elsewhere in this file. All three go on in the order S4, S16, S17, and the file then passes (`11 passed`).
