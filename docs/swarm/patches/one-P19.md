# P19. with-server.ts repeats prove.ts and nothing runs it

**Not worth doing. Keep the file. There is no patch.** 22 December 2026.

## Why

The item gives two reasons to delete it. The first is no longer true. The second is only partly true.

1. **"Nothing runs it" is out of date.** PROVEN, by reading the base. `package.json` has it in `npm run browser`, and `release/src/workspace.ts` runs that before every release. A test in `release.test.ts` checks that a release runs `browser`.
2. **"It repeats prove.ts" is only partly true.** Both use the real server and page. But `prove.ts` takes about eight minutes (`tune/22b.md`) and needs an unlocked computer. `with-server.ts` takes two seconds by the same note. Here it used 2.4 s of processor time; the rest was queueing. A release does not run `prove.ts`.

It is also the only quick test that opens our real page from our real server. `parent/test/browser.ts` uses a pretend server. The server's tests use a pretend page.

## Proof

I put two faults into my own copy, one at a time, and took both out again.

| Fault | `with-server.ts` | Server and parent unit tests | `parent/test/browser.ts` |
|---|---|---|---|
| 1. `minutes.ts`: the server stops checking for help sites | **Fails** | **Fails**, 2 of 11 in `pictures.test.ts` | Not run |
| 2. `parent-page.ts`: the server sends `img-src 'self'` in place of the page's own picture rule | **Fails** | Passes, 59 of 59 | Passes |

Fault 2 means a parent can open no picture at all. Without `with-server.ts`, a release would have gone out with it. `prove.ts` should catch it, as it opens a picture too, but I did not run it (GUESS).

```
fault 2, with-server.ts
ok    signed in to the real server
ok    joined a laptop with the code on the page, and its pictures arrived
page.waitForFunction: Timeout 8000ms exceeded.   (with-server.ts:80, the full picture)

fault 2, vitest run server parent     Test Files 6 passed   Tests 59 passed
fault 2, parent/test/browser.ts       All passed
```

With both faults out, `with-server.ts` says "All passed", the `release.test.ts` check that a release runs `browser` passes, and my copy is the same as the base. Nothing changed, so I ran no type check.

Fault 1 shows that the old-laptop help site check is already covered in the server's own tests. So that check alone would not justify the file. The join between page and server does.

## If someone still wants to delete it

- **It clashes with P14.** P14's copy adds a test that names `with-server.ts`. I took the file out of `browser` in a copy of P14, and that test failed.
- **It clashes with S22**, whose patch edits the file.
- The runners in `tune/22.md`, `22a.md` and `22b.md` all list it.
- Move three things first, not two: sign-out, the old-laptop help site, and a quick look at a full picture from the real server.

## Risk of keeping it

About 100 lines to mend when the wire changes, as the item says. One limit: its sign-out check sees only that the sign-in page comes back. That the session has really ended is checked in `server/test/access.test.ts`.

## For the merge

Close P19 with no change. P14 makes `npm run prove` run this file too.
