# S2: each child's laptop is measured against its own newest version

**Status: built.** Patch: `one-S2.patch`, five files, tested on a fresh clone of the base. The base did not have it.

## What was wrong

Each child has their own folder of releases. The parent page was given one number, the newest across all the children's folders (`newestVersion(null)` in `handlers.ts`), and compared every laptop with it. So while one child was ahead, another child's up-to-date laptop read "0.1.1 is on its way". It is not on its way: that child is not offered it until a parent promotes it. It looks just like a stuck update. PROVEN by test.

One correction to the queue: the `trial` folder alone never caused this, because the server only looks at folders that a child in the household uses. It happens when two children's folders differ, or when one child is on `trial` and another is not. PROVEN by the existing test, where `trial` has 0.3.0 and the number stays 0.2.0.

The laptop itself was never told wrongly: the heartbeat already used the child's own folder. Only the parent page was wrong.

The tuning queue has no better cure. T14.1 describes the same fault (`tune/14a.md`, reason 2) but only changes the words.

## The change

- `contract/src/views.ts`: each child in `Overview` gets an optional `newestVersion`. null means nothing is offered. Left out means an older server.
- `server/src/handlers.ts`: fills it from that child's own folder. The old shared number is still sent.
- `parent/src/parent-page.ts`: compares with the child's own number, and with the shared one only if the child's is left out. Not `??`, which would bring the wrong number back for a child with no release yet.
- `home` is exported so that the whole page can be tested without a browser.
- The page's words are not changed. That is M2's job.

## Before

`npx vitest run server/test/updates.test.ts parent/test/pages.test.ts`, new tests, old code:

```
FAIL  server/test/updates.test.ts > each child follows their own folder of releases
AssertionError: expected [ undefined, undefined ] to deeply equal [ '0.2.0', null ]
FAIL  parent/test/pages.test.ts > a laptop's version is measured against its own child's, not the newest that any child has
Expected: "0.1.0, the newest"
Received: "0.1.0, 0.1.1 is on its way"
Tests  2 failed | 24 passed (26)
```

## After

`server/test`, `contract/test`, `parent/test` and `extension/test/update.test.ts`:

```
Test Files  9 passed (9)
     Tests  93 passed (93)
```

Type check, all six packages: every line "ok". Patch on a fresh clone: applies, same files as my copy, 26 of 26 pass in the two changed test files.

Deliberate break, `??` in place of the check for "left out": the new page test fails with "0.1.0, 0.1.1 is on its way" where it wants "0.1.0".

## Not run

- `parent/test/browser.ts` and `prove`. By reading, their words still hold: the practice household leaves the new field out, so the page falls back to the shared number, and `prove` has one child, on `trial`, so the child's number and the shared one are the same. The next full run should confirm it.

## Risks

- **Old page or old server:** both work. Unknown fields are dropped by the contract, and the fallback is tested. No wire record is needed, since laptops never ask for the overview.
- **Remove the shared number later:** it is kept for one release. Then drop it, the fallback and `newestVersion(null)`.
- **A releases folder that cannot be read** (a disk or permission fault, not a bad release) is now noted two or three times each time the page asks, not once. Harmless noise in the log.
- **Not mended here:** a laptop that is ahead of its child's folder still reads "the newest". `redteam/12.md` covers that.

## Clashes

- **M2** changes the same two parent files, and both patches export `home` with the same line, so plain `patch` refuses it after this one. Join with `git merge-file` and the base. Tried here with M2's copy: parent/src/parent-page.ts conflicts=0, parent/test/pages.test.ts conflicts=0, and the joined page tests and parent type check pass. Put S2 in first.
- **RT2, RT4, RT5, S6, C8, S13, S14:** each applies cleanly after this one, tried one at a time, not tested together.
- **Not tried, but near:** RT9 (`handlers.ts`, `parent-page.ts`), C3 and S19 (`updates.test.ts`), and the older sketches in `redteam/12.md`, `redteam/18.md`, `tune/14.md` and `tune/14a.md`, which quote the old `laptopLine` line.
