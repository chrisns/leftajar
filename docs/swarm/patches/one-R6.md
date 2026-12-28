# R6. The check for private names misses one straight after an escape

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-R6.patch` (from the top of the 0.1 tree, `patch -p1`). The base did not have it, and no row in the tuning queue closes it.

## What was wrong

Before a release goes out, `release/src/check-package.ts` searches it for the private names. A name counts only as a whole word. In `"Hello\nBartholomew"` the letter `n` of the escape made it look like the longer word `nBartholomew`, so it passed.

The same fault had two more forms:

- A home's own domain (when it stands without a host name) and GitHub-style tokens were missed the same way.
- A name written with codes was never seen at all. This matters for an accented name: our build writes the made-up name `Zoë` as `Zo\xEB`.

## The change

Each file is now searched twice: as it is, and with its escapes read (`spoken`, 5 lines). Nothing found before can be missed now. All the searches gain, not only names.

## Proof (PROVEN, run)

New tests in `release/test/release.test.ts`, before the change:

```
× straight after an escape, or written with one: a new line
× ... a tab
× ... a space as a code
× ... letters written as codes
× ... a new line, our domain
× ... a new line, a token
AssertionError: expected [] to deeply equal [ Array(1) ]
Tests  6 failed | 45 passed (51)
```

After: `Tests  51 passed (51)`. Type check: `release/tsconfig.json: ok`, `release/tsconfig.tools.json: ok`. The seventh new test, that a longer word after an escaped backslash still passes, passed before and after.

The real extension, built (15 files, 754 kB), old check against new:

| Package | Before | After |
|---|---|---|
| As it is, with two made-up names on the list | nothing | nothing |
| `"\nBartholomew"` added to `worker.js` | nothing | `worker.js holds name 1 on your list` |
| `"Zo\xEB"` added to `worker.js` | nothing | `worker.js holds name 2 on your list` |

It adds a few thousandths of a second.

## Risks

- **A false alarm** is possible for a very short name: a search pattern such as `/\bart/` now reads as the word "art". The release is refused and says which file, so it fails safe. The real package gives none with the made-up names.
- **Still not seen:** a name joined from pieces as the code runs, in base64, in a picture, or in HTML or CSS codes (`&#66;`, `\42`). It stays a backstop. Not worth more.

## Clashes

- **RT12** changes the same two files in other places. With RT12 first and then this, both apply cleanly and all 51 tests of `release.test.ts` pass. Its other tests were not run with this.
- **R7** (the home domain) and **TU7** (the RT12 list) also change `check-package.ts`. Each applies with this one, in either order, with no failed part. I did not run the tests of those pairs.
