# TS1: a stranger floods the servers (TEST-PLAN US1, US2, US3)

23 December 2026. Base: `factory/late/base`. Patch: `late-TS1.patch`, applied from the root with `patch -p1`. Checked and corrected by a second agent.
New file `server/test/flood.test.ts`, and one more test in `server/test/http.test.ts`. They run on a desktop computer only, with made-up data.

The base had small versions of US1 and US2 in `server/test/http.test.ts` (one connection, no flood; six cut uploads). Nothing covered US3.

## What was wrong

**The update server could be taken past its memory limit (US3).** `deploy/updates.yaml` allows it 192 MB. Each download got its own copy of the package, held until a slow caller took it. 200 downloads at once that do not read:

| Package | Base | Mended |
|---|---|---|
| about 170 kB (the size built today, zipped) | 240 MB | 112 MB |
| 1 MB (what the test uses) | 685 MB (first agent's figure) | 115 MB |

PROVEN on a desktop computer, as resident memory of the process. **GUESS** that Linux in a container behaves the same: its count also includes socket buffers, and nothing was run in a container.

**How bad:** low. Kubernetes would restart it, which the row also accepts if it answers within a minute, and `redteam/8.md` called this not worth building for 0.1. A late update is the only harm. It is mended because the cure is small. If it is not wanted, leave out the two source files and US3, and keep the rest.

**The cure.** `updates.ts` hands out views of the one package it holds, 64 kB at a time, and says its length. `http.ts` streams a reply that says its length, only as fast as the caller reads. Every other reply goes as before. Both halves are needed: with either file put back alone, US3 fails (495 MB and 701 MB).

US1 and US2 showed no fault.

## What the check found and changed

- **A new fault in the first patch, now mended.** Somebody who asked for a package and left before the answer began was logged as "Internal error" (`ERR_STREAM_UNABLE_TO_PIPE`, nearly every time). The base logs nothing. A stranger could have filled the log. `http.ts` now looks first whether the caller has gone. A real fault while sending is still logged. PROVEN with twelve mixes of timing and way of leaving, on the base, the first patch and this one.
- New test for it. It also asks for the headings only and then the package, on one connection.
- US3 checked only the size of what arrived. It now compares the bytes, and fails if the memory was never read.
- US2 lost its count of wrong passphrases. Nothing in the test restarts the program, so an answer already proves the same process.

## Proof

Broken on purpose, one at a time, then put back:

```
US1, refused bodies left unread:     × one overview took 4093 ms
US2, throw when a body is cut off:   × connect ECONNREFUSED
US3, base http.ts only:              × expected 518897664 to be less than 201326592
US3, base updates.ts only:           × expected 734937088 to be less than 201326592
Leaving at once, first patch:        × expected [ [ …(1) ], … ] to deeply equal []
```

After, on a fresh clone with the saved patch:

```
npx vitest run server:   Test Files 14 passed (14), Tests 93 passed (93)
server/tsconfig.json: ok, server/tsconfig.tools.json: ok
US1 slowest overview: 288 ms (nine looks). US3: 115 MB at most.
```

The two changed test files also passed twice before that. The two figures come from the same tests with a line to print them, since taken out.

## What the tests do not do

- **US1:** the reverse proxy is a small stand-in that shares four kept-open connections. It is not a real proxy. 200 posts in all (20 of each size to each address), not 200 of each: no load tests. The parent looks again 20 ms after each answer, not every second.
- **US3:** callers connect 20 at a time (some systems turn away more than 128 new ones at once), then all ask together. Memory is read with `ps`, so it needs macOS or Linux.
- Run on Node 26. The image is Node 22: not run there. The error code for a caller who leaves half way was seen on Node 26 only. If Node 22 used another, the harm is a line in the log.

## Risks

- `http.ts` now has two ways to send. Only a reply with `content-length` is streamed, and today only the package has one. Anything added later that sets that header is streamed too.
- US3 weighs memory, so another Node version or machine could read higher. There is about 75 MB to spare.
- The tests add about 9 seconds.

## May clash with

Any patch touching `server/src/http.ts`, `server/src/updates.ts` or `server/test/http.test.ts`.
