# late-TS3: US7, US10 and B1 as tests

23 December 2026. Against the base. Checked a second time and corrected the same day. **No fault found in the product.** Tests and one proof script only, plus part of a sentence in README.md.

| Row | Test | Where it runs | Claim |
|---|---|---|---|
| US7 full server disk | `server/test/real-disk-full.test.ts`, on a real 40 MB disk made with `hdiutil` | `npm test`, Mac only, 3 seconds | PROVEN on macOS HFS+. GUESS for the Linux server |
| US10 fresh install | `proof/scripts/fresh-install.ts`, added to `proof/scripts/all.ts` | `npm run prove` | PROVEN, npm 11.19.1, from npm's cache only |
| B1 newer database | New check in `extension/scripts/browser.ts`, "after an undo past a newer database, what waited is sent, and so are new ones" | `npm run browser`, `npm run prove` | PROVEN, Playwright's Chromium 151 |

## What the second check changed

1. **Name clash, would have blocked joining.** `leftajar` already has `server/test/full-disk.test.ts` (row U19: SQLite told it may not grow). Ours made the same path. Now `real-disk-full.test.ts`. Both are worth having: U19 runs anywhere, this one fills a real disk.
2. **US7 never showed it recovers by itself.** Room came back only after a restart. Now the same running server must take the waiting picture first, and then the restart part follows. It does.
3. **US10 copied whatever lay in the folder**, which in a real tree could include the household's settings, a key or a `data` folder. It now copies what git lists. The second pass starts from an empty folder, not on the first pass's leftovers. It needs a git folder, and says so if there is none.
4. **B1 only called the picture queue by hand on an ordinary page**, and the added lines were never proven apart from the old ones. That addition is gone, and the old check is untouched. The new check does it to the joined extension: home away, one minute waiting, its own database moved to version 99 with an extra store, extension reloaded, home back. Both minutes must reach the server.

## What the full disk really does

1. Nearly full (60 kB free): a picture is refused (ENOSPC) and leaves no part file. Heartbeat and opening a day work.
2. Full, once the hourly clean-up has emptied SQLite's log: heartbeat, opening a day and removing a laptop fail (SQLite 13). The overview still opens.
3. Room again: the same server goes on, the laptop is still joined, the waiting picture is taken.
4. Restart while full: the first run saw "unable to open database file", so the program would stop and be started again. The test allows either, and checks nothing is lost.

"Press stop" does not exist in 0.1. The test uses "remove laptop" as the parent's write. Add stop when 0.2 is joined.

## Proof

US7: 1 passed, three times running, about 3 seconds each, no disk left mounted. Broken on purpose:

```
part file no longer removed (picture-files.ts):
  AssertionError: expected [ …(3) ] to have a length of 2 but got 3
a look that cannot be noted is given anyway (handlers.ts):
  AssertionError: promise resolved "{ childName: 'Juniper', …(6) }" instead of rejecting
```

B1, the **whole** of browser.ts, which had not been run before:

```
as built:  All passed (exit 0)
VersionError fallback removed (shelf-database.ts):
  FAIL  after an undo past a newer database, ...: Never happened: both sent
```

US10, inside npm's own environment as `npm run prove` has it (`npm_config_offline=true npm exec -c 'node proof/scripts/fresh-install.ts'`): npm ci, check and build, then npm install, check and build. "A fresh copy installs, checks and builds", exit 0, and the folder it was started from kept its own node_modules. An earlier run showed that it fails when a package is missing from the lock file.

Type check: all ok. On a fresh copy of the base with only this patch, the US10 script ran again: both installs, both builds, and 34 files, 396 tests passed twice, the US7 test among them. The fresh copy is the same, file for file, as the one browser.ts ran on.

## Not proven

- The whole of `npm run prove` in one go.
- That `min-release-age` holds anything back. `npm ci` ignores it (redteam/12), and `npm install` with a full lock file chooses nothing new. US10 shows only that the lines do no harm.
- A fresh install with an empty npm cache, or with the server image's own npm.

## Risks

- The US7 test mounts a small disk (not shown in Finder) and unmounts it at the end. A killed run can leave it mounted: `hdiutil detach` it. Where `hdiutil` is not allowed the test fails rather than skips.
- The 60,000 for "nearly full" suits HFS+. If a later macOS moves that line, it is the number to tune.
- `fresh-install.ts` runs the whole check twice, so `npm run prove` is a few minutes longer. The new browser check adds about a minute.

## May clash with

- **late-T22_1** changes the same README.md paragraph (`npm run prove`). Keep both sentences. The late patches in the folder do not touch `all.ts` or `browser.ts`; older one- and two- patches may.
- A change to the full-disk answer (redteam/20 patches) may need `real-disk-full.test.ts` updated.

The patch was tried without writing (`patch --dry-run`) on `leftajar/` and fits.
