# P12. A damaged picture looked like an empty one

**Status: built.** The base did not have it. No row in `TUNE-QUEUE.md` closes it. `tune/10.md` (T10.2) only says what to do if both go in: see below.

## What was wrong

`parent/src/pictures.ts` marked a picture as shown as soon as its bytes arrived, before the browser had tried to open them. A picture that cannot be opened was a white box (with Chrome's small torn-page mark) and a normal time and title. The server only checks that a picture starts like a JPEG, so such a file can get in.

## What changed

- A picture is marked "shown" when the browser has loaded it, and "failed" when it cannot. The words were already on the page: "This picture could not be opened".
- The bad copy is thrown away, so the next redraw (within a minute) asks home again.
- The child's page shares this code, so it has the same cure.

**Not `decode()`, as the queue had it.** I used the image's own `load` and `error` events. In a trial in Chromium they gave the same answer for every damaged file, and a load that is given up on fires neither, so the risk the queue warns of (blaming a good picture when the source changes) goes away.

## What it does not catch

PROVEN in Chromium, 22 December 2026, with the practice pictures:

| File | Browser says | Now |
|---|---|---|
| First 3 bytes only | cannot open | "This picture could not be opened" |
| Cut just after its header | loaded, `decode()` too | **Still blank** |
| Cut half way | loaded, `decode()` too | Top part shown, the rest blank |
| Middle overwritten | loaded, `decode()` too | Shown, garbled |

So the queue's own cure would not have caught a picture cut after its header either. I left it: stored pictures are sealed and travel whole inside a message, so a cut one should fail before it gets here (by reading the code, not tested). And hiding a half picture would hide something a parent could still read. If one is ever seen, check for the JPEG's two end bytes when the server takes it in.

## Proof

In a real browser with a pretend household: `node parent/test/browser.ts`.

**Before** (new checks, old code). The other 30 passed:

```
FAIL  a damaged picture says so, and is asked for again: parent
      locator.waitFor: Timeout 6000ms exceeded.
      16 × locator resolved to hidden <em>This picture could not be opened</em>
FAIL  a damaged picture says so, and is asked for again: child
      (the same)
2 FAILED
```

**After**, all 32:

```
ok    pictures that have since gone
ok    a damaged picture says so, and is asked for again: parent
ok    a damaged picture says so, and is asked for again: child
All passed
```

The check covers the strip, the big view, only the damaged one being marked, stepping quickly past it and back, and a good copy replacing it.

My first version of the check failed after the fix, on its last step. It expected the good copy on the first step back, but the page had already fetched the damaged one ahead of time. It comes on the next try. I corrected the check, not the code.

```
npm run typecheck        all 11 settings files ok
pages.test.ts            Tests  19 passed (19)
with-server.ts           All passed
```

I looked at the big view on a phone: the words are there and readable. The patch applies to a fresh clone and gives the same two files.

## Risks

- A damaged picture on show is asked for again at each redraw, about once a minute. That is how any failed picture already behaved. If looks are ever recorded, these count too.
- The big view still says "Tap the picture to make it bigger" under a failed picture. Already so for a missing one. Left alone.
- Not tried on a real phone or Chromebook.

## May clash with

- **T10.2** (no blink when stepping), if built: it rewrites the same function and sets a picture as shown at once. Its quick path must set the same `onerror` before `img.src = ready`, and `onerror` must also do `here.delete(key)`. Otherwise a damaged picture there is blank again.
- **P4** also edits `pictures.ts`, on another line. This goes on cleanly after it.
- After each of the 22 other `one-` patches then in this folder that touch these two files, taken one at a time on a copy of `parent/` alone, this one's hunks all went on. The pairs were not run.
- `leftajar-next` has its own copy of the page and is not touched.
