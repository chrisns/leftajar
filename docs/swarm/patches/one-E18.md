# E18. An update waits for a picture or a send to finish

**Built. Test only.** The code was already right, but nothing guarded it. No line of the extension changes.

## What was wrong

`restartIfQuiet` in `extension/src/worker.ts` restarts into a waiting update only when `busy()` says no picture is being taken and nothing is being sent. Take that check away and all 72 old extension tests still passed. The loss would be an unexplained minute, or a send cut off halfway and tried again later.

No row in TUNE-QUEUE.md covers this. The base did not already have the test.

## What was added

One test, run twice, in `extension/test/update.test.ts`: "lets a picture (send) finish before it restarts, though the child has stopped".

1. Hold the capture (or the `sendMinute` request) and check that something really is held.
2. The child stops and an update arrives. Chrome also says the laptop has gone idle, which is the other way in.
3. The update is noted as waiting, and there are 0 restarts.
4. Let go. There is 1 restart, the held minute has reached the server, nothing is left on the shelf and there are no gaps.

## Proof

Each half of the check was broken in the clone, then put back. `worker.ts` is now the same as the base, byte for byte.

| Broken on purpose | Result |
|---|---|
| Check removed (`if (!busy())` gone), whole extension | `Tests 2 failed / 72 passed (74)`: only the two new ones |
| `busy` ignores the picture | `Tests 1 failed / 13 passed (14)`: only "picture" |
| `busy` ignores the send | `Tests 1 failed / 13 passed (14)`: only "send" |

All fail at the same line, for the right reason:

```
AssertionError: expected 1 to be +0 // Object.is equality
> 79|   expect(l.chrome.reloads).toBe(0);
```

With the code put back:

```
 Test Files  5 passed (5)
      Tests  74 passed (74)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
```

The new test was also run 10 times alone: 10 passes. The patch applies to a fresh clone of the base and gives the same files.

## Risks

- It uses the stand-in Chrome. It proves that we do not ask for the restart, not what a real Chromebook does when asked.
- It waits 20 ms for the wrong restart to show. On a very slow machine a broken check could slip past. It could not fail wrongly for that reason, but "nothing was held" could.
- By reading only, not covered: `applyUpdate` waits for storage and for Chrome's idle answer after `busy()` has been asked. A minute that starts in those few milliseconds could still be cut off. Not worth code.
- Chrome may still put an update in when it stops the worker itself. That is Chrome's doing, and an existing test covers it.

## May clash with

- `one-M1`, `one-M2`, `one-RT20`, `one-E6` and `one-E12`: applied in that order and then this one, this patch went on cleanly and `update.test.ts` passed (15 of 15).
- `one-RT20` adds an import two lines above the import this one changes. The other order (this one first) was not tried. If a merge complains there, keep both lines.
- Seen on the way, not caused by this: `one-RT20` does not go on after `one-M2`. One piece of `parent/src/parent-page.ts` is refused and needs fitting by hand.
