# TU7. Rows U19, U20 and U21 as permanent tests

22 December 2026. Base: `factory/one/base`. Patch: `one-TU7.patch`, from the top of the 0.1 tree with `patch -p1`.
PROVEN means run here, on Node 26 on a desktop computer, with made-up data. No real disk was filled, and nothing ran on a laptop, in the VM or on a server.

**In short:** 9 new checks. They found four faults that others had already mended in their own patches, so I copied those mends word for word. U20 was already sound.
**U21 is only finished with `one-RT12`.**

## What was wrong

| Row | Base | Now | Whose mend |
|---|---|---|---|
| **U19** A save fails as full | The log said only `ERR_SQLITE_ERROR` | It says `13 database or disk is full`. The next request already worked | `one-S7` |
| **U19** 11%, 10% and 9% free | Nothing was ever said | "Nearly full" at 9% only | `one-RT20` (this part only) |
| **U20** The clocks go back, 31 October 2027 | Sound | Test only | |
| **U20** Midnight with the page open | Sound | Test only | |
| **U21** A package that adds `cookies` | **Signed and staged** | Refused, nothing changed | `one-RT12` (this part only) |
| **U21** The address moved in both files | Worked, but the refusal said it "cannot change" | It says to change `history.json` too | T6.2, `tune/6.md` 4B. Do not build T6.2 again |
| **U21** Locked key, wrong passphrase, failed test, `promote`, `restage` | Not tested here | **Not in this patch** | `one-RT12`, whole |

I did not copy the rest of RT12: it is several hundred lines and complete. I ran its tests with mine and broke two things in it. See "For whoever joins RT12".

## The tests

- `server/test/full-disk.test.ts`: a real "full" from SQLite (it is told not to grow), over real requests. A heartbeat then works, no picture is left without its minute, and the refused minute is taken once there is room.
- `server/test/nearly-full.test.ts`: RT20's file, unchanged.
- `server/test/clock-change.test.ts`: the two October pictures, the later one arriving first. Then 23:55 to 00:03.
- `parent/test/clock-change.test.ts`: one strip reading 01:58, 01:59, 01:00, 01:01, under "Sunday 31 October".
- `parent/test/browser.ts`: the page open from 23:58 to 00:03, and the "nearly full" line. `household.ts` now takes "today" from the pretend server's clock.
- `release/test/release.test.ts`: `cookies`, and the moved address.

## Proof before (new tests, old code)

~~~
× a full database: ...        + "Internal error: Error ERR_SQLITE_ERROR"
× a parent is told ...        expected [ undefined, undefined, undefined ] to deeply equal [ false, false, true ]
× ... cookies is refused      promise resolved "{ release: ... version 0.1.1 }" instead of rejecting
× the address can be moved    Received: "baseAddress was fixed at the first release and cannot change: ..."
FAIL  home is nearly full: said, and only then
ok    midnight passes with the page open: the evening goes to Yesterday and nothing is lost
~~~

## Proof after

~~~
vitest run server contract release parent    13 files, 131 tests passed
node parent/test/browser.ts                  All passed (32 jobs)
npm run typecheck                            all 11 projects ok
~~~

**The real commands,** in a throwaway copy with a throwaway key. Only the tests and the build were stood in for:

~~~
settings.json only:    REFUSED: ... To move it on purpose, change it in history.json as well    (exit 1)
history.json too:      trial: 0.1.0 ... https://moved.example/update/trial/update.xml            (exit 0)
released again:        RELEASED 0.1.1 trial
~~~

**Broken on purpose,** one at a time, then put back:

| Broken | What failed |
|---|---|
| The failed undo hides the first error | full-disk: not 13 |
| A failed save leaves its picture files | full-disk: 16 files, not 14 |
| Warns at 20% | nearly-full |
| Minutes in order of arrival | October, server |
| Gaps measured on the wall clock | October, server: a false gap |
| Strips sorted by the time shown | October, page: 01:00 before 01:59 |
| "Today" five minutes late | Midnight, server |
| The page keeps the day it opened on | Midnight, page |
| `update.xml` not written again | The moved address |
| `cookies` on the agreed list | The cookies test |

One break is **not** seen: taking our own undo out altogether. When full, SQLite has already undone the change, so this row cannot show it.

## For whoever joins RT12

With S7, RT20, RT12 and this one together, 133 server, release and parent tests passed and types were ok. Asking for the passphrase before the tests fails 3 of RT12's tests. But **writing the passphrase to a file beside the key passed all of RT12's tests.** RT12 does not do that. This test guards it. It passed on the joined copy and caught that break. Add it to the end of `release/test/guard.test.ts`:

~~~ts
test('the passphrase is never kept or said: not beside the key, in the history or in a package', async () => {
  const said = [vi.spyOn(console, 'log'), vi.spyOn(console, 'error')].map((s) => s.mockImplementation(() => undefined));
  const person = { ...parent(), unlock: unlockFrom(join(home, 'locked.pem'), async () => passphrase) };
  await release(home, work, person, 'patch');
  work.code = 'bad';
  await release(home, work, person, 'patch');
  await undo(home, work, person, '0.1.0');
  for (const name of readdirSync(home, { recursive: true }).map(String)) {
    const path = join(home, name);
    if (statSync(path).isFile()) expect(readFileSync(path).includes(passphrase), name).toBe(false);
  }
  expect(JSON.stringify(said.map((s) => s.mock.calls))).not.toContain(passphrase);
});
~~~

## Risks

- "Full" is SQLite's own page limit. A truly full disk may show first as `ENOSPC`, from the picture file. That is row US7.
- Not run on Node 22, which the server uses. S7 has the note on that.
- Anything new in the manifest is now refused until added to `agreed` in `check-package.ts`. 0.2 will need `declarativeNetRequest`, `content_scripts` and `web_accessible_resources` there (from `one-RT12.md`).
- Moving the address does not change Google's policy. A person must.

## May clash with

I put each patch that touches the same files on the base, then this one. The rest went on clean.

| Patch | Do |
|---|---|
| `one-S7`, `one-RT20`, `one-RT12` | Same lines in both. Put those three in first, then take only the new parts of this one, below |
| `one-P1`, `one-P5` | One line in `parent-page.ts`, the "nearly full" one. Place it by hand above "No children yet". With P5 joined this way every browser job passed, P5's two midnight jobs included. P1 was not run |
| `one-P15` | `parent/test/browser.ts`: keep both |
| `one-S2`, `one-S6` | Lines side by side in `handlers.ts`, and in `views.ts` for S2. Keep both. Not run |

After S7, RT20 and RT12 (this command was run, and applied clean):

~~~sh
git apply --include='*/test/clock-change.test.ts' --include='server/test/full-disk.test.ts' --include='parent/test/*' \
  --include='release/src/records.ts' --include='release/test/release.test.ts' one-TU7.patch
~~~
