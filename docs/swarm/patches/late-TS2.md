# late-TS2: TEST-PLAN.md US4, US5 and US6 as permanent tests

**No real fault found in 0.1.** The base had none of these tests. A second check corrected this patch and made it smaller.

## What is in the patch

Five new files. No existing file is changed.

| File | What it does |
|---|---|
| `server/test/heavy.test.ts` | US4: the real program takes nine full-size sends at once. Its peak memory must stay under 1 GiB. US6: 3,000 pictures (6,000 files) 8 days old. `/health` must answer within 3 minutes, with every file gone |
| `deploy/outside-check.sh` | **Not a test.** The script from `redteam/14.md` section D, which was only in that file. Installed nowhere. `PORT` (443 unless set) lets a test point it at itself |
| `server/test/outside-check.test.ts` | US5. Pings with 80 days left. Quiet when run out, with 13 days left, on a 503, or when another page answers |
| `server/test/certificates.ts` | Makes throwaway certificates on the spot. None is stored |
| `extension/test/certificate.test.ts` | US5. The laptop's code meets a run-out certificate over real TLS, keeps every picture, and sends them after renewal |

## What the check changed

- **The script did not do what it said.** Its comment said "quiet if the server does not answer ok", but any page with status 200 made it ping, such as a wrong page from the router. It now looks for the word. Tested.
- US4 read the server's last words at `exit`, which can come before they arrive. It now waits for `close`.
- US4 now also gives Node a small heap (512 MB). Node may choose a small one by itself in a container (GUESS), and a desktop computer would have hidden a crash from that.
- The two server tests repeated each other's start-up code. They are now one file.
- `extension/test/laptop.ts` is no longer touched, so that clash is gone.

## Proof

On a fresh clone of the base, after `git apply` (the whole extension folder and the new server tests):

```
US4: the server held at most 671 MiB
US6: /health answered after 1.2 s
Test Files  11 passed (11)
     Tests  141 passed (141)
typecheck: every package ok
```

The rest of the server tests were not run again: no file they use has changed. An earlier run of them all passed.

US4 over several runs: 620 to 671 MiB, and 684 in an earlier run. A heap of 256, 512 or 4,096 MB made no difference (633 to 645).

Each test seen to fail with the code broken, then the code put back:

| Broken on purpose | Result |
|---|---|
| Laptop gives a minute up when the connection is refused | `minute 0: expected [ Array(34) ] to include +0` |
| Script asks for 10 days, not 14 | 13 days left: `expected 1 to be +0` (it pinged) |
| Script takes any page as "ok" | `expected 1 to be +0` |
| Server keeps 64 MB more for each send | 1,145 MiB, fails |
| Server answers without waiting for the deleting | `expected 5838 to be +0` |
| 70 ms added to each deletion (first version) | fails after 181 s |

The US5 tests also pass with macOS's own `/usr/bin/openssl` (LibreSSL).

## What these do not show

- **US4 on the real server.** Measured on a desktop computer, with no container limit in force. Measure once on the server it will run on. The server has no cap on sends at once, so many more than nine could still pass 1 GiB. Each laptop sends one minute at a time, so nine is already far beyond one household.
- **US5 in Chrome.** Not run. Trusting a made-up authority would mean changing the test computer's settings. A failed connection rejects `fetch` with a `TypeError` in every browser: DOCUMENTED, [Fetch standard](https://fetch.spec.whatwg.org/), updated 21 December 2026. That Chrome treats a run-out certificate so: GUESS here. The child's and parent's pages were not asked.
- **US6 on the server's own disk.** The server commits to the database once for each picture, 3,000 times, and each waits for the disk (`synchronous = FULL`, `clean-up.ts`). On a Mac that wait is much shorter than on Linux, because SQLite does not force the drive there unless asked: DOCUMENTED, [fullfsync](https://www.sqlite.org/pragma.html#pragma_fullfsync), read 23 December 2026. At 60 ms a commit, 3,000 take 3 minutes. An SSD should be far quicker, but run it once on the real disk. If it is slow, one transaction for many pictures is the mend.
- Nothing runs the outside check yet. That is T23.4 and needs a parent.

## Risks

- The tests need `openssl` and `curl` on the path.
- `setDefaultCACertificates` came in Node 22.19 ([Node 22 documentation](https://nodejs.org/docs/latest-v22.x/api/tls.html), read 23 December 2026). `package.json` allows 22.18, where the laptop certificate test would not start. This run used Node 26.
- US4 sends about 150 MB at once, and US6 writes 6,000 tiny files. Both take seconds.

## May clash with

- **T23.4.** `docs/future/reliability-week/research.md` Part B has its own version of the outside check, which asks for only **10 days**. That one would ping with 13 days left, against US5. T23.4 should add its extra lines to `deploy/outside-check.sh` and keep 14 days, not make a second script.
