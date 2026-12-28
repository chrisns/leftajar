# P8. "What the gaps mean" shut by itself at each refresh

**Status: built, both halves.** The base had neither. The `open` half is the same cure as T14.1 and `tune/12.md` change 1. Do not put it in twice.

## What was wrong

Once a minute the page is redrawn, and the redraw takes away any attribute it did not write itself (`parent/src/html.ts`). Two of those belong to the person reading. PROVEN, below.

- `open` on the panel, so it shut while being read. Both the parent's and the child's page.
- `data-at` on a strip, the place a site button reached. The next press went back to the first place instead of on to the next.

## What changed

- `html.ts`: the redraw leaves `open` alone on a `<details>` panel, and `data-at` alone on anything else. Three lines, for every panel, now or later.
- `browser.ts`: three new checks. The panel, on each page: opened, it stays open. Shut by hand, it stays shut. The site button: the second place, a refresh, then the third.

## Proof

Run 22 December 2026, in a real browser with a pretend household and its clock moved on 61 seconds.

**Before**, `node parent/test/browser.ts`, new checks and old code. The 30 older checks passed:

```
FAIL  a minute later: an opened panel stays open: parent
      it shut by itself
FAIL  a minute later: an opened panel stays open: child
      it shut by itself
FAIL  a minute later: a site button goes on to the next place
      went from 2046 to 0
3 FAILED
```

**After**, same command, all 33 checks:

```
ok    a minute later: an opened panel stays open: parent
ok    a minute later: an opened panel stays open: child
ok    a minute later: a site button goes on to the next place
All passed
```

Also after: the type check is ok for every package, `parent/test` 19 passed, `with-server.ts` all passed.

The patch applies to a fresh clone of the base with `git apply --check` and `patch -p1`, and gives the same files as my clone.

## Still true

- **If home drops out and comes back, the panel can still shut.** The page then makes the panel anew, so there is no `open` left to keep. That is P7, and its patch keeps the panel in place. Put both in. I did not run the two together.
- The child's page gets this only with the next extension release.
- `leftajar-next` has its own copy of `html.ts`, not touched. It needs the same change.

## Risks

- Code can no longer shut a panel by drawing it without `open`. Nothing does that today.
- A strip keeps its place only while it is the same strip: its key comes from its first minute, so another day starts afresh. PROVEN by reading, not run.
- Not tried on a real phone.

## May clash with

- **T14.1** (`tune/14.md`): leave out its piece for `html.ts`. It will be refused, and is not needed.
- **T10.1** takes the site buttons away. Then delete my "site button" check, and the line can shrink to T14.1's.
- **T10.2** rewrites the same line. Join them: `!keep.includes(name) && name !== theirs`.
- Each of the E3, M2, P4, RT2, RT4, RT5, RT9, RT20 and S2 patches, which touch the same files, goes on cleanly after this one (tried one at a time with `patch --dry-run`, tests not run together).
