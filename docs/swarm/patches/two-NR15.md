# NR15: "the later save wins" was not tested

## What was wrong
Tests only. `rulesFor` (contract/src/rules.ts) rightly takes the highest version among rules that have started.
In the only sample, version and start date rose together, so picking the latest start date passed too.

This happens in ordinary use: a parent saves rules for tomorrow, then saves again for today. Tomorrow, the second save must win.

## Change
One assertion in contract/test/rules.test.ts: version 2 from the 9th, version 3 from the 8th. On the 9th expect 3.
No product code changed.

## Checked by a second agent
The first build also asserted the list in the other order. No break needed it, so it was removed.

`rulesFor` was broken in four ways, and the test file run each time:

| Break | Result |
| --- | --- |
| Latest start date wins, OLD test | passes, 13 of 13: the gap was real |
| Latest start date wins, new test | fails, expected 2 to be 3 |
| First in the list wins | fails, expected 2 to be 3 |
| Last in the list wins | fails on an older line, expected 1 to be 2 |
| Latest savedAt wins | fails on an older line, expected 1 to be 2 |

The server picks rules with its own SQL (`rowOn`, server/src/control/rules.ts). Broken the same way, server/test/control
already fails ("rules saved for tomorrow leave today alone, and the laptop holds both"). Nothing to add there.

Fresh clone of the base with the patch: contract/ 5 files, 49 tests passed. `npm run typecheck`: every settings file ok.

## Risks
None: tests only.

## May clash with
NF7, NR1, NR2, NR8, NR10, NR11, RT13 and T14_2 also change this file. NR15 applied cleanly after each one alone
(patch -F3). All of them together was not tried, and the tests were not run on those pairs.
