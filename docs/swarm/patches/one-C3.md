# C3. If the releases disk stalls, everyone is still answered

**Built. Code half only.** Patch: `one-C3.patch` (`server/src/release.ts`, `server/test/updates.test.ts`). The base did not have it.

## What was wrong

The heartbeat and the parent's overview both ask which version is newest. That waited on `stat()` of `release.json` with no limit. A disk that fails was handled. A disk that never answers was not. The laptop gives up on its heartbeat after 20 seconds, and it sends pictures only after a heartbeat, so none went.

## The change

- A look at the releases gets 2 seconds. After that, callers get the last good version, or null if there has not been one.
- The stuck look is shared until it ends. Nobody waits for it twice, and no second look starts beside it, because each holds one of Node's four file threads.
- The log says once per stall: "the disk is not answering, so the last good version stands". When the disk returns, a new version is noticed as before.
- It sits in `watchReleases`, so the public update server gains it too.

## The half not done here, on purpose

FIX-QUEUE also wants the releases on a local folder instead of NFS, in `deploy/`. **T24.2** in TUNE-QUEUE deletes that YAML altogether, which is the better cure, so this patch leaves it alone. If those files are kept, the NFS claim is still wrong: a restarted pod could not mount it.

## Proof: PROVEN by running

**The new test, before the change** (`npx vitest run server/test/updates.test.ts --maxWorkers=1`):

```
× when the releases stop answering, everyone is still answered, with the last good version 3728ms
-   "0.1.0",        +   "no answer",
-   null,           +   "no answer",
-   "0.1.0",        +   "no answer",
-   "0.1.0",        +   "no answer",
Tests  1 failed | 6 passed (7)
```

**After, all server tests, then the type check:**

```
Test Files  5 passed (5)
     Tests  41 passed (41)
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

**The real program with really stuck reads.** `release.json` in two children's folders was a named pipe, so opening it blocks a real thread for ever. (Here the read sticks, not the `stat`. The unit test covers the `stat`.)

```
Before                                          After
overview         NO ANSWER, gave up  20.0 s     answered, null   2.0 s
heartbeat        NO ANSWER, gave up  20.0 s     answered, null   0.0 s
heartbeat again  NO ANSWER, gave up  20.0 s     answered, null   0.0 s
sendMinute       answered             0.0 s     answered         0.0 s
told to stop     still running        8.0 s     still running    8.0 s
```

The patch applies to a fresh clone, matches the working copy, and its test file passes (7 of 7). A type import was then tidied in the test: the test file and the type check were run again and pass.

## Risks and what is left

- **Stopping is not mended.** With a read stuck, the program does not end by itself (last row, the same before and after). It has to be killed.
- If the first look after a start takes over 2 seconds, one heartbeat hears "no version". The next one after it finishes is right.
- Four or more stuck folders would use every file thread, and pictures would stop again. The family server watches one folder per child.
- On the public server, a child's folder nobody has asked for since it started is first found by a `stat` with no limit. A stall then delays an update check, not a picture.
- A disk that answers with an error still gives null, not the last good version, as before.
- Not tried on real NFS. Whether shared storage of this kind mounts hard is still a GUESS.

## May clash with

Anything else that edits `watchReleases` or adds to the top of `updates.test.ts`: C8, S2, S13, S14, S19 and S22. Tried on 22 December over this patch: C8, S13 and S14 apply cleanly. S19 clashes on the `vitest` import line only: keep both sides. S2's patch file was still broken when tried, so it is unchecked. S22 (no more null channel) also edits `release.ts`, near but not in the changed lines. The test file now replaces `stat` from `node:fs/promises`. It passes straight through unless a test stalls it, and only takes a path.
